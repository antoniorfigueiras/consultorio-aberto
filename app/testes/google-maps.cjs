// Google Maps: o painel acompanha em que passo está o perfil de cada cliente, a app mostra ao cliente os passos que só ele
// pode dar, e as visitas que chegam do Maps (?de=maps) contam à parte nas estatísticas
const fs = require('node:fs');
const path = require('node:path');
const {
  abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, esperarPor, executar, fazerPedido, json, obter, publicar, servicoDeNotificacoes,
  subscreverAdmin, texto, verificar,
} = require('./ajudas.cjs');

const MORADA = 'Rua do Sol, 12, 4700-123 Braga';
// O email que os clientes juntam como gestor do perfil (o da tua conta Google, em config.json)
const { emailGoogle: EMAIL_GOOGLE } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'modelos', 'principal', 'config.json'), 'utf8'));

executar(async () => {
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp();
  try {
    await fazerPedido({ nome: 'Ana Braga', onde: 'ambos', cidade: 'Braga', morada: MORADA, areas: ['Ansiedade', 'Luto'] });
    await fazerPedido({ nome: 'Bruno Online', onde: 'online', cidade: '' });
    await fazerPedido({ nome: 'Carla Cidade', onde: 'consultorio', cidade: 'Porto', morada: '' });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [ana, bruno, carla] = ['Ana Braga', 'Bruno Online', 'Carla Cidade'].map((nome) => base.cliente(nome));
    for (const cliente of [ana, bruno, carla]) await publicar(admin, cliente.id);
    subscreverAdmin(base, push.subscricao('/admin'));
    const sessao = await entrarComoCliente(admin, ana.id);
    await obter('/api/meu/notificacoes', { method: 'POST', ...json(push.subscricao('/ana'), sessao) });
    const passo = (corpo, cookie = admin, id = ana.id) => obter(`/api/clientes/${id}/google`, { method: 'PUT', ...json(corpo, cookie) });

    // ---------- Painel: os dados para o perfil ----------
    let html = await texto(`/painel/${ana.id}`, admin);
    verificar('o painel tem a secção do Google Maps', html.includes('id="t-google"') && html.includes('Por fazer'));
    verificar('com o nome, a categoria e a morada', ['Ana Braga', 'Psicólogo', MORADA].every((parte) => html.includes(parte)));
    verificar('o site leva ?de=maps, para as estatísticas', html.includes(`/${ana.slug}/?de=maps`));
    verificar(
      'a descrição junta a apresentação e a cédula, sem repetir as áreas nem as consultas',
      html.includes('Trabalho sobretudo com ansiedade e luto. Consultas presenciais em Braga e online. Psicóloga clínica, com a cédula profissional n.º 11111 da Ordem dos Psicólogos Portugueses.</span>'),
    );
    verificar('e diz o email a juntar como gestor', html.includes(EMAIL_GOOGLE));
    verificar('sem morada completa, avisa que falta o código postal', (await texto(`/painel/${carla.id}`, admin)).includes('Falta o código postal'));
    verificar('quem só dá consultas online não tem a secção (a Google não aceita)', !(await texto(`/painel/${bruno.id}`, admin)).includes('id="t-google"'));
    verificar('nem pode mudar o passo', (await passo({ estado: 'cliente' }, admin, bruno.id)).status === 400);

    // ---------- Mudar o passo ----------
    verificar('mudar o passo sem sessão é recusado', (await passo({ estado: 'cliente' }, '')).status === 401);
    verificar('um passo que não existe é recusado', (await passo({ estado: 'talvez' })).status === 400);
    verificar('uma ligação que não é https é recusada', (await passo({ estado: 'feito', ligacao: 'javascript:alert(1)' })).status === 400);
    verificar('o exemplo não tem Google Maps', (await passo({ estado: 'cliente' }, admin, base.bd.prepare("SELECT id FROM clientes WHERE estado = 'exemplo'").get().id)).status === 404);
    html = await texto('/meu/', sessao);
    verificar('enquanto está por fazer, a app do cliente não fala do Google Maps', !html.includes('id="google-maps"'));

    let r = await passo({ estado: 'cliente', ligacao: '' });
    verificar('passa para «À espera do cliente»', r.status === 200 && (await r.json()).google.estado === 'cliente');
    verificar(
      'o telemóvel do cliente é avisado',
      (await esperarPor(() => push.recebidas('/ana').length > 0)) && push.recebidas('/ana')[0].titulo === 'Google Maps: falta um passo teu',
    );
    html = await texto('/meu/', sessao);
    verificar('a app mostra os três passos ao cliente', html.includes('id="google-maps"') && html.includes('https://business.google.com/') && html.includes('Já fiz os três passos'));
    verificar('com os dados do primeiro passo e o email a juntar', html.includes(MORADA) && html.includes('Psicólogo') && html.includes(EMAIL_GOOGLE));
    verificar('sem a descrição (essa completamos nós)', !html.includes('com a cédula profissional n.º 11111'));
    verificar('e lembra que não se filmam papéis de pacientes', html.includes('Não filmes papéis nem nada de pacientes.'));
    html = await texto('/painel/clientes?ver=google', admin);
    verificar('o filtro «Sem Google Maps» mostra quem tem consultório', html.includes('Sem Google Maps (2)') && html.includes('Ana Braga') && !html.includes('>Bruno Online<'));

    // ---------- O cliente diz que já fez ----------
    verificar('«Já fiz» sem sessão é recusado', (await obter('/api/meu/google', { method: 'POST' })).status === 401);
    r = await obter('/api/meu/google', { method: 'POST', headers: { cookie: sessao } });
    verificar('«Já fiz» passa para «Temos acesso: falta completar»', r.status === 200 && (await r.json()).google.estado === 'a_completar');
    verificar(
      'e avisa-te no telemóvel',
      (await esperarPor(() => push.recebidas('/admin').length > 0)) && push.recebidas('/admin')[0].titulo === 'Ana Braga: Google Maps',
    );
    await obter('/api/meu/google', { method: 'POST', headers: { cookie: sessao } });
    verificar('carregar outra vez não repete o aviso', push.recebidas('/admin').length === 1);
    verificar('a app agradece e diz que estamos a completar', (await texto('/meu/', sessao)).includes('Estamos a completar o teu perfil'));

    // ---------- Pronto ----------
    r = await passo({ estado: 'feito', ligacao: 'https://maps.app.goo.gl/exemplo123' });
    verificar('passa para «No Google Maps», com a ligação', r.status === 200 && (await r.json()).google.ligacao === 'https://maps.app.goo.gl/exemplo123');
    verificar('o cliente é avisado de que já lá está', await esperarPor(() => push.recebidas('/ana').some((n) => n.titulo === 'Já estás no Google Maps')));
    html = await texto('/meu/', sessao);
    verificar('a app mostra a ligação para o perfil', html.includes('href="https://maps.app.goo.gl/exemplo123"') && html.includes('Ver no Google Maps'));
    verificar('o filtro deixa de o mostrar', (await texto('/painel/clientes?ver=google', admin)).includes('Sem Google Maps (1)'));

    // ---------- Estatísticas: as visitas que vêm do Maps ----------
    const indice = fs.readFileSync(path.join(app.publicar, ana.slug, 'index.html'), 'utf8');
    verificar('o site publicado reconhece ?de=maps e tira-o do endereço', indice.includes("['maps', 'diretorio', 'rede', 'principal'].includes(marcada)") && indice.includes('history.replaceState'));
    const visita = (ip, de) =>
      obter('/api/estatisticas', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8', 'x-forwarded-for': ip }, body: JSON.stringify({ site: ana.slug, tipo: 'visita', de }) });
    await visita('203.0.113.1', 'maps');
    await visita('203.0.113.2', 'maps');
    await visita('203.0.113.3', 'www.google.com/');
    const origens = Object.fromEntries(base.bd.prepare("SELECT tipo, total FROM estatisticas WHERE tipo LIKE 'de:%'").all().map((linha) => [linha.tipo, Number(linha.total)]));
    verificar('as visitas do Maps contam à parte das do Google', origens['de:maps'] === 2 && origens['de:google'] === 1, JSON.stringify(origens));
    verificar('e aparecem no painel, na página do cliente, como «Google Maps»', /<span class="partes__nome">Google Maps<\/span><span class="partes__valor">2<\/span>/.test(await texto(`/painel/${ana.id}`, admin)));
    base.fechar();
  } finally {
    await app.parar();
    await push.fechar();
  }
});
