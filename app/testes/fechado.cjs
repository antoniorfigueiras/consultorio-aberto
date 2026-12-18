// O site fechado (lib/publico/fechado.js e proxy.js): antes da divulgação, as páginas públicas mostram só o «Em breve»,
// a menos que o browser tenha passado por /desbloquear. Os sites dos clientes, o painel, a API, os textos legais e as
// ligações dos emails ficam abertos.
const { arrancarApp, entrarNoPainel, abrirBaseDeDados, executar, fazerPedido, obter, publicar, verificar } = require('./ajudas.cjs');

const EM_BREVE = '<h1>Em breve';
const comCookie = (cookie) => ({ headers: { cookie } });
const pagina = async (caminho, opcoes) => {
  const r = await obter(caminho, opcoes);
  return { estado: r.status, html: await r.text(), r };
};

executar(async () => {
  const app = await arrancarApp({ env: { CONSULTORIO_FECHADO: 'sim' } });
  try {
    await fazerPedido({ nome: 'Ana Braga', cidade: 'Braga' });
    const admin = await entrarNoPainel();
    const ana = abrirBaseDeDados(app).cliente('Ana Braga');
    await publicar(admin, ana.id);

    // ---------- Fechado ----------
    let p = await pagina('/');
    verificar('fechado, o início mostra só o «Em breve»', p.estado === 200 && p.html.includes(EM_BREVE), p.html.slice(0, 300));
    verificar('o «Em breve» não vai para o Google', p.html.includes('noindex') && p.r.headers.get('x-robots-tag') === 'noindex');
    // Como no servidor, atrás do Caddy (x-forwarded-proto https): a 18/12/2026, a reescrita para /em-breve dava erro 500 lá
    p = await pagina('/quanto-cobrar', { headers: { 'x-forwarded-proto': 'https', 'x-forwarded-host': 'consultorioaberto.pt' } });
    verificar('atrás do Caddy (em https), o «Em breve» também aparece, sem erro', p.estado === 200 && p.html.includes(EM_BREVE), String(p.estado));
    verificar('o «Em breve» tem o email e a privacidade', p.html.includes('mailto:') && p.html.includes('href="/privacidade"'));
    for (const caminho of ['/guias', '/clinicas', '/exemplos', '/comecar', '/quanto-cobrar', '/psicologos', '/site-em-ordem']) {
      p = await pagina(caminho);
      verificar(`fechado, ${caminho} mostra o «Em breve»`, p.html.includes(EM_BREVE), String(p.estado));
    }

    // O que fica aberto
    p = await pagina('/privacidade');
    verificar('a privacidade fica aberta', p.estado === 200 && !p.html.includes(EM_BREVE));
    p = await pagina('/termos');
    verificar('os termos ficam abertos', p.estado === 200 && !p.html.includes(EM_BREVE));
    p = await pagina(`/${ana.slug}/`);
    verificar('os sites dos clientes ficam abertos', p.estado === 200 && p.html.includes('Ana Braga') && !p.html.includes(EM_BREVE), String(p.estado));
    p = await pagina('/painel', comCookie(admin));
    verificar('o painel fica aberto', !p.html.includes(EM_BREVE), String(p.estado));
    p = await pagina('/');
    verificar('o «Em breve» tem o logótipo dentro da página, para se animar', p.html.includes('class="anel"') && p.html.includes('aria-label="Consultório Aberto"'));

    // ---------- Desbloquear ----------
    let r = await obter('/desbloquear');
    const cookie = r.headers.get('set-cookie') || '';
    verificar('/desbloquear volta ao início com a cookie', r.status === 303 && r.headers.get('location') === '/' && /ca_desbloqueado=1/.test(cookie) && /HttpOnly/i.test(cookie), `${r.status} ${cookie}`);
    verificar('em http, a cookie não é só https (senão não ficava)', !/Secure/i.test(cookie));
    r = await obter('/desbloquear', { headers: { 'x-forwarded-proto': 'https' } });
    verificar('atrás do Caddy (https), a cookie é só https', /Secure/i.test(r.headers.get('set-cookie') || ''));

    p = await pagina('/', comCookie('ca_desbloqueado=1'));
    verificar('desbloqueado, o início aparece todo', p.estado === 200 && !p.html.includes(EM_BREVE), p.html.slice(0, 300));
    p = await pagina('/guias', comCookie('ca_desbloqueado=1'));
    verificar('desbloqueado, os guias aparecem', p.estado === 200 && !p.html.includes(EM_BREVE));
    p = await pagina('/', comCookie('ca_desbloqueado=0'));
    verificar('uma cookie com outro valor não desbloqueia', p.html.includes(EM_BREVE));

    r = await obter('/bloquear', comCookie('ca_desbloqueado=1'));
    verificar('/bloquear apaga a cookie e volta ao início', r.status === 303 && r.headers.get('location') === '/' && /ca_desbloqueado=;/.test(r.headers.get('set-cookie') || ''), r.headers.get('set-cookie'));
  } finally {
    await app.parar();
  }

  // ---------- Aberto (o dos outros testes) ----------
  const aberto = await arrancarApp({ env: { CONSULTORIO_FECHADO: 'nao' } });
  try {
    const p = await pagina('/');
    verificar('aberto, o início aparece sem cookie', p.estado === 200 && !p.html.includes(EM_BREVE));
  } finally {
    await aberto.parar();
  }
});
