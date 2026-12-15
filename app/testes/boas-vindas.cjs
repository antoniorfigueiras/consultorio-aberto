// As boas-vindas, quando o site vai para o ar pela primeira vez (app/api/clientes/[id]/publicar, lib/acesso/boasVindas.js):
// o link de entrada novo (sem fechar a sessão da aprovação), o email e a notificação com os passos para pôr a app
// pronta, a mensagem para o WhatsApp no painel, e na app o cartão «Põe a app pronta» (componentes/app/AppPronta.js).
const path = require('node:path');
const {
  APP, PORTA, abrirBaseDeDados, arrancarApp, entrarNoPainel, entrarPeloLink, esperar, esperarPor, executar, fazerPedido, json, obter, publicar, saudou, servicoDeEmail, servicoDeNotificacoes, texto, verificar,
} = require('./ajudas.cjs');
const { abrirNavegador } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

executar(async () => {
  const correio = await servicoDeEmail();
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp({ env: correio.env });
  let base;
  let nav;
  try {
    await fazerPedido({ nome: 'Ana Boas Vindas', email: 'ana@vindas.test' });
    const equipa = [
      { nome: 'Rui Primeiro', titulo: 'Psicólogo clínico', cedula: '22222' },
      { nome: 'Sara Segunda', titulo: 'Psicóloga', cedula: '33333' },
    ];
    const pedidoDaClinica = await fazerPedido({ tipo: 'clinica', nome: 'Clínica do Rio', titulo: 'Clínica de psicologia', cedula: '', equipa, entidade: 'Rio, Lda.', email: 'rio@vindas.test' });
    verificar('o pedido da clínica entra', pedidoDaClinica.corpo.ok, JSON.stringify(pedidoDaClinica.corpo));
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Boas Vindas');
    const rio = base.cliente('Clínica do Rio');

    // A Ana entra na app antes de o site ir para o ar (como na aprovação) e liga as notificações
    const { link: primeiro } = await (await obter(`/api/clientes/${ana.id}/link`, { method: 'POST', headers: { cookie: admin } })).json();
    const antes = await entrarPeloLink(primeiro);
    verificar('a Ana entra na app antes de publicar', Boolean(antes.sessao));
    await obter('/api/meu/notificacoes', { method: 'POST', ...json(push.subscricao('/ana'), antes.sessao) });

    // ---------- Publicar pela primeira vez ----------
    let r = await publicar(admin, ana.id);
    let corpo = await r.json();
    const { boasVindas } = corpo;
    verificar('publicar pela primeira vez dá as boas-vindas', r.status === 200 && Boolean(boasVindas?.link) && boasVindas.porEmail === true && boasVindas.email === 'ana@vindas.test');
    verificar('a mensagem tem o site, o link e os passos', ['Olá, Ana!', 'O teu site está no ar:', `/${ana.slug}/`, boasVindas.link, 'impressão digital ou o rosto', 'Adicionar ao ecrã principal', 'liga as notificações', 'pede um código por email'].every((parte) => boasVindas.texto.includes(parte)), boasVindas.texto);
    await esperarPor(() => correio.recebidos.some((mensagem) => mensagem.para.includes('ana@vindas.test')), 8000);
    const email = correio.recebidos.find((mensagem) => mensagem.para.includes('ana@vindas.test'));
    verificar('o email sai, com a mensagem e o link clicável', email.texto.includes('O teu site está no ar:') && email.texto.includes(boasVindas.link) && email.texto.includes(`href="${boasVindas.link}"`) && email.texto.includes(">Entrar na app</a>"));
    await esperarPor(() => push.recebidas('/ana').length >= 1, 8000);
    verificar('e a notificação na app', push.recebidas('/ana').at(-1)?.titulo === 'O teu site está no ar');
    const naApp = async (sessao) => saudou(await texto('/meu/', sessao), 'Ana');
    verificar('a sessão que a Ana tinha continua aberta', await naApp(antes.sessao));
    // No mesmo telemóvel (sem o aviso de aparelho novo)
    const novo = await entrarPeloLink(boasVindas.link, { aparelho: antes.aparelho });
    verificar('o link das boas-vindas entra na app', Boolean(novo.sessao));

    // ---------- Só da primeira vez ----------
    const quantos = correio.recebidos.length;
    r = await publicar(admin, ana.id);
    corpo = await r.json();
    await esperar(600);
    verificar('publicar outra vez não dá as boas-vindas outra vez', r.status === 200 && corpo.boasVindas === null && correio.recebidos.length === quantos);
    verificar('a sessão continua aberta', await naApp(novo.sessao));
    // «Criar link», no painel, continua a fechar as sessões abertas
    await obter(`/api/clientes/${ana.id}/link`, { method: 'POST', headers: { cookie: admin } });
    verificar('«Criar link» no painel fecha as sessões abertas', !(await naApp(novo.sessao)) && !(await naApp(antes.sessao)));

    // ---------- Numa clínica ----------
    corpo = await (await publicar(admin, rio.id)).json();
    verificar('numa clínica, «O vosso site»', corpo.boasVindas.texto.startsWith('Olá!\n\nO vosso site está no ar:'));

    // ---------- Na app: «Põe a app pronta» ----------
    const { link: daApp } = await (await obter(`/api/clientes/${ana.id}/link`, { method: 'POST', headers: { cookie: admin } })).json();
    const sessao = (await entrarPeloLink(daApp)).sessao;
    nav = await abrirNavegador({ porta: 9452 });
    await nav.pedir('Network.enable');
    await nav.pedir('Network.setUserAgentOverride', { userAgent: ANDROID });
    await nav.pedir('WebAuthn.enable', { enableUI: false });
    await nav.pedir('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
    const [nome, valor] = sessao.split('=');
    await nav.pedir('Network.setCookie', { name: nome, value: valor, domain: 'localhost', path: '/' });
    const LOCAL = `http://localhost:${PORTA}`;
    await nav.abrir(`${LOCAL}/meu/`, { largura: 390, altura: 844, movel: true });
    await esperar(1200);
    const cartao = () => nav.avaliar(`document.querySelector('.app-pronta')?.innerText ?? ''`);
    let noCartao = await cartao();
    const noSite = await nav.avaliar(`document.querySelector('.m-no-site')?.innerText ?? ''`);
    verificar(
      'com o site no ar, o início diz «No teu site» com as vagas, e os passos ficam numa linha, por abrir',
      noSite.includes('No teu site') && noSite.includes('Aceito novos pacientes') && noCartao.includes('Põe a app pronta') && noCartao.includes('Faltam 3 passos') && !noCartao.includes('Instalar no ecrã principal'),
      `${noSite} | ${noCartao}`,
    );
    await nav.avaliar(`document.querySelector('.app-pronta summary').click()`);
    await esperar(200);
    noCartao = await cartao();
    verificar('ao tocar, abre com os três passos', ['Entrar com a impressão digital ou o rosto', 'Instalar no ecrã principal', 'Ligar as notificações'].every((parte) => noCartao.includes(parte)), noCartao);
    verificar('sem o convite da chave à parte', !(await nav.avaliar(`Boolean(document.querySelector('.convite-face-id'))`)));
    await nav.avaliar(`document.querySelector('.app-pronta button.botao').click()`);
    await esperarPor(() => base.bd.prepare('SELECT COUNT(*) AS n FROM passkeys WHERE cliente_id = ?').get(ana.id).n === 1, 8000);
    await esperar(400);
    noCartao = await cartao();
    verificar('«Ativar» guarda a chave e marca o passo como feito', noCartao.includes('Feito') && !noCartao.includes('Da próxima vez, entras sem link nem código'), noCartao);
    await nav.avaliar(`[...document.querySelectorAll('.app-pronta button')].find((b) => b.textContent.startsWith('Fechar')).click()`);
    await esperar(200);
    verificar('«Fechar» tira o cartão', !(await cartao()));
    await nav.abrir(`${LOCAL}/meu/`, { largura: 390, altura: 844, movel: true });
    await esperar(1000);
    verificar('e não volta neste aparelho', !(await cartao()));
  } finally {
    base?.fechar();
    await nav?.fechar();
    await app.parar();
    await push.fechar();
    await correio.fechar();
  }
});
