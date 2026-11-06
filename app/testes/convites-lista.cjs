// Convites para a lista de lançamento: cada confirmado tem uma ligação sua (/?colega=<código>). Por cada colega que se
// inscreve por ela e confirma, passa 10 lugares à frente na fila, e o email do lançamento sai pela ordem da fila.
// Não contam as variantes do próprio email, quem já estava na lista, nem o mesmo colega duas vezes.
const { abrirBaseDeDados, arrancarApp, entrarNoPainel, esperarPor, executar, json, obter, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

const ligacao = (mensagem, caminho) => mensagem?.texto.match(new RegExp(`https?://[^\\s"<]+${caminho}\\?t=[A-Za-z0-9_-]+`))?.[0];
const relativo = (link) => new URL(link).pathname + new URL(link).search;
const MENSAGEM = { assunto: 'Abrimos!', texto: 'Olá!\n\nJá abrimos: https://consultorioaberto.pt/comecar?de=lista\n\nAté já' };

executar(async () => {
  const correio = await servicoDeEmail();
  let app = await arrancarApp({ env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  let base;
  // Cada inscrição vem de um endereço IP diferente, como na vida real (o limite é por endereço)
  let ip = 10;
  const inscrever = (email, campos = {}) =>
    obter('/api/lancamento', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-forwarded-for': `198.51.100.${ip++}` },
      body: new URLSearchParams({ email, profissao: 'psicologia', consentimento: 'sim', origem: 'instagram', ...campos }).toString(),
    });
  // O link de confirmação do último email que chegou a este endereço
  const linkDe = async (email) => {
    await esperarPor(() => correio.recebidos.some((mensagem) => mensagem.para.includes(email)), 8000);
    return relativo(ligacao(correio.recebidos.filter((mensagem) => mensagem.para.includes(email)).at(-1), '/lancamento/confirmar'));
  };
  const inscreverEConfirmar = async (email, campos) => {
    await inscrever(email, campos);
    return texto(await linkDe(email));
  };
  const inscrito = (email) => base.bd.prepare('SELECT * FROM lista_lancamento WHERE email = ?').get(email);

  try {
    // ---------- A ligação de cada confirmado ----------
    await inscreverEConfirmar('joao@exemplo.test');
    await inscreverEConfirmar('maria@exemplo.test');
    let html = await inscreverEConfirmar('ana.tres@gmail.com');
    base = abrirBaseDeDados(app);
    verificar('depois de confirmar, mostra o lugar na fila', html.includes('Estás em <strong>3.º lugar</strong> na fila'), html.match(/Estás em[^.]*/)?.[0]);
    const codigo = html.match(/\/\?colega=([a-z0-9]{8})/)?.[1];
    verificar('e a ligação para convidar colegas, com o código guardado', Boolean(codigo) && inscrito('ana.tres@gmail.com').codigo === codigo);
    verificar('com os botões de copiar, de partilhar e do WhatsApp', html.includes('data-copiar') && html.includes('data-partilhar') && html.includes('https://wa.me/?text='));
    verificar('e diz quantos lugares sobe por colega', html.includes('passas 10 lugares à frente') && html.includes('Ainda ninguém se inscreveu pela tua ligação'));
    const linkDaAna = await linkDe('ana.tres@gmail.com');

    // ---------- A página principal pela ligação ----------
    html = await texto(`/?colega=${codigo}`);
    verificar('quem chega pela ligação vê quem convidou (sem o nome nem o email)', html.includes('Um colega convidou-te') && !html.includes('ana.tres'));
    verificar('e a inscrição leva o código e a origem', html.includes(`name="colega" value="${codigo}"`) && html.includes('name="origem" value="colega"'));
    verificar('uma campanha no ?de= continua a mandar na origem', (await texto(`/?colega=${codigo}&de=instagram`)).includes('name="origem" value="instagram"'));
    html = await texto('/?colega=zzzzzzzz');
    verificar('um código que não existe não faz nada', !html.includes('Um colega convidou-te') && !html.includes('name="colega"'));
    verificar('a lista explica que se passa à frente', html.includes('ligação tua para convidar colegas e passar à frente'));

    // ---------- O código não se perde pelo caminho ----------
    html = await texto(`/comecar?colega=${codigo}`);
    verificar('o /comecar, para experimentar, leva o código até à inscrição no fim', html.includes('Ainda não abrimos') && html.includes(codigo));
    html = await texto(`/quanto-cobrar?colega=${codigo}`);
    verificar('e a calculadora leva-o de volta à lista', html.includes(codigo));

    // ---------- Os colegas que entram pela ligação ----------
    await inscrever('rui@exemplo.test', { colega: codigo, origem: 'colega' });
    await linkDe('rui@exemplo.test');
    verificar('a inscrição fica ligada a quem convidou', Number(inscrito('rui@exemplo.test').convidado_por) === Number(inscrito('ana.tres@gmail.com').id) && inscrito('rui@exemplo.test').origem === 'colega');
    verificar('mas só conta depois de o colega confirmar', (await texto(linkDaAna)).includes('Estás em <strong>3.º lugar</strong>'));
    await texto(await linkDe('rui@exemplo.test'));
    html = await texto(linkDaAna);
    verificar('quando confirma, quem convidou passa 10 lugares à frente', html.includes('Estás em <strong>1.º lugar</strong>') && html.includes('Já entrou 1 colega pela tua ligação'));

    await inscreverEConfirmar('anatres+lista@gmail.com', { colega: codigo });
    verificar('convidar-se a si próprio, com outra variante do email, não conta', inscrito('anatres+lista@gmail.com').convidado_por === null);
    await inscreverEConfirmar('joao+novo@exemplo.test', { colega: codigo });
    verificar('quem já estava na lista, com outra variante do email, também não', inscrito('joao+novo@exemplo.test').convidado_por === null);
    await inscreverEConfirmar('rita.silva@gmail.com', { colega: codigo });
    await inscreverEConfirmar('ritasilva@gmail.com', { colega: codigo });
    verificar('o mesmo colega com dois emails conta uma vez', Number(inscrito('rita.silva@gmail.com').convidado_por) === Number(inscrito('ana.tres@gmail.com').id) && inscrito('ritasilva@gmail.com').convidado_por === null);
    verificar('a contagem chega aos 2 colegas', (await texto(linkDaAna)).includes('Já entraram 2 colegas pela tua ligação'));

    // ---------- O painel e o aviso de privacidade ----------
    const admin = await entrarNoPainel();
    html = await texto('/painel/lancamento', admin);
    verificar('o painel mostra o lugar na fila e os colegas de cada um', html.includes('1.º na fila') && html.includes('trouxe 2 colegas') && html.includes('2 entraram pela ligação de um colega'));
    const csv = await (await obter('/painel/lancamento/lista.csv', { headers: { cookie: admin } })).text();
    verificar('e o CSV também', csv.includes('"lugar_na_fila","colegas_que_trouxe"') && csv.includes('"ana.tres@gmail.com","Psicologia","","instagram"'));
    verificar('as origens contam os convites de colegas', (await texto('/painel/origens', admin)).includes('Convites de colegas da lista'));
    verificar('o aviso de privacidade explica os convites', (await texto('/privacidade')).includes('guardamos quem te convidou'));
    base.fechar();
    base = null;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- O dia do lançamento: o email sai pela ordem da fila ----------
  app = await arrancarApp({ pasta: app.pasta, env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'nao', EMAIL_MAXIMO_POR_DIA: '2' } });
  try {
    const admin = await entrarNoPainel();
    const antes = correio.recebidos.length;
    const resultado = await (await obter('/api/lancamento/envio', { method: 'POST', ...json(MENSAGEM, admin) })).json();
    await esperarPor(() => correio.recebidos.length >= antes + 2, 8000);
    const enviados = correio.recebidos.slice(antes).map((mensagem) => mensagem.para[0]);
    verificar('quem trouxe colegas recebe primeiro, e depois a ordem de inscrição', resultado.enviados === 2 && enviados[0] === 'ana.tres@gmail.com' && enviados[1] === 'joao@exemplo.test', enviados.join(', '));
    const pagina = await texto('/');
    verificar('depois de abrir, a ligação já não faz nada', !pagina.includes('Um colega convidou-te') && !pagina.includes('name="colega"'));
  } finally {
    await app.parar();
    await correio.fechar();
  }
});
