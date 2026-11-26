// O piloto (lib/publico/piloto.js), pago a preço de fundador desde 9/11/2026: quem confirma a inscrição na lista pode pedir
// para entrar, e só a esses o convite vai por email. O pedido pelo convite fica logo como fundador e segue o caminho normal:
// a aprovação, a entrada (aqui pela referência Multibanco, com uma Eupago a fingir) e a publicação. Depois, o painel envia o
// email que pede a opinião, com as seis perguntas; o do fim do piloto grátis já não existe.
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, BASE, abrirBaseDeDados, arrancarApp, entrarNoPainel, entrarPeloLink, esperarPor, executar, fazerPedido, json, obter, publicar, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

const CHAVE = 'chave-de-teste-eupago';
const ligacao = (mensagem, caminho) => mensagem?.texto.match(new RegExp(`https?://[^\\s"<]+${caminho}\\?t=[A-Za-z0-9_-]+`))?.[0];
const relativo = (link) => new URL(link).pathname + new URL(link).search;
const formulario = (caminho, campos, ip = '198.51.100.9') =>
  obter(caminho, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-forwarded-for': ip }, body: new URLSearchParams(campos).toString() });
const semGratis = (textoDoEmail) => !/grátis|sem pagares nada|não pagas nada/i.test(textoDoEmail);

// Uma Eupago a fingir, só com a referência Multibanco (a completa está no teste cobrancas)
function eupagoFalsa() {
  const pedidos = [];
  const servidor = http.createServer((pedido, resposta) => {
    let corpo = '';
    pedido.on('data', (parte) => (corpo += parte));
    pedido.on('end', () => {
      const dados = JSON.parse(corpo || '{}');
      pedidos.push({ caminho: pedido.url, dados });
      const multibanco = pedido.url === '/clientes/rest_api/multibanco/create' && dados.chave === CHAVE;
      resposta.writeHead(multibanco ? 200 : 404, { 'content-type': 'application/json' });
      resposta.end(JSON.stringify(multibanco ? { sucesso: true, estado: 0, resposta: 'OK', referencia: '123456781', valor: String(dados.valor), entidade: '12345' } : {}));
    });
  });
  return new Promise((resolver) => servidor.listen(0, '127.0.0.1', () => resolver({ servidor, pedidos, porta: servidor.address().port })));
}

executar(async () => {
  const { versaoDoSite } = await import(pathToFileURL(path.join(APP, 'src', 'lib', 'pagamentos', 'aprovacao.js')).href);
  const correio = await servicoDeEmail();
  const eupago = await eupagoFalsa();
  const chegaram = (quantos) => esperarPor(() => correio.recebidos.length >= quantos, 8000);
  const ultimo = () => correio.recebidos.at(-1);
  const app = await arrancarApp({
    env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'sim', URL_PUBLICO: BASE, EUPAGO_CHAVE: CHAVE, EUPAGO_URL: `http://127.0.0.1:${eupago.porta}` },
  });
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
    verificar(
      'a preço de fundador, pago depois de aprovar, e sem dizer que é grátis',
      html.includes('É a preço de fundador, 99&nbsp;€ de entrada e 79&nbsp;€ por ano, e só se paga depois de aprovar o site') && !html.includes('grátis até'),
    );
    verificar('não aparece a quem escolheu "Outra"', !(await texto(confirmarOlga)).includes('Queres entrar no piloto?'));

    const token = new URL(confirmarRita, BASE).searchParams.get('t');
    let r = await formulario('/api/lancamento/piloto', { t: token });
    verificar('sem a caixa marcada, não conta', r.status === 303 && r.headers.get('location') === `/lancamento/confirmar?t=${token}#piloto` && !inscricao('rita@exemplo.test').piloto_em);
    await formulario('/api/lancamento/piloto', { t: 'inventado', piloto: 'sim' });
    r = await formulario('/api/lancamento/piloto', { t: token, piloto: 'sim' });
    verificar('com a caixa marcada, fica o pedido e o dia', r.status === 303 && Boolean(inscricao('rita@exemplo.test').piloto_em));
    verificar('e a página agradece em vez de perguntar', (await texto(confirmarRita)).includes('Pediste para entrar no piloto'));
    const privacidade = await texto('/privacidade');
    verificar('o aviso de privacidade explica o pedido e o email da opinião', privacidade.includes('podes pedir para entrar no piloto') && privacidade.includes('a preço de fundador') && !privacidade.includes('o que avisa do fim'));
    verificar(
      'e os termos descrevem o piloto pago',
      (await texto('/termos')).includes('é fundador e paga o preço de fundador: 99&nbsp;€ de entrada, com o primeiro ano, e 79&nbsp;€ por ano'),
    );

    // ---------- No painel, o convite por email ----------
    const admin = await entrarNoPainel();
    html = await texto('/painel/lancamento', admin);
    verificar('o painel mostra quem pediu para entrar', html.includes('Pediram para entrar (1)') && html.includes('rita@exemplo.test') && html.includes('Enviar o convite por email'));
    verificar('e explica o piloto pago', html.includes('5 psicólogos fazem o site a preço de fundador (99 € de entrada, com o 1.º ano, e 79 € por ano)') && !html.includes('sem pagar'));
    const id = inscricao('rita@exemplo.test').id;
    verificar('enviar só com sessão', (await obter('/api/piloto', { method: 'POST', ...json({ inscrito: id }) })).status === 401);
    verificar('nem a quem não pediu', (await obter('/api/piloto', { method: 'POST', ...json({ inscrito: inscricao('olga@exemplo.test').id }, admin) })).status === 404);
    const antes = correio.recebidos.length;
    r = await obter('/api/piloto', { method: 'POST', ...json({ inscrito: id }, admin) });
    const convite = (await r.json()).convite;
    verificar('o convite sai por email', r.status === 200 && (await chegaram(antes + 1)) && ultimo().para.includes('rita@exemplo.test'), JSON.stringify(convite));
    verificar(
      'com a ligação só dela, o preço de fundador, que se paga depois de aprovar, e porque o recebe',
      ultimo().texto.includes(`/comecar?piloto=${convite.codigo}&de=piloto`) &&
        ultimo().texto.includes('É a preço de fundador: 99 € de entrada, já com o primeiro ano, e 79 € por ano') &&
        ultimo().texto.includes('Só pagas depois de veres o site e o aprovares') &&
        ultimo().texto.includes('pediste para entrar no piloto'),
    );
    verificar('sem dizer que é grátis', semGratis(ultimo().texto), ultimo().texto);
    verificar('o convite fica ligado à inscrição, com o dia do envio', convite.inscritoId === id && Boolean(convite.enviadoEm));
    verificar('e não se envia outro', (await obter('/api/piloto', { method: 'POST', ...json({ inscrito: id }, admin) })).status === 409);
    html = await texto('/painel/lancamento', admin);
    verificar('no painel, sai dos pedidos e passa aos convites', !html.includes('Pediram para entrar') && html.includes('Convite enviado por email a'));

    // ---------- O pedido pelo convite: logo fundador ----------
    const pedido = await fazerPedido({ nome: 'Rita Almeida', email: 'rita@exemplo.test', ers: 'E123456', nif: '123456789' }, { campos: { piloto: convite.codigo } });
    const rita = base.cliente('Rita Almeida');
    verificar('o pedido entra pelo convite', pedido.status === 200 && rita?.dados.piloto === 'sim');
    const fundador = JSON.parse(base.bd.prepare('SELECT fundador FROM clientes WHERE id = ?').get(rita.id).fundador || 'null');
    verificar('e fica logo como fundador, com o preço de fundador', fundador?.entrada === '99' && fundador?.anuidade === '79' && Boolean(fundador?.desde) && !fundador?.autorizadoEm, JSON.stringify(fundador));
    html = await texto('/painel/clientes', admin);
    verificar('a lista de clientes marca-o como fundador e do piloto', html.includes('cartao-cliente__fundador">Fundador</span>') && html.includes('cartao-cliente__fundador">Piloto</span>'));

    // ---------- A aprovação e a entrada, como nos outros ----------
    const pagar = async (sessao) => {
      const resposta = await obter('/api/meu/pagamento', { method: 'POST', ...json({ metodo: 'multibanco' }, sessao) });
      return { status: resposta.status, corpo: await resposta.json() };
    };
    r = await obter(`/api/clientes/${rita.id}/aprovacao`, { method: 'POST', headers: { cookie: admin } });
    const { link } = await r.json();
    verificar(
      'o email da aprovação diz que se paga a entrada depois de aprovar',
      r.status === 200 && (await chegaram(antes + 2)) && ultimo().texto.includes('Depois de o aprovares, pagas a entrada e publicamos.'),
    );
    const sessao = (await entrarPeloLink(link)).sessao;
    html = await texto('/meu/aprovar', sessao);
    verificar('a página de aprovação mostra o preço de fundador e como pagar', html.includes('99 € de entrada') && html.includes('79 € por ano') && html.includes('pagas a entrada aqui mesmo') && !html.includes('grátis'));
    verificar('antes de aprovar, não se paga', (await pagar(sessao)).status === 409 && eupago.pedidos.length === 0);
    r = await obter('/api/meu/aprovacao', { method: 'POST', ...json({ acao: 'aprovar', versao: versaoDoSite(base.cliente('Rita Almeida')), confirmo: true }, sessao) });
    verificar('aprova o site', r.status === 200);
    const paga = await pagar(sessao);
    const cobranca = paga.corpo.cobranca;
    verificar('aprovado, há a cobrança da entrada, com o preço de fundador', paga.status === 200 && cobranca?.valor.startsWith('99,00') && eupago.pedidos.at(-1)?.dados.valor === 99, JSON.stringify(paga.corpo));
    const pagamentos = () => base.bd.prepare('SELECT * FROM pagamentos WHERE cliente_id = ?').all(rita.id);
    await obter(`/api/pagamentos/eupago?${new URLSearchParams({ valor: '99.00', referencia: cobranca.referencia, identificador: cobranca.id, mp: 'PC:PT', chave_api: CHAVE, entidade: '12345' })}`);
    verificar('o pagamento chega e regista a entrada', pagamentos().length === 1 && pagamentos()[0].tipo === 'entrada' && pagamentos()[0].valor_centimos === 9900, JSON.stringify(pagamentos()));

    // ---------- Publicado: o estado do pagamento normal e a opinião ----------
    const emailDoPiloto = (tipo, cookie = admin) => obter(`/api/piloto/${convite.codigo}/email`, { method: 'POST', ...json({ tipo }, cookie) });
    verificar('a opinião só depois de publicar', (await emailDoPiloto('opiniao')).status === 409);
    await publicar(admin, rita.id);
    verificar('publicado, sai o email de boas-vindas (api/clientes/[id]/publicar)', (await chegaram(antes + 3)) && ultimo().texto.includes('O teu site está no ar'));
    html = await texto(`/painel/${rita.id}`, admin);
    verificar('o estado do pagamento é o normal: pago até daqui a um ano', html.includes('estado-pagamento--pago') && html.includes('Pago até') && !html.includes('Piloto: grátis'));
    verificar('os emails do piloto só com sessão', (await emailDoPiloto('opiniao', '')).status === 401);
    verificar('e só os que existem', (await emailDoPiloto('outro')).status === 400);
    verificar('o email do fim do piloto já não existe', (await emailDoPiloto('fim')).status === 400 && correio.recebidos.length === antes + 3);
    r = await emailDoPiloto('opiniao');
    verificar('o email que pede a opinião sai', r.status === 200 && (await chegaram(antes + 4)) && ultimo().para.includes('rita@exemplo.test'));
    const opiniao = ultimo();
    verificar('com o site e as seis perguntas', opiniao.cabecalhos.includes('Seis perguntas sobre o teu site') && opiniao.texto.includes('Olá, Rita!') && opiniao.texto.includes(`/${rita.slug}/`) && opiniao.texto.includes('5. Na app'));
    verificar('a 4 pergunta pelo preço normal e pelos 149 € por ano', opiniao.texto.includes('4. Pagavas o preço normal, 199 € e 119 € por ano? E se fossem 149 € por ano? O que faltava para dizeres que sim?'));
    verificar(
      'e a 6 pelo plano mensal',
      opiniao.texto.includes('6. Pagavas 9 a 15 € por mês por um plano com as marcações com lembretes, o domínio e um relatório mensal das visitas?'),
    );
    verificar('sem dizer que é grátis', semGratis(opiniao.texto));
    html = await texto('/painel/lancamento', admin);
    verificar('o painel diz quando saiu, e já não tem o aviso do fim', html.includes('Opinião pedida a') && html.includes('Pedir a opinião outra vez') && !html.includes('Avisar do fim'));

    // ---------- Os fundadores são só 5: com 5 convites, não há um 6.º (10/11/2026) ----------
    const conviteNovo = (nota) => obter('/api/piloto', { method: 'POST', ...json({ nota }, admin) });
    const feitos = base.bd.prepare('SELECT COUNT(*) AS n FROM convites_piloto').get().n;
    for (let i = feitos; i < 5; i++) await conviteNovo(`Convidado ${i + 1}`);
    r = await conviteNovo('O sexto');
    const sexto = await r.json();
    verificar('com 5 convites do piloto, o 6.º é recusado', r.status === 400 && sexto.erro.includes('os fundadores são só 5') && base.bd.prepare('SELECT COUNT(*) AS n FROM convites_piloto').get().n === 5, JSON.stringify(sexto));
    // Se um cliente do piloto sair ou não aprovar e for apagado, a vaga liberta-se para outro colega
    r = await obter(`/api/clientes/${rita.id}`, { method: 'DELETE', headers: { cookie: admin } });
    verificar('apagar um cliente do piloto apaga o convite dele e liberta a vaga', r.status === 200 && base.bd.prepare('SELECT COUNT(*) AS n FROM convites_piloto').get().n === 4);
    r = await conviteNovo('Substituta');
    verificar('e volta a dar para criar o 5.º convite', r.status === 200 && base.bd.prepare('SELECT COUNT(*) AS n FROM convites_piloto').get().n === 5);
  } finally {
    base?.fechar();
    await app.parar();
    await correio.fechar();
    eupago.servidor.close();
  }
});
