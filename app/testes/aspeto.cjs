// O aspeto de um site do novo desenho, depois do pedido (lib/sites/aspetoDoSite.js, componentes/editar/AspetoDoSite.js): a
// pré-visualização sem guardar, guardar no painel e na app (e publicar), as 3 versões anteriores, um site sem identidade
// (de antes de 3/11/2026, até a base de dados o migrar) e o aspeto escolhido que vai com o "Guardar" dos outros campos.
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, guardarNoPainel, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const identidade = (familia, mais = {}) => ({ familia, semente: 'ana', matiz: 200, croma: 0.1, estrategia: 'complementar', intensidade: 'suave', variantes: { inicio: 'tipografico' }, ...mais });

executar(async () => {
  const app = await arrancarApp();
  let base;
  try {
    await fazerPedido({ nome: 'Ana Aspeto', cedula: '22222', email: 'ana@example.com', identidade: identidade('atelier') });
    await fazerPedido({ nome: 'Rui Antigo', cedula: '33333', email: 'rui@example.com' });
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Aspeto');
    const rui = base.cliente('Rui Antigo');
    const admin = await entrarNoPainel();
    await publicar(admin, ana.id);
    const indice = (cliente) => fs.readFileSync(path.join(app.publicar, cliente.slug, 'index.html'), 'utf8');

    // ---------- No painel ----------
    let html = await texto(`/painel/${ana.id}`, admin);
    verificar('o painel mostra o aspeto novo e esconde o estilo, a cor e a letra do desenho antigo', html.includes('id="t-aspeto"') && !html.includes('Estilo do site'));
    const api = `/api/clientes/${ana.id}/aspeto`;
    let r = await obter(api, { method: 'POST', ...json({ identidade: identidade('mosaico') }, admin) });
    html = await r.text();
    verificar('a pré-visualização desenha outra família, sem guardar', r.status === 200 && html.includes('data-familia="mosaico"') && base.cliente('Ana Aspeto').dados.identidade.familia === 'atelier');
    r = await obter(api, { method: 'POST', ...json({ identidade: { familia: 'inventada' } }, admin) });
    verificar('uma família que não existe não se pré-visualiza', r.status === 400);
    verificar('sem sessão, nada', (await obter(api, { method: 'POST', ...json({ identidade: identidade('mosaico') }) })).status === 401);

    const guardar = async (mais, cookie = admin, rota = api) => (await obter(rota, { method: 'PUT', ...json({ identidade: mais }, cookie) })).json();
    let guardado = await guardar(identidade('mosaico'));
    verificar('guardar muda a identidade e publica o site logo', guardado.ok && guardado.identidade.familia === 'mosaico' && indice(ana).includes('data-familia="mosaico"'));
    verificar('e a anterior fica guardada', guardado.anteriores.length === 1 && guardado.anteriores[0].familia === 'atelier');
    await guardar(identidade('essencial'));
    guardado = await guardar(identidade('editorial'));
    verificar('as anteriores são as últimas, da mais recente para a mais antiga', guardado.anteriores.map((anterior) => anterior.familia).join() === 'essencial,mosaico,atelier', guardado.anteriores.map((anterior) => anterior.familia).join());
    guardado = await guardar(identidade('mosaico', { semente: 'ana-p1' }));
    verificar('no máximo 3', guardado.anteriores.length === 3 && guardado.anteriores[0].familia === 'editorial');
    guardado = await guardar(identidade('editorial'));
    verificar('voltar a uma anterior tira-a das anteriores (sem repetidas)', guardado.anteriores.filter((anterior) => anterior.familia === 'editorial').length === 0 && guardado.anteriores.length === 3);
    verificar('uma identidade inválida não se guarda', !(await guardar({ familia: 'inventada' })).ok);

    // ---------- Na app ----------
    const sessao = await entrarComoCliente(admin, ana.id);
    html = await texto('/meu/site/aspeto', sessao);
    verificar('a app mostra o aspeto, sem os campos do desenho antigo', html.includes('id="t-aspeto"') && html.includes('O aspeto do teu site') && !html.includes('Estilo do site'));
    r = await obter('/api/meu/aspeto', { method: 'POST', ...json({ identidade: identidade('atelier') }, sessao) });
    verificar('a pré-visualização na app', r.status === 200 && (await r.text()).includes('data-familia="atelier"'));
    guardado = await guardar(identidade('atelier', { intensidade: 'viva' }), sessao, '/api/meu/aspeto');
    verificar('o cliente guarda e o site publica-se', guardado.ok && guardado.identidade.intensidade === 'viva' && indice(ana).includes('data-familia="atelier"'));

    // ---------- As fotografias do espaço em duas cores (uma opção) ----------
    guardado = await guardar(identidade('atelier', { intensidade: 'viva', variantes: { inicio: 'tipografico', fotografias: 'duas-cores' } }), sessao, '/api/meu/aspeto');
    html = indice(ana);
    verificar(
      'as fotografias em duas cores guardam-se, e o site leva o filtro, com as cores dele',
      guardado.ok && guardado.identidade.variantes.fotografias === 'duas-cores' && html.includes('data-fotografias="duas-cores"') && /<filter id="duas-cores"[\s\S]*?tableValues="[\d. ]+"/.test(html),
    );
    guardado = await guardar(identidade('atelier', { intensidade: 'viva' }), sessao, '/api/meu/aspeto');
    verificar('ao natural, sem filtro, e a identidade fica como as de antes (sem a variante)', guardado.ok && !('fotografias' in guardado.identidade.variantes) && !indice(ana).includes('duas-cores'));
    guardado = await guardar(identidade('atelier', { intensidade: 'viva', variantes: { inicio: 'tipografico', fotografias: 'inventada' } }), sessao, '/api/meu/aspeto');
    verificar('um valor que não existe conta como ao natural', guardado.ok && !('fotografias' in guardado.identidade.variantes));

    // ---------- Um site sem identidade (os de antes de 3/11/2026, até a base de dados os migrar) ----------
    base.bd.prepare("UPDATE clientes SET dados = json_remove(dados, '$.identidade') WHERE id = ?").run(rui.id);
    await publicar(admin, rui.id);
    verificar('um site sem identidade publica-se na mesma, na família que a migração lhe dá', /data-familia="[a-z]+"/.test(indice(rui)) && !base.cliente('Rui Antigo').dados.identidade);
    html = await texto(`/painel/${rui.id}`, admin);
    verificar('e o painel mostra esse aspeto, pronto a mudar, sem os campos do desenho antigo', html.includes('Experimenta à vontade') && !html.includes('Estilo do site'));
    guardado = await guardar(identidade('essencial', { semente: 'rui' }), admin, `/api/clientes/${rui.id}/aspeto`);
    verificar('guardar o primeiro aspeto fica com ele, sem anteriores', guardado.ok && guardado.anteriores.length === 0 && indice(rui).includes('data-familia="essencial"'));

    // ---------- O aspeto escolhido e por guardar vai com o "Guardar" e o "Publicar" do painel, e com o "Guardar" da app ----------
    let g = await guardarNoPainel(admin, base, 'Rui Antigo', { identidade: identidade('mosaico', { semente: 'rui' }) });
    let dadosDoRui = base.cliente('Rui Antigo').dados;
    verificar('o «Guardar» do painel guarda o aspeto escolhido, e o anterior fica', g.status === 200 && dadosDoRui.identidade.familia === 'mosaico' && dadosDoRui.identidadesAnteriores[0]?.familia === 'essencial');
    g = await guardarNoPainel(admin, base, 'Rui Antigo', { identidade: { familia: 'inventada' } });
    verificar('um aspeto que não existe não se guarda, nem o resto', g.status === 400 && base.cliente('Rui Antigo').dados.identidade.familia === 'mosaico');
    await publicar(admin, rui.id);
    verificar('e o «Publicar» leva-o para o site', indice(rui).includes('data-familia="mosaico"'));
    r = await obter('/api/meu/site', { method: 'PUT', ...json({ identidade: identidade('atelier', { semente: 'rui' }) }, await entrarComoCliente(admin, rui.id)) });
    const resposta = await r.json();
    dadosDoRui = base.cliente('Rui Antigo').dados;
    verificar(
      'o «Guardar» da app também, e o site publica-se',
      r.status === 200 && resposta.aspeto?.identidade.familia === 'atelier' && dadosDoRui.identidadesAnteriores[0]?.familia === 'mosaico' && indice(rui).includes('data-familia="atelier"'),
    );
  } finally {
    base?.fechar();
    await app.parar();
  }
});
