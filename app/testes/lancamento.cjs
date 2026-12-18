// A lista de lançamento: antes de abrir, está fechado tudo o que pressupõe o serviço aberto (o /comecar, os pedidos e o
// diretório) e a página principal recolhe emails. A inscrição confirma-se por email e, no dia do lançamento, o painel
// envia a todos os confirmados, aos poucos, dentro do limite do serviço de email
const { BASE, abrirBaseDeDados, arrancarApp, entrarNoPainel, esperar, esperarPor, executar, fazerPedido, json, obter, publicar, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

const ligacao = (mensagem, caminho) => mensagem?.texto.match(new RegExp(`https?://[^\\s"<]+${caminho}\\?t=[A-Za-z0-9_-]+`))?.[0];
const relativo = (link) => new URL(link).pathname + new URL(link).search;
const MENSAGEM = { assunto: 'Abrimos!', texto: 'Olá!\n\nJá abrimos: https://consultorioaberto.pt/comecar?de=lista\n\nAté já' };

executar(async () => {
  const correio = await servicoDeEmail();
  const chegaram = (quantos) => esperarPor(() => correio.recebidos.length >= quantos, 8000);
  let app = await arrancarApp({ env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  let base;
  const inscritos = () => base.bd.prepare('SELECT * FROM lista_lancamento ORDER BY id').all();
  try {
    // ---------- A página principal em pré-lançamento ----------
    let html = await texto('/?de=instagram');
    verificar('a página principal mostra a lista de lançamento', html.includes('id="lista"') && html.includes('action="/api/lancamento"') && html.includes('Avisa-me no lançamento'));
    verificar('com o endereço canónico, o mesmo com as ligações de campanha', /<link rel="canonical" href="https?:\/\/[^"?]+\/">/.test(await texto('/?de=instagram')));
    verificar('com a origem da visita no formulário', html.includes('name="origem" value="instagram"'));
    // Desde 10/11/2026, o pré-lançamento é só para psicólogos (pesquisa/17): a profissão vai escondida
    verificar('só para psicólogos: a profissão vai escondida, e a página não fala das outras', html.includes('<input type="hidden" name="profissao" value="psicologia">') && !html.includes('id="lista-profissao"') && !html.includes('Também para nutricionistas'));
    // Desde 18/12/2026, o preço está só na lista, a seguir à abertura (antes, também numa secção «Preço» mais abaixo)
    verificar(
      'antes de abrir, o preço é o de lançamento, com o normal ao lado, e só na lista',
      html.includes('<p class="lugar__preco"><strong>149&nbsp;€</strong> <span>de entrada, em vez de 199&nbsp;€') && html.includes('O preço normal é 199&nbsp;€ e 119&nbsp;€ por ano') && !html.includes('id="preco"') && !html.includes('preco__cartao') && !html.includes('href="#preco"'),
    );
    // Antes de abrir, a página principal é a do pré-lançamento (para psicólogos): as clínicas têm a página delas, com a lista
    verificar('e as clínicas têm a página delas, com a lista', html.includes('<a href="/clinicas">Vê o site para clínicas</a>') && (await texto('/clinicas')).includes('action="/api/lancamento"'));
    const dasClinicas = await texto('/clinicas');
    verificar('na página das clínicas, antes de abrir, a lista é só de psicologia, com a profissão escondida', dasClinicas.includes('<input type="hidden" name="profissao" value="psicologia">') && !dasClinicas.includes('>Nutrição</option>'));
    verificar('não promete o site esta semana', html.includes('Abrimos em breve') && !html.includes('esta semana'));
    verificar('os botões principais levam à lista', html.includes('href="#lista">Avisa-me</a>') && html.includes('href="#lista">Avisa-me no lançamento'));
    verificar('e o assistente fica para experimentar', html.includes('href="/comecar" data-continuar>Continuar o meu site') && !html.includes('Experimentar grátis'));
    verificar('e as ligações para o diretório saem', !html.includes('href="/psicologos"') && !html.includes('Encontrar um psicólogo'));
    // A imagem de quando se partilha o link (WhatsApp, Instagram), de marketing/fonte/pecas.cjs, e não o ícone quadrado
    const partilha = await obter('/partilha-psicologos.png');
    verificar(
      'um link partilhado mostra a imagem larga da página (1200 × 630)',
      html.includes('/partilha-psicologos.png">') && html.includes('<meta property="og:title" content="Consultório Aberto · Tu dás as consultas. Do site tratamos nós.">') && !html.includes('nutricionistas') && html.includes('<meta property="og:image:width" content="1200">') && html.includes('summary_large_image') && partilha.status === 200 && (partilha.headers.get('content-type') ?? '').includes('image/png'),
    );
    verificar(
      'a página do pré-lançamento: para psicólogos, com o nome e o site no primeiro ecrã, a lista logo a seguir e o CSS dela',
      html.includes('Tu dás as consultas. Do&nbsp;site tratamos&nbsp;nós.') && html.includes('<p class="pre__sub">Para psicólogos,') && html.includes('<section class="pre pre--experimenta experimenta" id="experimenta"') && html.indexOf('id="e-nome"') < html.indexOf('id="lista"') && html.indexOf('id="lista"') < html.indexOf('class="inscricao"') && html.indexOf('class="inscricao"') < html.indexOf('id="inclui"') && html.includes('href="#lista" data-guardar>Guardar o meu lugar') && html.includes('/recursos/principal/pre-lancamento.css') && (await obter('/recursos/principal/pre-lancamento.css')).status === 200,
    );
    verificar(
      'para quem vai abrir: os oito passos do guia, cada um com a ligação para a ajuda, e o último é o serviço',
      html.includes('<section class="seccao pre__seccao" id="por-ordem"') &&
        (html.match(/<a class="ordem__onde" href="/g) ?? []).length === 8 &&
        html.includes('<a class="ordem__onde" href="/guias/abrir-consultorio-de-psicologia">Na lista grátis</a>') &&
        html.includes('<li class="ordem__nosso">') &&
        html.includes('<a class="ordem__onde" href="#experimenta">Vê o teu site</a>'),
    );
    verificar('e curta: sem o «Como funciona», a rede e a comparação, que voltam no lançamento', !html.includes('id="como-funciona"') && !html.includes('id="rede"') && !html.includes('id="comparar"'));
    // A estrutura de 18/12/2026 (pesquisa/19, secção 10): as secções por esta ordem, a montra dos exemplos com o script
    // dela, e no fim uma linha em vez do bloco escuro
    const ordemDasSeccoes = ['id="experimenta"', 'id="lista"', 'id="desenhos"', 'id="inclui"', 'id="ja-tens-site"', 'id="por-ordem"', 'id="quem"', 'id="perguntas"', 'class="fim"'].map((marca) => html.indexOf(marca));
    verificar('as secções por esta ordem: a abertura, a lista, os exemplos, o primeiro dia, quem já tem site, os passos, quem está por trás, as perguntas e o fim', ordemDasSeccoes.every((onde, i) => onde > 0 && (i === 0 || onde > ordemDasSeccoes[i - 1])) && !html.includes('class="chamada"'), JSON.stringify(ordemDasSeccoes));
    verificar(
      'os exemplos numa montra: seis pessoas, cada uma com o seu site, a primeira escolhida, e o script que os troca',
      (html.match(/<button type="button" class="montra__pessoa" aria-pressed="(true|false)"/g) ?? []).length === 6 &&
        html.includes('aria-pressed="true" aria-controls="montra-palco" data-montra-exemplo="sofia"') &&
        (html.match(/data-montra-imagem="/g) ?? []).length === 12 &&
        html.includes('/recursos/principal/exemplos/sofia-computador.webp') &&
        html.includes('<a class="montra__abrir" href="/exemplos/sofia" data-montra-ligacao>Abrir o site <span data-montra-quem>da Sofia</span>') &&
        html.includes('[data-montra]') && html.includes('[data-percurso]') && !html.includes('data-carrossel'),
    );
    verificar('o rodapé e o cabeçalho levam ao preço na lista', html.includes('<a href="#lista">Preço</a>'));
    // O Experimenta, só para psicólogos como a página: as duas primeiras propostas são famílias da psicologia
    const familiasDe = (cartoes) => [...cartoes.matchAll(/data-identidade="([^"]+)"/g)].map(([, json]) => JSON.parse(json.replace(/&quot;/g, '"').replace(/&amp;/g, '&')).familia);
    const daJoana = familiasDe(await (await obter('/api/experimenta?nome=Joana%20Silva')).text());
    verificar('no Experimenta, as duas primeiras propostas são da psicologia, e a terceira para todos (na página e com outro nome)', [familiasDe(html), daJoana].every((tres) => tres.slice(0, 3).map((familia) => ['lado', 'tarde', 'indice', 'sala'].includes(familia)).join() === 'true,true,false'), JSON.stringify(daJoana));
    verificar('sem psicólogos suficientes na lista, a inscrição não mostra a contagem', !html.includes('inscricao__contagem'));
    verificar('o cabeçalho leva às secções desta página', html.includes('<a href="#experimenta">Experimenta</a>') && html.includes('<a href="#desenhos">Os desenhos</a>') && !html.includes('<a href="#rede">'));

    // ---------- Antes de abrir: dá para experimentar o /comecar, mas não para fazer pedidos ----------
    let r = await obter('/comecar?de=instagram');
    verificar('o /comecar abre para experimentar, e diz que ainda não abrimos', r.status === 200 && (await r.text()).includes('Ainda não abrimos'));
    verificar('o obrigado do /comecar leva à lista', (await obter('/comecar/obrigado')).headers.get('location') === '/#lista');
    r = await obter('/api/pedidos', { method: 'POST', body: new FormData() });
    verificar('os pedidos de site são recusados', r.status === 409 && (await r.json()).erro.includes('Ainda não abrimos'));
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Inês Exemplo' } }) });
    verificar('a pré-visualização funciona, porque não guarda nada', r.status === 200 && (await r.text()).includes('Inês Exemplo'));
    verificar('o diretório leva à página principal', (await obter('/psicologos')).headers.get('location') === '/' && (await obter('/psicologos/braga')).headers.get('location') === '/');
    verificar('e sai do sitemap', !(await texto('/sitemap.xml')).includes('/psicologos'));
    html = await texto('/quanto-cobrar');
    verificar('a calculadora continua aberta, e inscreve na lista ali mesmo', html.includes('Já sabes quanto cobrar') && html.includes('action="/api/lancamento"') && !html.includes('href="/comecar"'));

    // ---------- Inscrever pelo formulário, que funciona sem JavaScript ----------
    const inscrever = (campos, ip) =>
      obter('/api/lancamento', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-forwarded-for': ip }, body: new URLSearchParams(campos).toString() });
    r = await inscrever({ email: 'Ana@Exemplo.test', profissao: 'psicologia', consentimento: 'sim', origem: 'instagram' }, '198.51.100.1');
    verificar('o formulário leva à página de obrigado', r.status === 303 && r.headers.get('location') === '/lancamento/obrigado');
    verificar('que pede para confirmar', (await texto('/lancamento/obrigado')).includes('Falta só confirmar'));
    verificar('e chega o email de confirmação', (await chegaram(1)) && correio.recebidos[0].para.includes('ana@exemplo.test'));
    base = abrirBaseDeDados(app);
    verificar('a inscrição fica por confirmar, com a profissão e a origem', inscritos().length === 1 && inscritos()[0].profissao === 'psicologia' && inscritos()[0].origem === 'instagram' && !inscritos()[0].confirmado_em);
    html = await texto(relativo(ligacao(correio.recebidos[0], '/lancamento/confirmar')));
    verificar('o link do email confirma a inscrição', html.includes('Estás na lista') && Boolean(inscritos()[0].confirmado_em));
    verificar('um link inventado não confirma nada', (await texto('/lancamento/confirmar?t=inventado')).includes('Este link já não é válido'));

    // ---------- A pergunta opcional, depois de confirmar ----------
    const confirmar = relativo(ligacao(correio.recebidos[0], '/lancamento/confirmar'));
    const token = new URL(confirmar, BASE).searchParams.get('t');
    verificar('a página de confirmação faz a pergunta opcional', html.includes('action="/api/lancamento/resposta"') && html.includes('O que te tira mais tempo no consultório?'));
    const responder = (campos) =>
      obter('/api/lancamento/resposta', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(campos).toString() });
    const respostas = () => base.bd.prepare('SELECT * FROM respostas_lista').all();
    r = await responder([['t', token], ['dificuldade', 'faltas'], ['dificuldade', 'inventada'], ['dificuldade', 'marcacoes'], ['dificuldade', 'faturas'], ['dificuldade', 'contas'], ['outra', '  Lembrar   os pacientes ']]);
    verificar('a resposta volta à página de confirmação', r.status === 303 && r.headers.get('location') === `/lancamento/confirmar?t=${token}#pergunta`);
    verificar('e guarda só as opções que existem, até 3, e o texto', respostas().length === 1 && respostas()[0].dificuldades === 'faltas,marcacoes,faturas' && respostas()[0].outra === 'Lembrar os pacientes');
    verificar(
      'à parte, sem o email nem o dia (na inscrição, só fica marcado que respondeu)',
      Object.keys(respostas()[0]).join() === 'id,dificuldades,outra,mes' && /^\d{4}-\d{2}$/.test(respostas()[0].mes) && inscritos()[0].respondeu === 1,
    );
    await responder([['t', token], ['dificuldade', 'pacientes']]);
    verificar('só a primeira resposta conta', respostas().length === 1);
    html = await texto(confirmar);
    verificar('e a página agradece, em vez de perguntar outra vez', html.includes('Obrigado pela resposta') && !html.includes('action="/api/lancamento/resposta"'));
    await responder([['t', 'inventado'], ['dificuldade', 'faltas']]);
    verificar('um link inventado não responde', respostas().length === 1);
    verificar('e o aviso de privacidade explica a pergunta', (await texto('/privacidade')).includes('pergunta opcional'));

    // ---------- Validações ----------
    r = await inscrever({ email: 'sem-caixa@exemplo.test', profissao: 'psicologia' }, '198.51.100.2');
    verificar('sem a caixa marcada, não inscreve', r.headers.get('location') === '/lancamento/obrigado?erro=1' && inscritos().length === 1);
    r = await inscrever({ email: 'robo@exemplo.test', profissao: 'psicologia', consentimento: 'sim', empresa: 'Spam Lda' }, '198.51.100.3');
    verificar('o campo escondido trava os robôs, sem eles saberem', r.headers.get('location') === '/lancamento/obrigado' && inscritos().length === 1);
    r = await obter('/api/lancamento', { method: 'POST', ...json({ email: 'isto não é email', profissao: 'psicologia', consentimento: true }) });
    verificar('em JSON, um email inválido é recusado', r.status === 400);
    r = await obter('/api/lancamento', { method: 'POST', ...json({ email: 'x@exemplo.test', profissao: 'astrologia', consentimento: true }) });
    verificar('e uma profissão que não existe também', r.status === 400);

    // ---------- Pelo fim do /comecar (JSON), e outras profissões ----------
    r = await obter('/api/lancamento', { method: 'POST', ...json({ email: 'bruno@exemplo.test', profissao: 'psicologia', origem: 'grupo-fb', consentimento: true }) });
    verificar('o /comecar inscreve em JSON', r.status === 200 && (await r.json()).ok === true);
    await obter('/api/lancamento', { method: 'POST', ...json({ email: 'carla@exemplo.test', profissao: 'outra', origem: 'instagram', consentimento: true }) });
    await obter('/api/lancamento', { method: 'POST', ...json({ email: 'duarte@exemplo.test', profissao: 'outra', consentimento: true }) });
    await chegaram(4);
    for (const email of ['bruno@exemplo.test', 'carla@exemplo.test']) {
      await obter(relativo(ligacao(correio.recebidos.find((mensagem) => mensagem.para.includes(email)), '/lancamento/confirmar')));
    }
    r = await obter('/api/lancamento', { method: 'POST', ...json({ email: 'ANA@exemplo.test', profissao: 'psicologia', consentimento: true }) });
    await esperar(800);
    verificar('inscrever outra vez tem a mesma resposta, sem duplicar nem reenviar a quem já confirmou', r.status === 200 && inscritos().length === 4 && correio.recebidos.length === 4);
    const porConfirmar = new URL(ligacao(correio.recebidos.find((mensagem) => mensagem.para.includes('duarte@exemplo.test')), '/lancamento/confirmar')).searchParams.get('t');
    await responder([['t', porConfirmar], ['dificuldade', 'faltas']]);
    verificar('quem ainda não confirmou não responde à pergunta', respostas().length === 1);

    // ---------- O painel ----------
    const admin = await entrarNoPainel();
    html = await texto('/painel/lancamento', admin);
    verificar('o painel conta os confirmados e os por confirmar', html.includes('3 pessoas confirmadas, 1 por confirmar'));
    verificar('por profissão', html.includes('Psicologia: 2') && html.includes('Outra: 1'));
    verificar('e lembra que ainda está em pré-lançamento', html.includes('ainda estão em pré-lançamento'));
    verificar(
      'mostra as respostas à pergunta, contadas e sem os emails',
      html.includes('O que lhes tira mais tempo') && html.includes('Faltas e cancelamentos em cima da hora') && html.includes('Lembrar os pacientes'),
    );
    // O React separa os textos com <!-- -->: fora, para comparar
    const inicio = (await texto('/painel/', admin)).replace(/<!-- -->/g, '');
    verificar('o menu do painel liga à lista de lançamento', inicio.includes('href="/painel/lancamento"'));
    verificar(
      'antes de abrir, o Início conta os psicólogos confirmados (sem a de "Outra") contra os 110, com a etapa seguinte e o gráfico',
      /class="numero__valor">2 <span class="numero__de">de 110<\/span>/.test(inicio) && inicio.includes('Próxima etapa') && inicio.includes('A caminho dos 110 psicólogos confirmados'),
    );
    r = await obter('/painel/lancamento/lista.csv', { headers: { cookie: admin } });
    const csv = await r.text();
    verificar('a lista descarrega-se em CSV, com a coluna da clínica', r.status === 200 && r.headers.get('content-type').includes('text/csv') && csv.includes('"ana@exemplo.test","Psicologia","","instagram"'));
    verificar('só com sessão', (await obter('/painel/lancamento/lista.csv')).status === 401);
    verificar('as origens contam os inscritos confirmados', (await texto('/painel/origens', admin)).includes('<th scope="row">Instagram</th><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>2</td>'));

    // ---------- Ainda em pré-lançamento: o teste sai, o envio espera ----------
    r = await obter('/api/lancamento/envio', { method: 'POST', ...json(MENSAGEM, admin) });
    verificar('em pré-lançamento, o envio à lista espera', r.status === 409);
    r = await obter('/api/lancamento/teste', { method: 'POST', ...json(MENSAGEM, admin) });
    verificar('mas o teste vai para o teu email', r.status === 200 && (await chegaram(5)) && correio.recebidos[4].para.includes('ola@consultorioaberto.pt'));
    verificar('com "[Teste]" no assunto e o rodapé da lista', correio.recebidos[4].cabecalhos.includes('[Teste] Abrimos!') && correio.recebidos[4].texto.includes('Para saíres da lista'));

    // ---------- O piloto: um convite deixa fazer o pedido antes de abrir (lib/publico/piloto.js) ----------
    const criarConvite = (nota, cookie = admin) => obter('/api/piloto', { method: 'POST', ...json({ nota }, cookie) });
    const apagarConvite = (codigo) => obter(`/api/piloto/${codigo}`, { method: 'DELETE', headers: { cookie: admin } });
    verificar('os convites do piloto só se criam com sessão', (await criarConvite('Rita', '')).status === 401);
    verificar('e dizem para quem são', (await criarConvite('   ')).status === 400);
    r = await criarConvite('Rita Piloto (rita@exemplo.test)');
    const convite = (await r.json()).convite;
    verificar('cada convite tem um código de 10 letras e números', r.status === 200 && /^[a-z0-9]{10}$/.test(convite?.codigo ?? ''));
    html = await texto('/painel/lancamento', admin);
    verificar('o painel mostra o convite, ainda sem pedido, com a ligação', html.includes('Rita Piloto (rita@exemplo.test)') && html.includes('Ainda sem pedido') && html.includes(`piloto=${convite.codigo}`));
    html = await texto(`/comecar?piloto=${convite.codigo}&de=piloto`);
    verificar(
      'com o convite, o /comecar é o do piloto: a preço de fundador, pago depois de aprovar, e sem a lista',
      html.includes('Convite para o piloto') && html.includes('a preço de fundador (99 € de entrada e 79 € por ano), e só pagas depois de o aprovares') && !html.includes('Ainda não abrimos'),
    );
    const pedirComConvite = (nome, codigo) => fazerPedido({ nome, email: `${nome.split(' ')[0].toLowerCase()}.piloto@exemplo.test` }, { campos: { piloto: codigo } });
    verificar('um código inventado não abre os pedidos', (await pedirComConvite('Rita Piloto', 'inventado0')).status === 409 && !base.cliente('Rita Piloto'));
    const pedidoPiloto = await pedirComConvite('Rita Piloto', convite.codigo);
    const rita = base.cliente('Rita Piloto');
    verificar('com o convite, o pedido entra antes de abrir, marcado como piloto', pedidoPiloto.status === 200 && rita?.dados.piloto === 'sim', JSON.stringify(pedidoPiloto));
    verificar('o convite só serve uma vez', (await pedirComConvite('Outra Pessoa', convite.codigo)).status === 409 && !base.cliente('Outra Pessoa'));
    r = await obter('/comecar/obrigado?piloto=1');
    verificar('o obrigado do piloto não manda para a lista, e diz o preço de fundador', r.status === 200 && (await r.text()).includes('Só pagas depois de o aprovares, a preço de fundador: 99 € de entrada'));
    html = await texto(`/comecar?piloto=${convite.codigo}`);
    verificar('um convite usado volta a ser só para experimentar', html.includes('Este convite para o piloto já não é válido') && !html.includes('Convite para o piloto.'));
    html = await texto('/painel/lancamento', admin);
    verificar('o painel liga o convite ao pedido', html.includes('Pedido feito') && html.includes(`href="/painel/${rita.id}"`));
    verificar('e um convite usado já não se apaga', (await apagarConvite(convite.codigo)).status === 404);
    const paraApagar = (await (await criarConvite('Para apagar')).json()).convite;
    verificar('um convite por usar apaga-se', (await apagarConvite(paraApagar.codigo)).status === 200 && (await texto(`/comecar?piloto=${paraApagar.codigo}`)).includes('já não é válido'));
    await publicar(admin, rita.id);
    // As boas-vindas da Rita (api/clientes/[id]/publicar): o 6.º email
    verificar('publicado, sai o email de boas-vindas', (await chegaram(6)) && correio.recebidos[5].texto.includes('O teu site está no ar'));
    html = await texto(`/painel/${rita.id}`, admin);
    // Desde 9/11/2026, o piloto é pago (lib/publico/piloto.js): sem pagamentos, fica "a cobrar", como os outros
    verificar('publicado sem pagamentos, o site do piloto fica "a cobrar", como os outros', html.includes('Sem pagamentos registados') && !html.includes('Piloto: grátis'));
    verificar('e aparece no filtro', (await texto('/painel/clientes?ver=a_cobrar', admin)).includes('Rita Piloto'));
    html = await texto('/painel/clientes', admin);
    verificar(
      'e a lista de clientes marca-o como do piloto e fundador',
      html.includes('cartao-cliente__fundador">Piloto</span>') && html.includes('cartao-cliente__fundador">Fundador</span>') && !html.includes('Grátis, no piloto'),
    );
    // Sai, para não mexer nas contas do lançamento, mais abaixo
    base.bd.prepare('DELETE FROM clientes WHERE id = ?').run(rita.id);
    verificar('sem o pedido, o convite fica como usado', (await texto('/painel/lancamento', admin)).includes('Usado (o pedido já foi apagado)'));
    base.fechar();
    base = null;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- O dia do lançamento ----------
  app = await arrancarApp({ pasta: app.pasta, env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'nao', EMAIL_MAXIMO_POR_DIA: '2' } });
  try {
    base = abrirBaseDeDados(app);
    let html = await texto('/');
    verificar('depois do lançamento, a página principal deixa a lista', !html.includes('id="lista"') && html.includes('esta semana'));
    verificar('e volta a página completa, com o «Como funciona», a rede e a comparação', html.includes('id="como-funciona"') && html.includes('id="rede"') && html.includes('id="comparar"') && !html.includes('class="inscricao"'));
    verificar(
      'e os botões voltam ao /comecar (o diretório, ainda sem ninguém, fica fora do rodapé)',
      html.includes('href="/comecar">Experimentar grátis</a>') && !html.includes('Encontrar um psicólogo'),
    );
    verificar('o /comecar abre', (await obter('/comecar')).status === 200);
    verificar('o preço passa ao normal, e as clínicas pedem pelo /comecar', html.includes('<strong>199&nbsp;€</strong>') && html.includes('<strong>499&nbsp;€</strong>') && html.includes('href="/comecar?para=clinica"'));

    // Quem confirmou a inscrição fica com o preço de lançamento, mesmo com o email escrito de outra maneira
    await fazerPedido({ nome: 'Bruno Da Lista', email: 'Bruno+site@Exemplo.test' });
    await fazerPedido({ nome: 'Zé Sem Lista', email: 'ze@exemplo.test' });
    verificar('o pedido de quem estava na lista fica com o preço de lançamento', base.cliente('Bruno Da Lista').dados.precoLancamento === 'sim');
    verificar('e o de quem não estava, não', !base.cliente('Zé Sem Lista').dados.precoLancamento);
    const admin = await entrarNoPainel();
    verificar('depois de abrir, já não se criam convites do piloto', (await texto('/painel/lancamento', admin)).includes('os convites do piloto deixaram de funcionar'));
    let r = await obter('/api/lancamento/envio', { method: 'POST', ...json(MENSAGEM, admin) });
    let resultado = await r.json();
    verificar('o envio respeita o limite diário do serviço de email', r.status === 200 && resultado.enviados === 2 && resultado.faltam === 1, JSON.stringify(resultado));
    await chegaram(8);
    const doLancamento = correio.recebidos.slice(6);
    verificar('só para os confirmados, pela ordem de inscrição', doLancamento.length === 2 && doLancamento[0].para.includes('ana@exemplo.test') && doLancamento[1].para.includes('bruno@exemplo.test'));
    verificar(
      'com a ligação para sair e o botão de sair dos programas de email',
      doLancamento.every((mensagem) => mensagem.texto.includes('/lancamento/sair?t=') && /List-Unsubscribe:\s*<http/i.test(mensagem.cabecalhos) && mensagem.cabecalhos.includes('List-Unsubscribe-Post: List-Unsubscribe=One-Click')),
    );
    r = await obter('/api/lancamento/envio', { method: 'POST', ...json(MENSAGEM, admin) });
    resultado = await r.json();
    verificar('carregar outra vez não passa o limite', resultado.enviados === 0 && resultado.faltam === 1);

    // ---------- Sair da lista ----------
    const sair = ligacao(doLancamento[0], '/lancamento/sair');
    html = await texto(relativo(sair));
    verificar('a ligação para sair mostra um botão, e ainda não tira ninguém', html.includes('action="/api/lancamento/sair"') && inscritos().length === 4);
    const token = new URL(sair).searchParams.get('t');
    r = await obter('/api/lancamento/sair', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: `t=${token}` });
    verificar('o botão tira da lista', r.status === 303 && r.headers.get('location') === '/lancamento/sair?feito=1' && !inscritos().some((inscrito) => inscrito.token === token));
    verificar('e diz que saiu', (await texto('/lancamento/sair?feito=1')).includes('Saíste da lista'));
    const umClique = doLancamento[1].cabecalhos.match(/List-Unsubscribe:\s*<([^>]+)>/i)?.[1];
    r = await obter(relativo(umClique), { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click' });
    verificar('o botão dos programas de email também', r.status === 200 && inscritos().length === 2);
    base.fechar();
    base = null;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- As tarefas continuam o envio e limpam a lista ----------
  base = abrirBaseDeDados(app);
  const inserir = base.bd.prepare('INSERT INTO lista_lancamento (email, profissao, origem, token, criado_em, confirmado_em, avisado_em) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const haDias = (dias) => new Date(Date.now() - dias * 86_400_000).toISOString();
  inserir.run('antigo-por-confirmar@exemplo.test', 'psicologia', 'direto', 'token-antigo-1', haDias(8), null, null);
  inserir.run('avisado-ha-muito@exemplo.test', 'psicologia', 'direto', 'token-antigo-2', haDias(120), haDias(119), haDias(91));
  base.fechar();
  base = null;
  app = await arrancarApp({ pasta: app.pasta, env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'nao', EMAIL_MAXIMO_POR_DIA: '2', URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
  try {
    base = abrirBaseDeDados(app);
    verificar('as tarefas enviam a quem faltava', (await chegaram(9)) && correio.recebidos[8].para.includes('carla@exemplo.test'));
    await esperarPor(() => !base.bd.prepare('SELECT 1 FROM envio_lancamento').get(), 5000);
    verificar('e dão o envio por acabado', !base.bd.prepare('SELECT 1 FROM envio_lancamento').get());
    const emails = inscritos().map((inscrito) => inscrito.email);
    verificar('as inscrições por confirmar há mais de 7 dias saem', !emails.includes('antigo-por-confirmar@exemplo.test'));
    verificar('as avisadas há mais de 90 dias também', !emails.includes('avisado-ha-muito@exemplo.test'));
    verificar('as recentes ficam', emails.includes('duarte@exemplo.test') && emails.includes('carla@exemplo.test'));
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- O fim do preço de lançamento e os lembretes a quem ainda não pediu o site ----------
  base = abrirBaseDeDados(app);
  const juntar = base.bd.prepare(
    'INSERT INTO lista_lancamento (email, profissao, origem, token, criado_em, confirmado_em, avisado_em, email_base) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  );
  juntar.run('eva@exemplo.test', 'psicologia', 'direto', 'token-eva', haDias(45), haDias(45), haDias(40), 'eva@exemplo.test');
  juntar.run('filipe@exemplo.test', 'psicologia', 'direto', 'token-filipe', haDias(45), haDias(45), haDias(40), 'filipe@exemplo.test');
  base.fechar();
  base = null;
  // Abrimos há 40 dias: o preço de lançamento (30 dias) já acabou
  app = await arrancarApp({ pasta: app.pasta, env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'nao', CONSULTORIO_DATA_DO_LANCAMENTO: haDias(40).slice(0, 10) } });
  try {
    base = abrirBaseDeDados(app);
    await fazerPedido({ nome: 'Filipe Da Lista', email: 'Filipe+site@Exemplo.test' });
    verificar('passados os 30 dias, quem estava na lista já não tem o preço de lançamento', !base.cliente('Filipe Da Lista').dados.precoLancamento);
    const admin = await entrarNoPainel();
    const html = await texto('/painel/lancamento', admin);
    verificar(
      'o painel diz até quando foi o preço de lançamento, e tem os dois lembretes',
      html.includes('O preço de lançamento é para quem pedir o site até') && html.includes('>Lembrete</h2>') && html.includes('Os últimos dias do preço de lançamento'),
    );
    verificar('os textos sugeridos dizem até quando é o preço', html.includes('se pedires o site até') && html.includes('O preço de lançamento acaba a'));
    const inicio = (await texto('/painel/', admin)).replace(/<!-- -->/g, '');
    verificar(
      'depois de abrir, o Início compara o faturado com o que o plano contava',
      /Faturado em 2027<\/p><p class="numero__valor">0\s€ <span class="numero__de">de 15\s000\s€<\/span>/u.test(inicio) && inicio.includes('atrás do plano') && inicio.includes('Faturação de 2027'),
    );

    // Um lembrete não interrompe outro envio a meio
    base.bd.prepare("INSERT INTO envio_lancamento (id, assunto, texto, comecado_em, etapa) VALUES (1, 'Abrimos!', 'Olá', ?, 0)").run(new Date().toISOString());
    let r = await obter('/api/lancamento/envio', { method: 'POST', ...json({ ...MENSAGEM, etapa: 1 }, admin) });
    verificar('um lembrete espera que o envio a meio acabe', r.status === 409);
    base.bd.prepare('DELETE FROM envio_lancamento').run();

    const antes = correio.recebidos.length;
    const LEMBRETE = { assunto: 'Ainda vais a tempo', texto: 'Olá!\n\nAinda vais a tempo.', etapa: 1 };
    r = await obter('/api/lancamento/envio', { method: 'POST', ...json(LEMBRETE, admin) });
    const resultado = await r.json();
    verificar('o lembrete sai logo, a quem recebeu o email do lançamento e ainda não pediu o site', r.status === 200 && resultado.enviados === 2 && resultado.faltam === 0, JSON.stringify(resultado));
    await chegaram(antes + 2);
    const lembrados = correio.recebidos.slice(antes);
    const para = lembrados.map((mensagem) => mensagem.para).join(' ');
    verificar('à Carla e à Eva, e não ao Filipe, que já pediu o site (nem ao Duarte, que não confirmou)', para.includes('carla@') && para.includes('eva@') && !para.includes('filipe@') && !para.includes('duarte@'));
    verificar('com a ligação para sair da lista', lembrados.every((mensagem) => mensagem.texto.includes('/lancamento/sair?t=')));
    verificar('fica registado em cada inscrição', base.bd.prepare('SELECT COUNT(*) AS n FROM lista_lancamento WHERE lembretes = 1').get().n === 2);
    r = await obter('/api/lancamento/envio', { method: 'POST', ...json(LEMBRETE, admin) });
    verificar('e vai uma vez a cada pessoa', r.status === 400);
    r = await obter('/api/lancamento/envio', { method: 'POST', ...json({ ...LEMBRETE, etapa: 7 }, admin) });
    verificar('um lembrete que não existe é recusado', r.status === 400);
  } finally {
    base?.fechar();
    await app.parar();
    await correio.fechar();
  }
});
