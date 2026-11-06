// O piloto por email (lib/publico/piloto.js): quem confirma a inscrição na lista pode pedir para entrar, e só a esses o convite
// vai por email; depois do pedido, o painel envia o email que pede a opinião e o do fim do piloto
const { BASE, abrirBaseDeDados, arrancarApp, entrarNoPainel, esperarPor, executar, fazerPedido, json, obter, publicar, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

const ligacao = (mensagem, caminho) => mensagem?.texto.match(new RegExp(`https?://[^\\s"<]+${caminho}\\?t=[A-Za-z0-9_-]+`))?.[0];
const relativo = (link) => new URL(link).pathname + new URL(link).search;
const formulario = (caminho, campos, ip = '198.51.100.9') =>
  obter(caminho, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-forwarded-for': ip }, body: new URLSearchParams(campos).toString() });

executar(async () => {
  const correio = await servicoDeEmail();
  const chegaram = (quantos) => esperarPor(() => correio.recebidos.length >= quantos, 8000);
  const ultimo = () => correio.recebidos.at(-1);
  const app = await arrancarApp({ env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'sim', URL_PUBLICO: BASE } });
  let base;
  try {
    const inscricao = (email) => base.bd.prepare('SELECT * FROM lista_lancamento WHERE email = ?').get(email);

    // ---------- Na página de confirmação, o pedido para entrar ----------
    await formulario('/api/lancamento', { email: 'rita@exemplo.test', profissao: 'psicologia', consentimento: 'sim', origem: 'instagram' }, '198.51.100.1');
    await formulario('/api/lancamento', { email: 'olga@exemplo.test', profissao: 'outra', consentimento: 'sim', origem: 'direto' }, '198.51.100.2');
    await chegaram(2);
    // A base de dados só existe depois do primeiro pedido à app
    base = abrirBaseDeDados(app);
    const confirmarRita = relativo(ligacao(correio.recebidos.find((mensagem) => mensagem.para.includes('rita@exemplo.test')), '/lancamento/confirmar'));
    const confirmarOlga = relativo(ligacao(correio.recebidos.find((mensagem) => mensagem.para.includes('olga@exemplo.test')), '/lancamento/confirmar'));
    let html = await texto(confirmarRita);
    verificar('a confirmação pergunta se quer entrar no piloto', html.includes('Queres entrar no piloto?') && html.includes('action="/api/lancamento/piloto"'));
    verificar('com a caixa do email do convite', html.includes('name="piloto" value="sim"') && html.includes('Aceito receber um email com o convite'));
    verificar('só aos psicólogos', !(await texto(confirmarOlga)).includes('Queres entrar no piloto?'));

    const token = new URL(confirmarRita, BASE).searchParams.get('t');
    let r = await formulario('/api/lancamento/piloto', { t: token });
    verificar('sem a caixa marcada, não conta', r.status === 303 && r.headers.get('location') === `/lancamento/confirmar?t=${token}#piloto` && !inscricao('rita@exemplo.test').piloto_em);
    await formulario('/api/lancamento/piloto', { t: 'inventado', piloto: 'sim' });
    r = await formulario('/api/lancamento/piloto', { t: token, piloto: 'sim' });
    verificar('com a caixa marcada, fica o pedido e o dia', r.status === 303 && Boolean(inscricao('rita@exemplo.test').piloto_em));
    verificar('e a página agradece em vez de perguntar', (await texto(confirmarRita)).includes('Pediste para entrar no piloto'));
    verificar('o aviso de privacidade explica o pedido e os emails', (await texto('/privacidade')).includes('podes pedir para entrar no piloto'));

    // ---------- No painel, o convite por email ----------
    const admin = await entrarNoPainel();
    html = await texto('/painel/lancamento', admin);
    verificar('o painel mostra quem pediu para entrar', html.includes('Pediram para entrar (1)') && html.includes('rita@exemplo.test') && html.includes('Enviar o convite por email'));
    const id = inscricao('rita@exemplo.test').id;
    verificar('enviar só com sessão', (await obter('/api/piloto', { method: 'POST', ...json({ inscrito: id }) })).status === 401);
    verificar('nem a quem não pediu', (await obter('/api/piloto', { method: 'POST', ...json({ inscrito: inscricao('olga@exemplo.test').id }, admin) })).status === 404);
    const antes = correio.recebidos.length;
    r = await obter('/api/piloto', { method: 'POST', ...json({ inscrito: id }, admin) });
    const convite = (await r.json()).convite;
    verificar('o convite sai por email', r.status === 200 && (await chegaram(antes + 1)) && ultimo().para.includes('rita@exemplo.test'), JSON.stringify(convite));
    verificar(
      'com a ligação só dela, as condições e porque o recebe',
      ultimo().texto.includes(`/comecar?piloto=${convite.codigo}&de=piloto`) && ultimo().texto.includes('30 dias depois do lançamento') && ultimo().texto.includes('pediste para entrar no piloto'),
    );
    verificar('o convite fica ligado à inscrição, com o dia do envio', convite.inscritoId === id && Boolean(convite.enviadoEm));
    verificar('e não se envia outro', (await obter('/api/piloto', { method: 'POST', ...json({ inscrito: id }, admin) })).status === 409);
    html = await texto('/painel/lancamento', admin);
    verificar('no painel, sai dos pedidos e passa aos convites', !html.includes('Pediram para entrar') && html.includes('Convite enviado por email a'));

    // ---------- Depois do pedido: a opinião e o fim ----------
    const pedido = await fazerPedido({ nome: 'Rita Almeida', email: 'rita@exemplo.test' }, { campos: { piloto: convite.codigo } });
    const rita = base.cliente('Rita Almeida');
    verificar('o pedido entra pelo convite', pedido.status === 200 && rita?.dados.piloto === 'sim');
    const emailDoPiloto = (tipo, cookie = admin) => obter(`/api/piloto/${convite.codigo}/email`, { method: 'POST', ...json({ tipo }, cookie) });
    verificar('a opinião só depois de publicar', (await emailDoPiloto('opiniao')).status === 409);
    await publicar(admin, rita.id);
    verificar('publicado, sai o email de boas-vindas (api/clientes/[id]/publicar)', (await chegaram(antes + 2)) && ultimo().texto.includes('O teu site está no ar'));
    verificar('os emails do piloto só com sessão', (await emailDoPiloto('opiniao', '')).status === 401);
    verificar('e só os que existem', (await emailDoPiloto('outro')).status === 400);
    r = await emailDoPiloto('opiniao');
    verificar('o email que pede a opinião sai', r.status === 200 && (await chegaram(antes + 3)) && ultimo().para.includes('rita@exemplo.test'));
    verificar(
      'com o site, as cinco perguntas e o preço de lançamento',
      ultimo().texto.includes('Olá, Rita!') && ultimo().texto.includes(`/${rita.slug}/`) && ultimo().texto.includes('5. Na app') && ultimo().texto.includes('149 €'),
    );
    r = await emailDoPiloto('fim');
    verificar('o do fim do piloto também', r.status === 200 && (await chegaram(antes + 4)) && ultimo().texto.includes('Obrigado por teres entrado no piloto'));
    verificar('com o preço de fundador e o que acontece se não ficar', ultimo().texto.includes('99 € de entrada') && ultimo().texto.includes('79 € por ano') && ultimo().texto.includes('enviamos-te os teus textos e fotografias'));
    html = await texto('/painel/lancamento', admin);
    verificar('o painel diz quando saiu cada um', html.includes('Opinião pedida a') && html.includes('Fim avisado a') && html.includes('Pedir a opinião outra vez'));
  } finally {
    base?.fechar();
    await app.parar();
    await correio.fechar();
  }
});
