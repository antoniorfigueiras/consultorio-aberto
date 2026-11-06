// O painel com dois passos (lib/acesso/doisPassos.js): sem nada ligado, entra só com a palavra-passe; com a app
// autenticadora ou uma chave de acesso, a palavra-passe só abre o caminho para o segundo passo (o código da app, a
// chave, um código de recuperação ou o código por email, de reserva). Os códigos não servem duas vezes, e a variável
// de emergência desliga o segundo passo.
const crypto = require('node:crypto');
const path = require('node:path');
const {
  APP, PALAVRA_PASSE, PORTA, arrancarApp, abrirBaseDeDados, entrarNoPainel, esperar, esperarPor, executar, json, obter, servicoDeEmail, verificar,
} = require('./ajudas.cjs');
const { abrirNavegador } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

// O código da app (TOTP, como o Google Authenticator), calculado aqui a partir do segredo
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function codigoDaApp(segredo, passo) {
  const bits = [...segredo.replace(/\s/g, '')].map((letra) => BASE32.indexOf(letra).toString(2).padStart(5, '0')).join('');
  const chave = Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(passo));
  const hmac = crypto.createHmac('sha1', chave).update(contador).digest();
  const inicio = hmac[hmac.length - 1] & 0xf;
  return String((hmac.readUInt32BE(inicio) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}
const passoAgora = () => Math.floor(Date.now() / 30_000);

const palavraPasse = async () => {
  const resposta = await obter('/api/sessao', { method: 'POST', ...json({ palavraPasse: PALAVRA_PASSE }) });
  const cookies = resposta.headers.getSetCookie();
  const cookie = (nome) => cookies.find((linha) => linha.startsWith(`${nome}=`))?.split(';')[0] ?? '';
  return { corpo: await resposta.json(), sessao: cookie('ca_sessao'), meio: cookie('ca_meio') };
};
const segundoPasso = async (meio, corpo) => {
  const resposta = await obter('/api/sessao/segundo-passo', { method: 'POST', ...json(corpo, meio) });
  return { estado: resposta.status, sessao: resposta.headers.getSetCookie().find((linha) => linha.startsWith('ca_sessao='))?.split(';')[0] ?? '' };
};

executar(async () => {
  const correio = await servicoDeEmail();
  let app = await arrancarApp({ env: { ...correio.env, ADMIN_EMAIL: 'painel@projeto.test' } });
  let nav;
  try {
    // ---------- Sem nada ligado ----------
    let admin = await entrarNoPainel();
    verificar('sem nada ligado, entra só com a palavra-passe', Boolean(admin));
    const definicoes = (corpo) => obter('/api/painel/dois-passos', { method: 'POST', ...json(corpo, admin) });
    let estado = (await (await obter('/api/painel/dois-passos', { headers: { cookie: admin } })).json()).estado;
    verificar('as definições dizem que está desligado, e que o código por email pode ir', estado.ativos === false && estado.email === true);
    verificar('sem sessão do painel, não se mexe nas definições', (await obter('/api/painel/dois-passos', { method: 'POST', ...json({ acao: 'app-comecar' }) })).status === 401);

    // ---------- Ligar a app autenticadora ----------
    let r = await definicoes({ acao: 'app-comecar' });
    const { segredo, qr } = await r.json();
    verificar('ligar a app dá o segredo e o código QR', /^[A-Z2-7 ]{32,40}$/.test(segredo) && qr.includes('<svg'));
    r = await definicoes({ acao: 'app-confirmar', codigo: '000000' === codigoDaApp(segredo, passoAgora()) ? '111111' : '000000' });
    verificar('um código errado não liga a app', r.status === 400);
    r = await definicoes({ acao: 'app-confirmar', codigo: codigoDaApp(segredo, passoAgora()) });
    const ligada = await r.json();
    verificar('o código certo liga a app, e dá 10 códigos de recuperação', r.status === 200 && ligada.estado.ativos === true && ligada.codigos.length === 10 && ligada.codigos.every((codigo) => /^[a-z2-7]{4}-[a-z2-7]{4}$/.test(codigo)));
    const recuperacao = ligada.codigos;

    // ---------- A palavra-passe já não chega ----------
    let entrada = await palavraPasse();
    verificar('a palavra-passe certa pede o segundo passo, sem abrir o painel', entrada.corpo.segundoPasso?.app === true && entrada.corpo.segundoPasso.recuperacao === true && entrada.corpo.segundoPasso.email === 'pa••••@projeto.test' && !entrada.sessao && Boolean(entrada.meio));
    verificar('só com o meio caminho, o painel não abre', (await obter('/painel/', { headers: { cookie: entrada.meio } })).headers.get('location')?.endsWith('/painel/entrar'));
    verificar('sem a palavra-passe, o segundo passo não serve', (await segundoPasso('', { tipo: 'app', codigo: codigoDaApp(segredo, passoAgora()) })).estado === 401);
    verificar('um código errado da app não entra', (await segundoPasso(entrada.meio, { tipo: 'app', codigo: '123456' })).estado === 401);
    // O código usado a ligar não serve outra vez: entra o do passo seguinte (a app aceita o relógio um passo à frente)
    const seguinte = codigoDaApp(segredo, passoAgora() + 1);
    let passo = await segundoPasso(entrada.meio, { tipo: 'app', codigo: seguinte });
    verificar('o código da app abre o painel', passo.estado === 200 && Boolean(passo.sessao) && (await obter('/painel/', { headers: { cookie: passo.sessao } })).status === 200);
    entrada = await palavraPasse();
    verificar('e o mesmo código não serve duas vezes', (await segundoPasso(entrada.meio, { tipo: 'app', codigo: seguinte })).estado === 401);

    // ---------- Os códigos de recuperação ----------
    passo = await segundoPasso(entrada.meio, { tipo: 'recuperacao', codigo: recuperacao[0].toUpperCase() });
    verificar('um código de recuperação entra (com maiúsculas)', passo.estado === 200 && Boolean(passo.sessao));
    entrada = await palavraPasse();
    verificar('e cada um só serve uma vez', (await segundoPasso(entrada.meio, { tipo: 'recuperacao', codigo: recuperacao[0] })).estado === 401);
    admin = passo.sessao;
    r = await definicoes({ acao: 'recuperacao-novos' });
    const novos = (await r.json()).codigos;
    verificar('gerar códigos novos desativa os antigos', novos.length === 10 && (await segundoPasso(entrada.meio, { tipo: 'recuperacao', codigo: recuperacao[1] })).estado === 401);
    passo = await segundoPasso(entrada.meio, { tipo: 'recuperacao', codigo: novos[0] });
    verificar('e os novos servem', passo.estado === 200);

    // ---------- O código por email, de reserva ----------
    entrada = await palavraPasse();
    r = await obter('/api/sessao/segundo-passo/email', { method: 'POST', headers: { cookie: entrada.meio } });
    verificar('pedir o código por email (só depois da palavra-passe)', r.status === 200 && (await r.json()).para === 'pa••••@projeto.test');
    await esperarPor(() => correio.recebidos.some((mensagem) => mensagem.para.includes('painel@projeto.test')), 8000);
    const codigoDoEmail = correio.recebidos.find((mensagem) => mensagem.para.includes('painel@projeto.test')).texto.match(/(\d{3}) (\d{3})/).slice(1).join('');
    verificar('o email vai para o email do projeto, com o código', /^\d{6}$/.test(codigoDoEmail));
    passo = await segundoPasso(entrada.meio, { tipo: 'email', codigo: codigoDoEmail });
    verificar('o código do email abre o painel', passo.estado === 200 && Boolean(passo.sessao));
    entrada = await palavraPasse();
    verificar('e não serve outra vez', (await segundoPasso(entrada.meio, { tipo: 'email', codigo: codigoDoEmail })).estado === 401);
    verificar('sem a palavra-passe, não se pede o código', (await obter('/api/sessao/segundo-passo/email', { method: 'POST' })).status === 401);

    // ---------- A emergência ----------
    const pasta = app.pasta;
    await app.parar();
    app = await arrancarApp({ pasta, env: { ...correio.env, ADMIN_EMAIL: 'painel@projeto.test', CONSULTORIO_SEM_DOIS_PASSOS: 'sim' } });
    entrada = await palavraPasse();
    verificar('em emergência, a palavra-passe volta a chegar', Boolean(entrada.sessao) && !entrada.corpo.segundoPasso);
    await app.parar();

    // ---------- A chave de acesso do painel, no browser (em localhost) ----------
    app = await arrancarApp();
    const sessao = await entrarNoPainel();
    nav = await abrirNavegador({ porta: 9448 });
    await nav.pedir('Network.enable');
    await nav.pedir('WebAuthn.enable', { enableUI: false });
    await nav.pedir('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
    const [nome, valor] = sessao.split('=');
    await nav.pedir('Network.setCookie', { name: nome, value: valor, domain: 'localhost', path: '/' });
    const LOCAL = `http://localhost:${PORTA}`;
    await nav.abrir(`${LOCAL}/painel/definicoes`, { largura: 390, altura: 844, movel: true });
    await esperar(600);
    await nav.avaliar(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Ativar neste aparelho').click()`);
    const base = abrirBaseDeDados(app);
    await esperarPor(() => base.bd.prepare('SELECT COUNT(*) AS n FROM admin_passkeys').get().n === 1, 8000);
    verificar('ativar a chave do painel, em Definições', base.bd.prepare('SELECT COUNT(*) AS n FROM admin_passkeys').get().n === 1);
    await esperar(400);
    verificar('e mostra os códigos de recuperação', await nav.avaliar(`document.body.innerText.includes('Os teus códigos de recuperação')`));
    base.fechar();
    await nav.pedir('Network.clearBrowserCookies');
    await nav.abrir(`${LOCAL}/painel/entrar`, { largura: 390, altura: 844, movel: true });
    await esperar(600);
    await nav.avaliar(`(() => { const campo = document.getElementById('palavra-passe'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(campo, ${JSON.stringify(PALAVRA_PASSE)}); campo.dispatchEvent(new Event('input', { bubbles: true })); campo.form.requestSubmit(); })()`);
    let botao = false;
    for (let i = 0; i < 30 && !botao; i++) {
      await esperar(200);
      botao = await nav.avaliar(`[...document.querySelectorAll('button')].some((b) => b.textContent.includes('impressão digital'))`);
    }
    verificar('depois da palavra-passe, o painel pede a chave', botao);
    await nav.avaliar(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('impressão digital')).click()`);
    let dentro = false;
    for (let i = 0; i < 40 && !dentro; i++) {
      await esperar(200);
      dentro = await nav.avaliar(`location.pathname === '/painel/'`).catch(() => false);
    }
    verificar('com a chave, o painel abre', dentro);
  } finally {
    await nav?.fechar();
    await app.parar();
    await correio.fechar();
  }
});
