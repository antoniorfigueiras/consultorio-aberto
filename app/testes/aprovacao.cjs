// A aprovação do site pelo cliente, antes de pagar e de publicar (src/lib/aprovacao.js): o painel envia o site, o
// cliente abre-o na app (só ele o vê), pede alterações ou aprova; uma versão antiga não se aprova, sem o que a lei pede
// também não; o painel mostra a etapa de cada pedido.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, guardarNoPainel, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const LEGAL = { ers: 'E123456', nif: '123456789' };

executar(async () => {
  const { versaoDoSite } = await import(pathToFileURL(path.join(APP, 'src', 'lib', 'aprovacao.js')).href);
  const app = await arrancarApp();
  let base;
  try {
    await fazerPedido({ nome: 'Ana Aprova', email: 'ana@example.com', ...LEGAL });
    await fazerPedido({ nome: 'Rui Sem Registo', email: 'rui@example.com', nif: '123456789' });
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Aprova');
    const rui = base.cliente('Rui Sem Registo');
    const admin = await entrarNoPainel();

    // ---------- Antes de enviar ----------
    let html = await texto(`/painel/${ana.id}`, admin);
    verificar('o painel mostra a aprovação do cliente, com "Enviar para aprovação"', html.includes('Aprovação do cliente') && html.includes('Enviar para aprovação') && html.includes('estado--por_rever'));
    const sessaoAntes = await entrarComoCliente(admin, ana.id);
    verificar('antes de enviado, a página de aprovação diz que o site está a ser preparado', (await texto('/meu/aprovar', sessaoAntes)).includes('O teu site está a ser preparado'));
    verificar('e a app não tem o aviso', !(await texto('/meu/', sessaoAntes)).includes('Ver e aprovar'));

    // ---------- Enviar ----------
    let r = await obter(`/api/clientes/${ana.id}/aprovacao`, { method: 'POST', headers: { cookie: admin } });
    let corpo = await r.json();
    verificar('enviar dá o link da app, que leva à aprovação (sem email ligado, fica para enviar por WhatsApp)', r.status === 200 && /\/meu\/entrar\?t=[\w-]+&para=aprovar$/.test(corpo.link) && corpo.porEmail === false, JSON.stringify(corpo));
    let aprovacao = base.cliente('Ana Aprova').dados.aprovacao;
    verificar('e guarda a etapa e a versão do site enviada', aprovacao?.estado === 'enviado' && aprovacao.envios === 1 && aprovacao.versao === versaoDoSite(base.cliente('Ana Aprova')));
    verificar('o resumo do link fica numa coluna à parte (nem nos dados, que vão para o painel)', Boolean(base.bd.prepare('SELECT aprovacao_hash FROM clientes WHERE id = ?').get(ana.id).aprovacao_hash) && !JSON.stringify(base.cliente('Ana Aprova').dados).includes('Hash'));
    verificar('sem sessão do painel, não se envia', (await obter(`/api/clientes/${ana.id}/aprovacao`, { method: 'POST' })).status === 401);
    const primeiroLink = corpo.link;
    r = await obter(new URL(corpo.link).pathname + new URL(corpo.link).search);
    const sessao = r.headers.get('set-cookie')?.split(';')[0] ?? '';
    verificar('o link entra na app e abre a página de aprovação', r.status === 303 && r.headers.get('location') === '/meu/aprovar' && sessao.length > 0);

    html = await texto('/meu/aprovar', sessao);
    verificar(
      'a página mostra o site num telemóvel, "Aprovar o site" e "Pedir alterações"',
      html.includes('Ana, o teu site está pronto') && html.includes('src="/meu/aprovar/site"') && html.includes('Aprovar o site') && html.includes('Pedir alterações'),
    );
    verificar('com o preço e, sem IBAN nem MB Way ainda, que os dados de pagamento vão por email', html.includes('€ de entrada') && html.includes('enviamos-te por email como pagar'));
    r = await obter('/meu/aprovar/site', { headers: { cookie: sessao } });
    const site = await r.text();
    verificar(
      'o site só para o cliente: sem cache e fora das pesquisas',
      r.status === 200 && site.includes('Ana Aprova') && r.headers.get('cache-control').includes('no-store') && r.headers.get('x-robots-tag').includes('noindex'),
    );
    verificar('a privacidade também abre', (await obter('/meu/aprovar/site/privacidade', { headers: { cookie: sessao } })).status === 200);
    verificar('sem sessão, nada', (await obter('/meu/aprovar/site')).status === 404);
    const sessaoDoRui = await entrarComoCliente(admin, rui.id);
    verificar('e a sessão de outro cliente vê o site dele, nunca o da Ana', !(await (await obter('/meu/aprovar/site', { headers: { cookie: sessaoDoRui } })).text()).includes('Ana Aprova'));
    verificar('a app tem o aviso no topo, com "Ver e aprovar"', (await texto('/meu/', sessao)).includes('Ver e aprovar'));
    verificar('no painel, a Ana está "com o cliente", e não "por rever"', (await texto('/painel/clientes?ver=com_o_cliente', admin)).includes('Ana Aprova') && !(await texto('/painel/clientes?ver=por_rever', admin)).includes('Ana Aprova'));

    // ---------- Pedir alterações ----------
    const responder = (cookie, mais) => obter('/api/meu/aprovacao', { method: 'POST', ...json(mais, cookie) });
    r = await responder(sessao, { acao: 'alteracoes', seccoes: [], texto: '  ' });
    verificar('um pedido de alterações vazio é recusado', r.status === 400);
    r = await responder(sessao, { acao: 'alteracoes', seccoes: [], texto: 'a'.repeat(601) });
    verificar('e um com mais de 600 caracteres também', r.status === 400);
    r = await responder(sessao, { acao: 'alteracoes', seccoes: ['textos', 'inventada'], texto: 'Mudar a frase de abertura.' });
    aprovacao = base.cliente('Ana Aprova').dados.aprovacao;
    verificar(
      'pedir alterações guarda as secções (só as que existem) e o texto',
      r.status === 200 && aprovacao.estado === 'alteracoes' && JSON.stringify(aprovacao.alteracoes[0].seccoes) === '["textos"]' && aprovacao.alteracoes[0].texto === 'Mudar a frase de abertura.',
    );
    html = await texto(`/painel/${ana.id}`, admin);
    verificar('o painel mostra o pedido, e a Ana volta a estar por rever', html.includes('Mudar a frase de abertura.') && html.includes('Enviar a versão nova') && (await texto('/painel/clientes?ver=por_rever', admin)).includes('Ana Aprova'));
    verificar('a app diz que pediu alterações', (await texto('/meu/', sessao)).includes('Pediste alterações'));

    // ---------- Uma versão antiga não se aprova ----------
    const versaoAntiga = versaoDoSite(base.cliente('Ana Aprova'));
    r = await guardarNoPainel(admin, base, 'Ana Aprova', { frase: 'Consultas de psicologia com tempo, em Braga.' });
    verificar('o painel muda o site', r.status === 200);
    verificar('e avisa que o site mudou desde o envio', (await texto(`/painel/${ana.id}`, admin)).includes('O site mudou desde o último envio'));
    r = await responder(sessao, { acao: 'aprovar', versao: versaoAntiga, confirmo: true });
    corpo = await r.json();
    verificar('aprovar a versão que já mudou é recusado, com "Ver a versão nova"', r.status === 409 && corpo.mudou === true);

    // ---------- Enviar outra vez e aprovar ----------
    r = await obter(`/api/clientes/${ana.id}/aprovacao`, { method: 'POST', headers: { cookie: admin } });
    corpo = await r.json();
    verificar('enviar a versão nova conta o segundo envio', base.cliente('Ana Aprova').dados.aprovacao.envios === 2 && base.cliente('Ana Aprova').dados.aprovacao.estado === 'enviado');
    r = await obter(new URL(primeiroLink).pathname + new URL(primeiroLink).search);
    verificar('o link do primeiro envio deixa de entrar', r.headers.get('location') === '/meu/?erro=link');
    verificar('mas a sessão aberta na app continua, e o link de acesso do painel também', (await texto('/meu/', sessao)).includes('Ver e aprovar') && (await texto('/meu/', sessaoAntes)).includes('Ver e aprovar'));
    const versao = versaoDoSite(base.cliente('Ana Aprova'));
    r = await responder(sessao, { acao: 'aprovar', versao, confirmo: false });
    verificar('sem confirmar os dados e as fotografias, não se aprova', r.status === 400);
    r = await responder(sessao, { acao: 'aprovar', versao, confirmo: true });
    aprovacao = base.cliente('Ana Aprova').dados.aprovacao;
    verificar('aprovar guarda o dia e a versão aprovada', r.status === 200 && aprovacao.estado === 'aprovado' && aprovacao.aprovadaVersao === versao && Boolean(aprovacao.aprovadoEm));
    verificar(
      'sem o serviço de pagamentos ligado, a app não cria referências (fica a transferência)',
      (await obter('/api/meu/pagamento', { method: 'POST', ...json({ metodo: 'multibanco' }, sessao) })).status === 503,
    );
    verificar('aprovado uma vez, não volta a aprovar nem pede alterações', (await responder(sessao, { acao: 'aprovar', versao, confirmo: true })).status === 409 && (await responder(sessao, { acao: 'alteracoes', texto: 'Já agora…' })).status === 409);
    html = await texto(`/painel/${ana.id}`, admin);
    verificar('o painel mostra "Aprovado, por publicar", sem enviar outra vez', html.includes('Aprovado, por publicar') && !html.includes('Enviar a versão nova'));
    verificar('e o Início conta os sites aprovados por publicar', (await texto('/painel', admin)).includes('1 site aprovado por publicar'));
    html = await texto('/meu/aprovar', sessao);
    verificar('a página de aprovação passa a dizer que aprovou, e como pagar', html.includes('Aprovaste o teu site') && html.includes('Como pagar'));

    // ---------- Sem o que a lei pede, não se aprova ----------
    await obter(`/api/clientes/${rui.id}/aprovacao`, { method: 'POST', headers: { cookie: admin } });
    const sessaoRui = await entrarComoCliente(admin, rui.id);
    verificar('sem o registo na ERS, a página avisa e não deixa aprovar', (await texto('/meu/aprovar', sessaoRui)).includes('falta o registo na ERS'));
    r = await responder(sessaoRui, { acao: 'aprovar', versao: versaoDoSite(base.cliente('Rui Sem Registo')), confirmo: true });
    verificar('e o servidor também recusa', r.status === 400 && /registo na ERS/.test((await r.json()).erro));

    // ---------- Publicado ----------
    await publicar(admin, ana.id);
    r = await obter('/meu/aprovar', { headers: { cookie: sessao } });
    verificar('depois de publicado, a página de aprovação leva à app', [303, 307, 308].includes(r.status) && r.headers.get('location').endsWith('/meu/'));
    verificar('o painel deixa de mostrar a aprovação', !(await texto(`/painel/${ana.id}`, admin)).includes('Aprovação do cliente'));
    verificar('e um site publicado não se envia', (await obter(`/api/clientes/${ana.id}/aprovacao`, { method: 'POST', headers: { cookie: admin } })).status === 409);
  } finally {
    base?.fechar();
    await app.parar();
  }
});
