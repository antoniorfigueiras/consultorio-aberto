// Entrar com Face ID ou impressão digital (as passkeys, lib/acesso/passkeys.js) e com o código de 6 algarismos do email.
// As passkeys experimentam-se no browser dos testes, com um autenticador virtual do Chrome (faz de Face ID), em
// localhost: as chaves não aceitam um IP como domínio.
const path = require('node:path');
const {
  APP, PORTA, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, esperar, esperarPor, executar, fazerPedido, obter, saudou, servicoDeEmail, texto, verificar,
} = require('./ajudas.cjs');
const { abrirNavegador } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

const LOCAL = `http://localhost:${PORTA}`;
const codigoDoEmail = (mensagem) => mensagem?.texto.match(/\n(\d{3}) (\d{3})\n/)?.slice(1).join('');

executar(async () => {
  const correio = await servicoDeEmail();
  const app = await arrancarApp({ env: correio.env });
  let base;
  let nav;
  try {
    await fazerPedido({ nome: 'Ana Chave', email: 'ana@chave.test' });
    await fazerPedido({ nome: 'Bruno Codigo', email: 'bruno@codigo.test' });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Chave');
    const sessao = await entrarComoCliente(admin, ana.id);
    const chavesDaAna = () => base.bd.prepare('SELECT COUNT(*) AS n FROM passkeys WHERE cliente_id = ?').get(ana.id).n;

    // ---------- Sem sessão, não se ativa nada ----------
    verificar('sem sessão, não há opções para ativar', (await obter('/api/meu/passkeys/opcoes', { method: 'POST' })).status === 401);
    let r = await obter('/api/meu/passkeys/entrar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ resposta: { id: 'inventada' } }) });
    verificar('entrar sem o desafio é recusado', r.status === 400);

    // ---------- No browser, com um «Face ID» virtual ----------
    nav = await abrirNavegador({ porta: 9446 });
    await nav.pedir('Network.enable');
    await nav.pedir('WebAuthn.enable', { enableUI: false });
    await nav.pedir('WebAuthn.addVirtualAuthenticator', {
      options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true },
    });
    const [nome, valor] = sessao.split(';')[0].split('=');
    await nav.pedir('Network.setCookie', { name: nome, value: valor, domain: 'localhost', path: '/' });
    // O convite fica no início da app; a segurança está em «Mais» (componentes/app/MeuConsultorio.js), e o endereço abre-a
    await nav.abrir(`${LOCAL}/meu/`, { largura: 390, altura: 844, movel: true });
    await esperar(800);
    const conviteNoInicio = await nav.avaliar(`document.body.innerText.includes('Da próxima vez, entra sem link')`);
    await nav.abrir(`${LOCAL}/meu/#mais`, { largura: 390, altura: 844, movel: true });
    await esperar(800);
    verificar('a app convida a ativar o Face ID, no início e na segurança', conviteNoInicio && (await nav.avaliar(`document.body.innerText.includes('Ativar neste aparelho')`)));
    await nav.avaliar(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Ativar neste aparelho').click()`);
    await esperarPor(() => chavesDaAna() === 1, 8000);
    verificar('ativar guarda a chave (só a pública)', chavesDaAna() === 1 && Boolean(base.bd.prepare('SELECT chave_publica FROM passkeys WHERE cliente_id = ?').get(ana.id).chave_publica));
    await esperar(300);
    verificar('a app diz como entrar da próxima vez', await nav.avaliar(`document.body.innerText.includes('Da próxima vez, no ecrã de entrada')`));

    // Sem a sessão: entra com a chave
    await nav.pedir('Network.clearBrowserCookies');
    await nav.abrir(`${LOCAL}/meu/`, { largura: 390, altura: 844, movel: true });
    await esperar(800);
    verificar('o ecrã de entrada tem «Entrar com Face ID ou impressão digital»', await nav.avaliar(`document.body.innerText.includes('Entrar com Face ID ou impressão digital')`));
    await nav.avaliar(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Entrar com Face ID')).click()`);
    let entrou = false;
    for (let i = 0; i < 40 && !entrou; i++) {
      await esperar(200);
      entrou = await nav.avaliar(`['Bom dia', 'Boa tarde', 'Boa noite'].some((s) => document.body.innerText.includes(s + ', Ana'))`).catch(() => false);
    }
    verificar('com o Face ID, entra na app (sem link nem código)', entrou);
    verificar('e a chave fica marcada como usada', Boolean(base.bd.prepare('SELECT usada_em FROM passkeys WHERE cliente_id = ?').get(ana.id).usada_em));

    // Apagada a chave, já não entra
    const { id } = base.bd.prepare('SELECT id FROM passkeys WHERE cliente_id = ?').get(ana.id);
    r = await obter('/api/meu/passkeys', { method: 'DELETE', headers: { 'content-type': 'application/json', cookie: sessao }, body: JSON.stringify({ id }) });
    verificar('apagar a chave na app', r.status === 200 && chavesDaAna() === 0);
    await nav.pedir('Network.clearBrowserCookies');
    await nav.abrir(`${LOCAL}/meu/`, { largura: 390, altura: 844, movel: true });
    await esperar(800);
    await nav.avaliar(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Entrar com Face ID')).click()`);
    await esperar(2500);
    verificar('apagada, a chave já não abre a app', !(await nav.avaliar(`['Bom dia', 'Boa tarde', 'Boa noite'].some((s) => document.body.innerText.includes(s + ', Ana'))`)) && (await nav.avaliar(`document.body.innerText.includes('Esta chave não abre nenhuma app')`)));

    // ---------- O código de 6 algarismos por email ----------
    const pedirCodigo = (ip) => obter('/api/meu/link', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify({ email: 'bruno@codigo.test' }) });
    const tentar = (codigo, ip = '203.0.113.50') =>
      obter('/api/meu/codigo', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify({ email: 'bruno@codigo.test', codigo }) });
    await pedirCodigo('203.0.113.1');
    await esperarPor(() => correio.recebidos.some((mensagem) => mensagem.para.includes('bruno@codigo.test')), 8000);
    const email = correio.recebidos.find((mensagem) => mensagem.para.includes('bruno@codigo.test'));
    const codigo = codigoDoEmail(email);
    verificar('o email traz o código de 6 algarismos e o link', /^\d{6}$/.test(codigo ?? '') && email.texto.includes('/meu/entrar?t=') && email.texto.includes('servem uma vez'));
    const errado = codigo === '000000' ? '111111' : '000000';
    r = await tentar(errado);
    verificar('um código errado não entra', r.status === 400 && !r.headers.getSetCookie().some((linha) => linha.startsWith('ca_cliente=')));
    r = await tentar(`${codigo.slice(0, 3)} ${codigo.slice(3)}`);
    const sessaoDoBruno = r.headers.getSetCookie().find((linha) => linha.startsWith('ca_cliente='))?.split(';')[0] ?? '';
    verificar('o código certo (com o espaço) entra', r.status === 200 && saudou(await texto('/meu/', sessaoDoBruno), 'Bruno'));
    verificar('e só serve uma vez', (await tentar(codigo)).status === 400);

    await pedirCodigo('203.0.113.2');
    await esperarPor(() => correio.recebidos.filter((mensagem) => mensagem.para.includes('bruno@codigo.test')).length >= 2, 8000);
    const segundo = codigoDoEmail(correio.recebidos.filter((mensagem) => mensagem.para.includes('bruno@codigo.test')).at(-1));
    const outroErrado = segundo === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) await tentar(outroErrado, `203.0.113.${60 + i}`);
    verificar('depois de 5 tentativas erradas, nem o código certo entra', (await tentar(segundo, '203.0.113.70')).status === 400);
    r = await obter('/api/meu/codigo', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.71' }, body: JSON.stringify({ email: 'ninguem@codigo.test', codigo: '123456' }) });
    verificar('um email que não é de cliente tem a mesma resposta', r.status === 400 && (await r.json()).erro.includes('não está certo, ou já não serve'));
  } finally {
    base?.fechar();
    await nav?.fechar();
    await app.parar();
    await correio.fechar();
  }
});
