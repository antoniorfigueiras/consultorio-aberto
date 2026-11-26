// O acesso à app (lib/acesso/acesso.js): o link do painel vale 7 dias e uma vez; abrir um link só leva à página «Entrar», e
// só o toque em «Entrar» o gasta (os programas que abrem os links para os verificar não o gastam); um aparelho novo
// avisa o profissional (notificação e email); e «Terminar sessão nos outros aparelhos» fecha as outras sessões.
const {
  BASE, abrirBaseDeDados, arrancarApp, entrarNoPainel, entrarPeloLink, esperarPor, executar, fazerPedido, json, obter, servicoDeEmail, servicoDeNotificacoes, texto, verificar,
} = require('./ajudas.cjs');

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';
const WHATSAPP = 'WhatsApp/2.24.10.85 A';
const caminho = (link) => new URL(link, BASE).pathname + new URL(link, BASE).search;
const linkDoEmail = (mensagem) => mensagem?.texto.match(/https?:\/\/[^\s"<]+\/meu\/entrar\?t=[A-Za-z0-9_-]+/)?.[0];

executar(async () => {
  const correio = await servicoDeEmail();
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp({ env: correio.env });
  let base;
  try {
    await fazerPedido({ nome: 'Ana Segura', email: 'ana@segura.test' });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Segura');
    const criarLink = async () => (await (await obter(`/api/clientes/${ana.id}/link`, { method: 'POST', headers: { cookie: admin } })).json()).link;

    // ---------- O link do painel ----------
    let link = await criarLink();
    let r = await obter(caminho(link));
    verificar('abrir o link leva à página «Entrar», sem entrar', r.status === 303 && r.headers.get('location').startsWith('/meu/entrar/confirmar') && !r.headers.getSetCookie().length);
    const pagina = await texto(r.headers.get('location'));
    verificar('a página diz olá, tem o botão «Entrar» e explica que o link serve uma vez', pagina.includes('Olá, Ana!') && pagina.includes('action="/api/meu/entrar"') && pagina.includes('este link serve uma vez') && pagina.includes('noindex'));
    for (let i = 0; i < 2; i++) await obter(caminho(link), { headers: { 'user-agent': WHATSAPP } });
    verificar('a pré-visualização do WhatsApp (e quem só abre a página) não gasta o link', (await obter(caminho(link))).headers.get('location').startsWith('/meu/entrar/confirmar'));
    const primeira = await entrarPeloLink(link);
    verificar('o toque em «Entrar» abre a app, com a sessão e o cookie do aparelho', primeira.estado === 303 && primeira.local === '/meu/' && Boolean(primeira.sessao) && Boolean(primeira.aparelho));
    verificar('e o link fica gasto', Boolean(base.bd.prepare('SELECT token_usado_em FROM clientes WHERE id = ?').get(ana.id).token_usado_em) && (await obter(caminho(link))).headers.get('location') === '/meu/?erro=link');
    r = await obter('/api/meu/entrar', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ t: new URL(link).searchParams.get('t') }).toString() });
    verificar('tocar outra vez em «Entrar» já não entra', r.headers.get('location') === '/meu/?erro=link' && !r.headers.getSetCookie().some((linha) => linha.startsWith('ca_cliente=')));
    verificar('nem há aviso de aparelho novo no primeiro aparelho', correio.recebidos.length === 0);

    link = await criarLink();
    base.bd.prepare('UPDATE clientes SET token_criado_em = ? WHERE id = ?').run(new Date(Date.now() - 8 * 86_400_000).toISOString(), ana.id);
    verificar('um link do painel com mais de 7 dias já não entra', (await obter(caminho(link))).headers.get('location') === '/meu/?erro=link');
    link = await criarLink();
    const sessaoUm = await entrarPeloLink(link, { aparelho: primeira.aparelho });
    verificar('um link novo entra (e termina a sessão antiga)', Boolean(sessaoUm.sessao) && !(await texto('/meu/', primeira.sessao)).includes('Olá, Ana') && (await texto('/meu/', sessaoUm.sessao)).includes('Olá, Ana'));
    verificar('o mesmo aparelho não conta como novo', correio.recebidos.length === 0 && base.bd.prepare('SELECT COUNT(*) AS n FROM aparelhos WHERE cliente_id = ?').get(ana.id).n === 1);

    // ---------- Um aparelho novo ----------
    verificar('a Ana ativa as notificações', (await obter('/api/meu/notificacoes', { method: 'POST', ...json(push.subscricao('/ana'), sessaoUm.sessao) })).status === 200);
    await obter('/api/meu/link', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.20' }, body: JSON.stringify({ email: 'ana@segura.test' }) });
    await esperarPor(() => correio.recebidos.length >= 1, 8000);
    const linkPorEmail = linkDoEmail(correio.recebidos[0]);
    const doAndroid = await entrarPeloLink(linkPorEmail, { agente: ANDROID });
    verificar('o link do email entra noutro aparelho', doAndroid.estado === 303 && Boolean(doAndroid.sessao));
    verificar('e o email também só serve uma vez (e apaga o código do mesmo email)', (await obter(caminho(linkPorEmail))).headers.get('location') === '/meu/?erro=link' && base.bd.prepare('SELECT COUNT(*) AS n FROM codigos_entrada WHERE cliente_id = ?').get(ana.id).n === 0);
    await esperarPor(() => push.recebidas('/ana').length >= 1 && correio.recebidos.length >= 2, 8000);
    const aviso = push.recebidas('/ana').at(-1);
    verificar('a Ana recebe o aviso do aparelho novo, por notificação', aviso?.titulo === 'Entrou um aparelho novo na tua app' && aviso.texto.includes('Android · Chrome'));
    const email = correio.recebidos.find((mensagem) => mensagem.cabecalhos?.subject?.includes?.('aparelho novo') || mensagem.texto.includes('Entrou um aparelho novo'));
    verificar('e por email, com o que fazer se não foi ela', Boolean(email) && email.texto.includes('Terminar sessão nos outros aparelhos'));

    // ---------- A segurança, na app ----------
    const comAparelho = (entrada) => `${entrada.sessao}; ${entrada.aparelho}`;
    let html = await texto('/meu/', comAparelho(doAndroid));
    verificar('a app mostra os aparelhos, e qual é este', html.includes('Segurança') && html.includes('iPhone · Safari') && html.includes('Android · Chrome') && html.includes('Este aparelho') && html.includes('Terminar sessão nos outros aparelhos'));
    r = await obter('/api/meu/sessoes', { method: 'POST', headers: { cookie: comAparelho(doAndroid) } });
    const novaSessao = r.headers.getSetCookie().find((linha) => linha.startsWith('ca_cliente='))?.split(';')[0] ?? '';
    verificar('«Terminar sessão nos outros aparelhos» dá uma sessão nova a este', r.status === 200 && Boolean(novaSessao) && (await texto('/meu/', novaSessao)).includes('Olá, Ana'));
    verificar('e o outro aparelho deixa de entrar', !(await texto('/meu/', sessaoUm.sessao)).includes('Olá, Ana'));
    verificar('a lista fica só com este aparelho', base.bd.prepare('SELECT COUNT(*) AS n FROM aparelhos WHERE cliente_id = ?').get(ana.id).n === 1);
    verificar('sem sessão, não se termina nada', (await obter('/api/meu/sessoes', { method: 'POST' })).status === 401);
  } finally {
    base?.fechar();
    await app.parar();
    await push.fechar();
    await correio.fechar();
  }
});
