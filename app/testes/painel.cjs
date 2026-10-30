// O painel mais prático: pesquisa (sem acentos), filtros e as tuas notas sobre cada cliente, que nunca saem do painel
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

// Os nomes dos clientes que a lista mostra (os títulos dos cartões)
const nomesNaLista = (html) => [...html.matchAll(/<span class="cartao-cliente__nome">([^<]+)<\/span>/g)].map((resultado) => resultado[1]);

executar(async () => {
  const app = await arrancarApp();
  try {
    await fazerPedido({ nome: 'Maria Conceição', cidade: 'Braga', email: 'maria@exemplo.pt' });
    await fazerPedido({ nome: 'Rui Porto', cidade: 'Porto', telefone: '934567890' });
    await fazerPedido({ nome: 'Sara Rever', cidade: 'Faro' });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [maria, rui, sara] = ['Maria Conceição', 'Rui Porto', 'Sara Rever'].map((nome) => base.cliente(nome));
    await publicar(admin, maria.id);
    await publicar(admin, rui.id);
    await obter(`/api/clientes/${maria.id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(0), tipo: 'entrada', valor: '149' }, admin) });

    // ---------- Filtros ----------
    let html = await texto('/painel/clientes', admin);
    verificar('a lista mostra todos, com os filtros e as contagens', ['Todos (4)', 'Por rever (1)', 'Publicados (2)', 'A cobrar (1)'].every((parte) => html.includes(parte)), html.match(/ficha--pequena[^>]*>[^<]+/g)?.join(' | '));
    html = await texto('/painel/clientes?ver=por_rever', admin);
    verificar('por rever: só a Sara', JSON.stringify(nomesNaLista(html)) === '["Sara Rever"]', nomesNaLista(html).join(', '));
    html = await texto('/painel/clientes?ver=publicados', admin);
    verificar('publicados: a Maria e o Rui', nomesNaLista(html).sort().join(',') === 'Maria Conceição,Rui Porto');
    html = await texto('/painel/clientes?ver=a_cobrar', admin);
    verificar('a cobrar: o Rui, que não pagou nada', JSON.stringify(nomesNaLista(html)) === '["Rui Porto"]');
    verificar('o filtro escolhido fica marcado', /<a[^>]*aria-current="page"[^>]*>A cobrar \(1\)/.test(html));

    // ---------- Pesquisa ----------
    html = await texto(`/painel/clientes?q=${encodeURIComponent('conceicao')}`, admin);
    verificar('pesquisa sem acentos encontra «Conceição»', JSON.stringify(nomesNaLista(html)) === '["Maria Conceição"]');
    html = await texto('/painel/clientes?q=PORTO', admin);
    verificar('pela cidade, sem maiúsculas', JSON.stringify(nomesNaLista(html)) === '["Rui Porto"]');
    html = await texto('/painel/clientes?q=934567890', admin);
    verificar('pelo telefone', JSON.stringify(nomesNaLista(html)) === '["Rui Porto"]');
    html = await texto('/painel/clientes?q=maria%40exemplo', admin);
    verificar('pelo email', JSON.stringify(nomesNaLista(html)) === '["Maria Conceição"]');
    html = await texto('/painel/clientes?q=ninguem&ver=publicados', admin);
    verificar('sem resultados, diz e leva de volta', nomesNaLista(html).length === 0 && html.includes('Nenhum cliente encontrado.') && html.includes('name="ver" value="publicados"'));

    // ---------- Notas ----------
    const nota = 'Combinámos a fotografia nova para dezembro. Prefere WhatsApp à tarde.';
    verificar('guardar notas sem sessão é recusado', (await obter(`/api/clientes/${rui.id}/notas`, { method: 'PUT', ...json({ notas: nota }) })).status === 401);
    let r = await obter(`/api/clientes/${rui.id}/notas`, { method: 'PUT', ...json({ notas: 'x'.repeat(5001) }, admin) });
    verificar('notas com mais de 5000 caracteres são recusadas', r.status === 400);
    r = await obter(`/api/clientes/${rui.id}/notas`, { method: 'PUT', ...json({ notas: `  ${nota}\r\n` }, admin) });
    verificar('guardar notas', r.status === 200 && (await r.json()).notas === nota);
    html = await texto(`/painel/${rui.id}`, admin);
    verificar('a página do cliente mostra as notas', html.includes(nota));
    html = await texto(`/painel/clientes?q=${encodeURIComponent('fotografia nova')}`, admin);
    verificar('a pesquisa encontra pelas notas', JSON.stringify(nomesNaLista(html)) === '["Rui Porto"]');
    verificar('as notas não estão nos dados do site', !JSON.stringify(base.cliente('Rui Porto').dados).includes('fotografia nova'));
    await publicar(admin, rui.id);
    verificar('nem no site publicado', !fs.readFileSync(path.join(app.publicar, rui.slug, 'index.html'), 'utf8').includes('fotografia nova'));
    const sessao = await entrarComoCliente(admin, rui.id);
    verificar('nem na app do cliente', !(await texto('/meu/', sessao)).includes('fotografia nova') && !(await texto('/meu/site', sessao)).includes('fotografia nova'));
    verificar('o exemplo não tem notas', !(await texto(`/painel/${base.bd.prepare("SELECT id FROM clientes WHERE estado = 'exemplo'").get().id}`, admin)).includes('As tuas notas'));
    verificar('uma pessoa por rever também tem notas', (await texto(`/painel/${sara.id}`, admin)).includes('As tuas notas'));
    base.fechar();
  } finally {
    await app.parar();
  }
});
