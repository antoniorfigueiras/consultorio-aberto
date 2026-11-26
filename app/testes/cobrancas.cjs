// Os pagamentos pela app, depois de aprovar o site (src/lib/pagamentos/cobrancas.js e src/lib/pagamentos/eupago.js), com uma Eupago a
// fingir (um servidor local com as duas chamadas da API): a referência Multibanco (a mesma, enquanto não for paga), o
// pedido MB Way (o telemóvel validado), o aviso de pagamento (só com a nossa chave, o pedido e o valor certos, e uma vez
// só) e o pagamento registado, como no painel.
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, abrirBaseDeDados, arrancarApp, entrarNoPainel, entrarPeloLink, executar, fazerPedido, json, obter, texto, verificar } = require('./ajudas.cjs');

const CHAVE = 'chave-de-teste-eupago';

// A Eupago a fingir: guarda os pedidos e responde como a documentação (docs.eupago.pt)
function eupagoFalsa() {
  const pedidos = [];
  let referencias = 0;
  const servidor = http.createServer((pedido, resposta) => {
    let corpo = '';
    pedido.on('data', (parte) => (corpo += parte));
    pedido.on('end', () => {
      const dados = JSON.parse(corpo || '{}');
      pedidos.push({ caminho: pedido.url, autorizacao: pedido.headers.authorization, dados });
      const responder = (estado, objeto) => {
        resposta.writeHead(estado, { 'content-type': 'application/json' });
        resposta.end(JSON.stringify(objeto));
      };
      if (pedido.url === '/clientes/rest_api/multibanco/create') {
        if (dados.chave !== CHAVE) return responder(200, { sucesso: false, estado: -10, resposta: 'Chave de API inválida.' });
        referencias += 1;
        return responder(200, { sucesso: true, estado: 0, resposta: 'OK', referencia: `12345678${referencias}`, valor: String(dados.valor), entidade: '12345' });
      }
      if (pedido.url === '/api/v1.02/mbway/create') {
        if (pedido.headers.authorization !== `ApiKey ${CHAVE}`) return responder(401, { transactionStatus: 'Rejected', code: 'APIKEY_MISSING', text: 'API Key was not available in the request' });
        if (dados.payment?.customerPhone === '910000000') return responder(400, { transactionStatus: 'Rejected', code: 'ALIAS', text: 'Alias inválido' });
        return responder(201, { transactionStatus: 'Success', transactionID: `trans-${pedidos.length}`, reference: '2914983' });
      }
      responder(404, {});
    });
  });
  return new Promise((resolver) => servidor.listen(0, '127.0.0.1', () => resolver({ servidor, pedidos, porta: servidor.address().port })));
}

executar(async () => {
  const { versaoDoSite } = await import(pathToFileURL(path.join(APP, 'src', 'lib', 'pagamentos', 'aprovacao.js')).href);
  const eupago = await eupagoFalsa();
  const app = await arrancarApp({ env: { EUPAGO_CHAVE: CHAVE, EUPAGO_URL: `http://127.0.0.1:${eupago.porta}` } });
  let base;
  try {
    await fazerPedido({ nome: 'Paula Paga', email: 'paula@example.com', ers: 'E123456', nif: '123456789', telefone: '912345678' });
    await fazerPedido({ nome: 'Rita Referência', email: 'rita@example.com', ers: 'E123457', nif: '123456789' });
    base = abrirBaseDeDados(app);
    const admin = await entrarNoPainel();

    // Enviar para aprovação e entrar pelo link (a sessão da app); aprovar, se for preciso
    const enviar = async (nome) => {
      const { link } = await (await obter(`/api/clientes/${base.cliente(nome).id}/aprovacao`, { method: 'POST', headers: { cookie: admin } })).json();
      return (await entrarPeloLink(link)).sessao;
    };
    const aprovar = (nome, sessao) => obter('/api/meu/aprovacao', { method: 'POST', ...json({ acao: 'aprovar', versao: versaoDoSite(base.cliente(nome)), confirmo: true }, sessao) });
    const pagar = async (sessao, corpo) => {
      const resposta = await obter('/api/meu/pagamento', { method: 'POST', ...json(corpo, sessao) });
      return { status: resposta.status, corpo: await resposta.json() };
    };
    const aviso = (parametros) => obter(`/api/pagamentos/eupago?${new URLSearchParams(parametros)}`);
    const pagamentosDe = (nome) => base.bd.prepare('SELECT * FROM pagamentos WHERE cliente_id = ?').all(base.cliente(nome).id);

    // ---------- Antes de aprovar, nada a pagar ----------
    const paula = await enviar('Paula Paga');
    let r = await pagar(paula, { metodo: 'multibanco' });
    verificar('antes de aprovar, não se paga', r.status === 409 && eupago.pedidos.length === 0);
    await aprovar('Paula Paga', paula);
    const pagina = await texto('/meu/aprovar', paula);
    verificar('aprovado, a página mostra como pagar: referência Multibanco e MB Way', pagina.includes('Pagar a entrada') && pagina.includes('Referência Multibanco') && pagina.includes('MB Way'));

    // ---------- A referência Multibanco ----------
    r = await pagar(paula, { metodo: 'multibanco' });
    const referencia = r.corpo.cobranca;
    const criacao = eupago.pedidos.at(-1);
    verificar(
      'a referência Multibanco: a entidade, a referência e o valor da entrada',
      r.status === 200 && referencia.entidade === '12345' && referencia.referencia === '123456781' && referencia.valor.startsWith('199,00') && referencia.estado === 'pendente',
      JSON.stringify(r.corpo),
    );
    verificar(
      'pedida à Eupago com a chave, o valor, um só pagamento e o nosso identificador',
      criacao.caminho === '/clientes/rest_api/multibanco/create' && criacao.dados.chave === CHAVE && criacao.dados.valor === 199 && criacao.dados.per_dup === 0 && criacao.dados.id === referencia.id,
      JSON.stringify(criacao),
    );
    r = await pagar(paula, { metodo: 'multibanco' });
    verificar('pedir outra vez dá a mesma referência, sem pedir outra à Eupago', r.corpo.cobranca.referencia === referencia.referencia && eupago.pedidos.length === 1);
    verificar('e a página já a mostra ao voltar', (await texto('/meu/aprovar', paula)).includes('123 456 781'));

    // ---------- O MB Way ----------
    r = await pagar(paula, { metodo: 'mbway', telemovel: '123' });
    verificar('um telemóvel que não é de Portugal é recusado logo', r.status === 400 && eupago.pedidos.length === 1);
    r = await pagar(paula, { metodo: 'mbway', telemovel: '910000000' });
    verificar('se a Eupago recusar, diz que não foi possível', r.status === 502 && /MB Way/.test(r.corpo.erro));
    r = await pagar(paula, { metodo: 'mbway', telemovel: '+351 912 345 678' });
    const mbway = r.corpo.cobranca;
    const pedidoMbway = eupago.pedidos.at(-1);
    verificar('o pedido MB Way sai para o telemóvel, sem o 351 nem os espaços', r.status === 200 && mbway.metodo === 'mbway' && mbway.estado === 'pendente', JSON.stringify(r.corpo));
    verificar(
      'com a chave no cabeçalho, o valor, o telemóvel e o indicativo',
      pedidoMbway.autorizacao === `ApiKey ${CHAVE}` && pedidoMbway.dados.payment.amount.value === 199 && pedidoMbway.dados.payment.customerPhone === '912345678' && pedidoMbway.dados.payment.countryCode === '+351',
      JSON.stringify(pedidoMbway),
    );
    const estado = async (id) => (await (await obter(`/api/meu/pagamento?id=${id}`, { headers: { cookie: paula } })).json()).cobranca?.estado;
    verificar('enquanto não aprova, está pendente', (await estado(mbway.id)) === 'pendente');

    // ---------- O aviso de pagamento ----------
    const certo = { valor: '199.00', canal: 'Teste', referencia: '2914983', transacao: '1', identificador: mbway.id, mp: 'MW:PT', chave_api: CHAVE, data: '2026-11-06:10:00', entidade: '' };
    r = await aviso({ ...certo, chave_api: 'outra-chave-qualquer' });
    verificar('um aviso sem a nossa chave é recusado, e não regista nada', r.status === 403 && pagamentosDe('Paula Paga').length === 0);
    r = await aviso({ ...certo, valor: '1.00' });
    verificar('um aviso com outro valor não marca nada', r.status === 200 && (await estado(mbway.id)) === 'pendente' && pagamentosDe('Paula Paga').length === 0);
    r = await aviso(certo);
    let pagamentos = pagamentosDe('Paula Paga');
    verificar(
      'o aviso certo marca o pedido como pago e regista a entrada, como no painel',
      r.status === 200 && (await estado(mbway.id)) === 'paga' && pagamentos.length === 1 && pagamentos[0].tipo === 'entrada' && pagamentos[0].valor_centimos === 19900 && pagamentos[0].nota.includes('MB Way'),
      JSON.stringify(pagamentos),
    );
    await aviso(certo);
    verificar('um aviso repetido não regista outra vez', pagamentosDe('Paula Paga').length === 1);
    // Se a Paula pagar também a referência Multibanco que tinha pedido antes, não entra uma segunda entrada
    r = await aviso({ valor: '199.00', referencia: referencia.referencia, identificador: referencia.id, mp: 'PC:PT', chave_api: CHAVE, entidade: '12345' });
    verificar('pagar também outra cobrança pendente da mesma entrada não duplica o pagamento', r.status === 200 && (await estado(referencia.id)) === 'paga' && pagamentosDe('Paula Paga').length === 1);
    r = await pagar(paula, { metodo: 'multibanco' });
    verificar('paga a entrada, já não há nada por pagar', r.status === 409);
    verificar('a página diz que recebemos o pagamento', (await texto('/meu/aprovar', paula)).includes('Recebemos o pagamento'));
    const painel = await texto(`/painel/${base.cliente('Paula Paga').id}`, admin);
    verificar('e o painel também: entrada paga, já podes publicar', painel.includes('Entrada paga a') && painel.includes('Já podes publicar'));
    verificar('sem sessão, não se vê o estado de um pedido', (await obter(`/api/meu/pagamento?id=${mbway.id}`)).status === 401);
    const rita = await enviar('Rita Referência');
    verificar('nem com a sessão de outro cliente', (await obter(`/api/meu/pagamento?id=${mbway.id}`, { headers: { cookie: rita } })).status === 404);

    // ---------- O aviso também pode vir no corpo (POST) ----------
    await aprovar('Rita Referência', rita);
    const daRita = (await pagar(rita, { metodo: 'multibanco' })).corpo.cobranca;
    r = await obter('/api/pagamentos/eupago', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ valor: '199.00', referencia: daRita.referencia, identificador: daRita.id, mp: 'PC:PT', chave_api: CHAVE, entidade: '12345' }).toString(),
    });
    pagamentos = pagamentosDe('Rita Referência');
    verificar('um aviso no corpo de um POST também regista o pagamento da referência', r.status === 200 && pagamentos.length === 1 && pagamentos[0].nota.includes('referência Multibanco'), JSON.stringify(pagamentos));
  } finally {
    base?.fechar();
    await app.parar();
    eupago.servidor.close();
  }
});
