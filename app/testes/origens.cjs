// De onde vêm os psicólogos: as visitas à página principal, à calculadora e ao /comecar (sem cookies), os pedidos
// com a origem guardada, e o painel que junta tudo por origem
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, diaLisboa, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

// A configuração do script da origem na página principal (HTML feito por nós, com o script lá dentro)
const configDaPagina = (html) => JSON.parse(html.match(/const config = (\{.*?\});/)?.[1] ?? 'null');

// Nas páginas do Next, o script vai dentro dos dados da página, com as aspas escapadas uma ou mais vezes
const levaOrigem = (html, pagina, de) => new RegExp(`pagina\\\\*":\\\\*"${pagina}\\\\*",\\\\*"de\\\\*":\\\\*"${de}\\\\*"`).test(html);

executar(async () => {
  const app = await arrancarApp();
  try {
    const visita = (pagina, de, ip, ua = 'Mozilla/5.0 (Windows NT 10.0) Chrome/130') =>
      obter('/api/estatisticas', {
        method: 'POST',
        headers: { 'content-type': 'text/plain;charset=UTF-8', 'x-forwarded-for': ip, 'user-agent': ua },
        body: JSON.stringify({ principal: pagina, de }),
      });
    // ---------- A origem que cada página recebe ----------
    let r = await obter('/?de=Instagram');
    let html = await r.text();
    // A base de dados só existe depois do primeiro pedido
    const base = abrirBaseDeDados(app);
    const contagens = () =>
      Object.fromEntries(base.bd.prepare('SELECT pagina, origem, SUM(total) AS total FROM visitas_principal GROUP BY pagina, origem').all().map((linha) => [`${linha.pagina}:${linha.origem}`, Number(linha.total)]));
    verificar('a página principal leva o script da origem', configDaPagina(html)?.pagina === 'inicio' && configDaPagina(html)?.de === 'instagram', JSON.stringify(configDaPagina(html)));
    verificar('sem cookies', r.headers.get('set-cookie') === null);
    verificar('o script passa a origem às ligações para a calculadora e para o /comecar', html.includes('a[href^="/comecar"], a[href^="/quanto-cobrar"]'));
    verificar('o nome da campanha fica sem acentos nem espaços', configDaPagina(await texto(`/?de=${encodeURIComponent('Sessão UMinho!')}`))?.de === 'sessao-uminho');
    verificar('sem ?de=, a origem vem do site de onde a pessoa veio', configDaPagina(await (await obter('/', { headers: { referer: 'https://l.instagram.com/' } })).text())?.de === 'instagram');
    verificar('do Google', configDaPagina(await (await obter('/', { headers: { referer: 'https://www.google.com/' } })).text())?.de === 'google');
    verificar('sem nada, é link direto', configDaPagina(await texto('/'))?.de === 'direto');
    verificar('a calculadora também', levaOrigem(await texto('/quanto-cobrar?de=grupo-fb'), 'calculadora', 'grupo-fb'));
    html = await texto('/comecar?de=grupo-fb');
    verificar('e o /comecar, que guarda a origem no pedido', levaOrigem(html, 'comecar', 'grupo-fb') && /origem\\*":\\*"grupo-fb/.test(html));

    // ---------- Contar as visitas ----------
    r = await visita('inicio', 'instagram', '203.0.113.1');
    verificar('a visita é aceite', r.status === 204);
    await visita('inicio', 'instagram', '203.0.113.1');
    await visita('inicio', 'instagram', '203.0.113.2', 'Googlebot/2.1');
    await visita('painel', 'instagram', '203.0.113.3');
    await visita('calculadora', 'instagram', '203.0.113.4');
    await visita('comecar', 'instagram', '203.0.113.5');
    await visita('inicio', 'Sessão UMinho!', '203.0.113.6');
    await visita('inicio', '', '203.0.113.7');
    const contadas = contagens();
    verificar('conta uma visita por pessoa, sem robôs nem páginas desconhecidas', contadas['inicio:instagram'] === 1 && !Object.keys(contadas).some((chave) => chave.startsWith('painel')), JSON.stringify(contadas));
    verificar('cada página e cada origem à parte', contadas['calculadora:instagram'] === 1 && contadas['comecar:instagram'] === 1 && contadas['inicio:sessao-uminho'] === 1 && contadas['inicio:direto'] === 1);
    verificar('nada sobre quem visitou fica na base de dados', !JSON.stringify(base.bd.prepare('SELECT * FROM visitas_principal').all()).includes('203.0.113'));

    // ---------- Os pedidos guardam a origem ----------
    await fazerPedido({ nome: 'Ana Instagram' }, { campos: { origem: 'instagram' } });
    await fazerPedido({ nome: 'Bruno Sem Origem' });
    await fazerPedido({ nome: 'Carla Estranha' }, { campos: { origem: '<b>Grupo FB</b>' } });
    const origem = (nome) => base.bd.prepare('SELECT origem FROM clientes WHERE id = ?').get(base.cliente(nome).id).origem;
    verificar('o pedido guarda de onde veio', origem('Ana Instagram') === 'instagram' && origem('Bruno Sem Origem') === 'direto' && origem('Carla Estranha') === 'b-grupo-fb-b');
    const admin = await entrarNoPainel();
    const ana = base.cliente('Ana Instagram');
    await publicar(admin, ana.id);
    await obter(`/api/clientes/${ana.id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(0), tipo: 'entrada', valor: '149' }, admin) });
    verificar('o site publicado leva a assinatura com a origem', fs.readFileSync(path.join(app.publicar, ana.slug, 'index.html'), 'utf8').includes('href="https://consultorioaberto.pt/?de=assinatura"'));

    // ---------- O painel ----------
    r = await obter('/painel/origens');
    verificar('sem sessão, o painel das origens leva a entrar', [303, 307].includes(r.status) && r.headers.get('location').includes('/painel/entrar'));
    verificar('a lista de clientes liga às origens', (await texto('/painel/', admin)).includes('href="/painel/origens"'));
    html = await texto('/painel/origens', admin);
    verificar(
      'uma linha por origem: visitas de cada página, inscritos na lista, pedidos e quem pagou',
      html.includes('<th scope="row">Instagram</th><td>1</td><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>1</td>'),
      html.match(/<th scope="row">Instagram<\/th>.{0,80}/)?.[0],
    );
    verificar('as campanhas aparecem com o nome que lhes deste', html.includes('<th scope="row">sessao-uminho</th><td>1</td>'));
    verificar('os links diretos e o total', html.includes('<th scope="row">Link direto, QR ou WhatsApp</th><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>1</td><td>0</td>') && html.includes('<th scope="row">Total</th>'));
    verificar('o período escolhido fica marcado', /<a[^>]*aria-current="page"[^>]*>90 dias/.test(await texto('/painel/origens?dias=90', admin)));
    base.fechar();
  } finally {
    await app.parar();
  }
});
