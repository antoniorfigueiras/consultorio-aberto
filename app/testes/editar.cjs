// O profissional muda o site na app (/meu/site, uma parte de cada vez: lib/pedido/partesDoSite.js): campos permitidos e protegidos, as consultas e os preços (lib/pedido/servicos.js),
// o caminho até à consulta e as perguntas próprias (lib/pedido/perguntas.js), republicação, fotografia e o aviso que recebes
const fs = require('node:fs');
const path = require('node:path');
const {
  abrirBaseDeDados, arrancarApp, entrarComoCliente, texto, entrarNoPainel, esperar, esperarPor, executar, fazerPedido, fotografia, json, obter, publicar,
  servicoDeNotificacoes, subscreverAdmin, verificar,
} = require('./ajudas.cjs');

const RESPOSTAS = { titulo: 'Psicóloga clínica', cedula: '24680', onde: 'ambos', cidade: 'Porto', areas: ['Ansiedade', 'Luto'], email: 'marta@example.com' };

executar(async () => {
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp();
  try {
    // Dois pedidos: a Marta (vai ser publicada) e a Rita (fica por rever)
    const foto = await fotografia();
    for (const nome of ['Marta Edita', 'Rita Por Rever']) await fazerPedido({ ...RESPOSTAS, nome }, { foto });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const marta = base.cliente('Marta Edita');
    const rita = base.cliente('Rita Por Rever');
    await publicar(admin, marta.id);
    subscreverAdmin(base, push.subscricao('/admin'));
    const avisos = () => push.recebidas('/admin');

    const sessaoMarta = await entrarComoCliente(admin, marta.id);
    const sessaoRita = await entrarComoCliente(admin, rita.id);
    const comoMarta = (corpo) => ({ method: 'PUT', ...json(corpo, sessaoMarta) });

    // Páginas
    let r = await obter('/meu/site');
    verificar('/meu/site sem sessão volta à entrada', r.status === 307 && r.headers.get('location')?.endsWith('/meu/'), `${r.status} ${r.headers.get('location')}`);
    r = await obter('/meu/site', { headers: { cookie: sessaoMarta } });
    const html = await r.text();
    const PARTES = ['aspeto', 'fotografias', 'contactos', 'onde', 'consultas', 'textos', 'perguntas'];
    verificar('/meu/site mostra as partes do site, cada uma com a sua página', r.status === 200 && PARTES.every((parte) => html.includes(`href="/meu/site/${parte}"`)) && html.includes('Consultas e preços') && !html.includes('href="/meu/site/equipa"'));
    verificar('com o resumo do que o site mostra', html.includes('marta@example.com') && html.includes('Presenciais no Porto e online'));
    verificar('/meu/site liga ao manifesto da app', html.includes('href="/meu/manifest.webmanifest"'));
    const partes = {};
    for (const parte of PARTES) partes[parte] = await texto(`/meu/site/${parte}`, sessaoMarta);
    verificar('cada parte só com os seus campos: os serviços nas consultas, o «sobre» nos textos', partes.consultas.includes('name="servicos"') && !partes.consultas.includes('name="sobre"') && partes.textos.includes('name="sobre"') && !partes.textos.includes('name="servicos"'));
    verificar('as fotografias mudam logo, sem «Guardar»; as outras partes têm-no', !partes.fotografias.includes('>Guardar<') && partes.contactos.includes('>Guardar<'));
    verificar('nenhuma parte mostra o nome, o título nem a cédula', PARTES.every((parte) => !/name="(nome|titulo|cedula)"/.test(partes[parte])));
    verificar('a agenda online muda-se em «Como te marcam consulta», e não aqui', PARTES.every((parte) => !partes[parte].includes('name="marcacaoOnline"')));
    verificar('uma parte que não existe volta ao índice', (await obter('/meu/site/inventada', { headers: { cookie: sessaoMarta } })).headers.get('location')?.endsWith('/meu/site'));
    verificar('e a equipa só numa clínica', (await obter('/meu/site/equipa', { headers: { cookie: sessaoMarta } })).headers.get('location')?.endsWith('/meu/site'));
    r = await obter('/meu/', { headers: { cookie: sessaoMarta } });
    verificar('/meu/ tem o botão "Editar o meu site"', (await r.text()).includes('Editar o meu site'));

    // Mudar o preço (a consulta principal e um serviço novo) e o horário, e tentar mudar o nome e a cédula pelo pedido
    const atual = base.cliente('Marta Edita').dados;
    const servicos = (precoPrincipal, mais = []) =>
      JSON.stringify([{ nome: 'Consulta', duracao: atual.duracao, preco: precoPrincipal, modo: 'No consultório e online' }, ...mais]);
    const primeira = { nome: 'Primeira consulta', duracao: '60 minutos', preco: '60 €', nota: 'Para conhecer o pedido' };
    const corpo = {
      telefone: atual.telefone, whatsapp: '', email: atual.email, consultasOnde: atual.consultasOnde, online: atual.online, cidade: atual.cidade,
      morada: atual.morada, mapa: '', horario: 'Segunda a sexta, das 9h às 19h', servicos: servicos('60 €', [primeira]), desmarcacao: '',
      frase: atual.frase, apresentacao: atual.apresentacao, paraQuem: atual.paraQuem.join('\n'), areas: atual.areas.join('\n'),
      comoTrabalho: '', primeiraConsulta: '', sobre: atual.sobre.join('\n\n'), notaContacto: '',
      nome: 'Nome Trocado', cedula: '99999', titulo: 'Outro título',
    };
    const antes = avisos().length;
    r = await obter('/api/meu/site', comoMarta(corpo));
    let resposta = await r.json();
    verificar('guardar alterações do cliente', r.status === 200 && resposta.ok, JSON.stringify(resposta).slice(0, 120));
    const depois = base.cliente('Marta Edita').dados;
    verificar(
      'os serviços e o horário mudaram, e o preço da consulta principal fica também em preco (o do diretório)',
      depois.servicos?.length === 2 && depois.preco === '60 €' && depois.duracao === atual.duracao && depois.horario[0] === 'Segunda a sexta, das 9h às 19h',
    );
    verificar('nome, título e cédula ficaram como estavam', depois.nome === 'Marta Edita' && depois.cedula === '24680' && depois.titulo === 'Psicóloga clínica');
    verificar('vagas, rede e fotografia não se perderam', depois.vagas === atual.vagas && depois.rede === atual.rede && depois.fotografia === atual.fotografia);
    const site = () => fs.readFileSync(path.join(app.publicar, marta.slug, 'index.html'), 'utf8');
    verificar('o site publicado já mostra os serviços e o horário novos', site().includes('60 €') && site().includes('Primeira consulta') && site().includes('Para conhecer o pedido') && site().includes('das 9h às 19h') && !site().includes('Nome Trocado'));

    await esperarPor(() => avisos().length > antes);
    const aviso = avisos().at(-1);
    // Os campos vêm pela ordem do formulário
    verificar(
      'notificação diz quem mudou e o quê',
      aviso?.titulo === 'Marta Edita mudou o site' && aviso?.texto === 'Mudou: Horário, as consultas e os preços.' && aviso?.url === `/painel/${marta.id}`,
      JSON.stringify(aviso),
    );

    // Guardar sem mudar nada não volta a avisar
    const n = avisos().length;
    r = await obter('/api/meu/site', comoMarta(corpo));
    await esperar(1500);
    verificar('guardar sem mudanças: sem notificação', r.status === 200 && avisos().length === n);

    // Erros de validação
    r = await obter('/api/meu/site', comoMarta({ ...corpo, email: 'nao-e-email', servicos: servicos('') }));
    resposta = await r.json();
    verificar('email inválido e consulta principal sem preço são recusados', r.status === 400 && resposta.erros?.email && resposta.erros?.servicos, JSON.stringify(resposta.erros));
    r = await obter('/api/meu/site', comoMarta({ ...corpo, servicos: servicos('55 €', [{ nome: 'Consulta para curar a ansiedade', preco: '50 €' }]) }));
    resposta = await r.json();
    verificar('um serviço com uma palavra que o código não deixa usar é recusado', r.status === 400 && resposta.erros?.servicos?.includes('«curar»'), JSON.stringify(resposta.erros));
    r = await obter('/api/meu/site', comoMarta({ ...corpo, servicos: servicos('55 €', Array.from({ length: 6 }, (_, i) => ({ nome: `Serviço ${i + 2}` }))) }));
    verificar('no máximo 6 serviços', r.status === 400 && (await r.json()).erros?.servicos?.includes('6'));
    verificar('sem sessão é recusado', (await obter('/api/meu/site', { method: 'PUT', ...json(corpo) })).status === 401);
    r = await obter('/api/meu/site', { method: 'PUT', headers: { 'content-type': 'application/json', cookie: sessaoMarta }, body: '[1,2]' });
    verificar('pedido que não é um objeto é recusado', r.status === 400);

    // Trocar a fotografia
    const formulario = new FormData();
    formulario.append('fotografia', new Blob([await fotografia({ largura: 800, altura: 1000, cor: '#4A6B8A' })], { type: 'image/jpeg' }), 'nova.jpg');
    r = await obter('/api/meu/fotografia', { method: 'POST', headers: { cookie: sessaoMarta }, body: formulario });
    resposta = await r.json();
    verificar('trocar a fotografia', r.status === 200 && resposta.ok && resposta.fotografia !== atual.fotografia, resposta.fotografia);
    verificar('o site publicado usa a fotografia nova', fs.existsSync(path.join(app.publicar, marta.slug, resposta.fotografia)) && site().includes(resposta.fotografia));
    await esperarPor(() => avisos().length > n);
    verificar('notificação da fotografia', avisos().at(-1)?.texto === 'Trocou a fotografia.');

    // A formação (ao lado do "Sobre", uma por linha) e o verificador nos textos livres
    r = await obter('/api/meu/site', comoMarta({ ...corpo, formacao: 'Mestrado em Psicologia Clínica\nMembro efetivo da Ordem dos Psicólogos Portugueses' }));
    verificar(
      'a formação guarda-se, uma por linha, e aparece no site',
      r.status === 200 && base.cliente('Marta Edita').dados.formacao?.length === 2 && site().includes('Membro efetivo da Ordem dos Psicólogos Portugueses'),
    );
    r = await obter('/api/meu/site', comoMarta({ ...corpo, sobre: 'Sou a melhor psicóloga do Porto.' }));
    resposta = await r.json();
    verificar('um texto que se compara aos colegas é recusado, com a palavra e o porquê', r.status === 400 && resposta.erros?.sobre?.startsWith('«a melhor» não pode ir no site'), JSON.stringify(resposta.erros));
    r = await obter('/api/meu/site', comoMarta({ ...corpo, formacao: 'Especialista em Psicologia Clínica e da Saúde' }));
    verificar('«especialista» passa por agora (a pergunta do título da Ordem ainda não existe)', r.status === 200);

    // O caminho até à consulta, "quando não sou a pessoa certa" e as perguntas próprias (lib/pedido/perguntas.js)
    const seccao = (id) => site().match(new RegExp(`<section[^>]* id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';
    const caminho = {
      comoChegar: 'Fica no 2.º andar, com elevador.\n\nHá estacionamento na rua de trás.',
      comoOnline: 'As consultas online são por videochamada; o link chega por email na véspera.',
      naoAcompanho: 'Crianças com menos de 12 anos: indico colegas que as acompanham',
      perguntas: JSON.stringify([
        { pergunta: 'Atendes ao sábado?', resposta: 'Sim, de manhã, uma vez por mês.' },
        { pergunta: 'Há fatura? Posso pedir reembolso ao seguro?', resposta: 'Sim, passo sempre fatura com o teu NIF.' },
        { pergunta: '', resposta: '' },
      ]),
    };
    r = await obter('/api/meu/site', comoMarta({ ...corpo, ...caminho }));
    resposta = await r.json();
    const comCaminho = base.cliente('Marta Edita').dados;
    verificar(
      'o caminho, o "quando não" e as perguntas guardam-se (a pergunta vazia sai)',
      r.status === 200 && comCaminho.comoChegar?.length === 2 && comCaminho.naoAcompanho?.length === 1 && comCaminho.perguntas?.length === 2 && resposta.perguntas?.length === 2,
      JSON.stringify(resposta).slice(0, 200),
    );
    verificar('como chegar aparece na secção do consultório, mesmo sem fotografias do espaço', seccao('caminho').includes('Há estacionamento na rua de trás.'));
    verificar(
      'o texto das consultas online fica no lugar dos 3 passos e da frase de sempre',
      seccao('online').includes('o link chega por email na véspera') && !seccao('online').includes('Escolha um sítio calmo') && !seccao('online').includes('no computador ou no telemóvel'),
    );
    verificar('a secção "quando não sou a pessoa certa" aparece', seccao('quando-nao').includes('indico colegas que as acompanham'));
    const faq = seccao('perguntas');
    verificar(
      'as perguntas próprias vêm antes das da profissão, e a da profissão que foi reescrita não se repete',
      faq.indexOf('Atendes ao sábado?') > -1 && faq.indexOf('Atendes ao sábado?') < faq.indexOf('Preciso de encaminhamento do médico?') && faq.split('Há fatura?').length === 2 && faq.includes('passo sempre fatura'),
    );
    verificar('as perguntas contam no aviso', await esperarPor(() => avisos().at(-1)?.texto?.includes('as perguntas frequentes')), avisos().at(-1)?.texto);
    r = await obter('/api/meu/site', comoMarta({ ...corpo, perguntas: JSON.stringify([{ pergunta: 'Funciona?', resposta: 'Sim, a terapia vai curar a ansiedade.' }]) }));
    resposta = await r.json();
    verificar('uma resposta com uma palavra que o código não deixa usar é recusada', r.status === 400 && resposta.erros?.perguntas?.includes('«curar»'), JSON.stringify(resposta.erros));
    r = await obter('/api/meu/site', comoMarta({ ...corpo, perguntas: JSON.stringify([{ pergunta: 'Atendes ao sábado?', resposta: '' }]) }));
    verificar('uma pergunta sem resposta é recusada', r.status === 400 && (await r.json()).erros?.perguntas?.includes('Falta a resposta'));
    r = await obter('/api/meu/site', comoMarta({ ...corpo, comoChegar: 'Um.\n\nDois.\n\nTrês.\n\nQuatro.' }));
    verificar('como chegar tem no máximo 3 parágrafos', r.status === 400 && (await r.json()).erros?.comoChegar === 'No máximo 3 parágrafos.');
    r = await obter('/api/meu/site', comoMarta(corpo));
    verificar('guardar sem as perguntas no pedido não as apaga', r.status === 200 && base.cliente('Marta Edita').dados.perguntas?.length === 2);

    // Um site novo começa só com as perguntas de quem vai marcar; as outras esperam no editor
    verificar('as outras perguntas da profissão começam tiradas', !seccao('perguntas').includes('Como sei se preciso de um psicólogo?') && seccao('perguntas').includes('Preciso de encaminhamento do médico?'));

    // ---------- As perguntas da profissão: tirar e mudar de ordem; os textos de sempre: tirar do site ----------
    const chave = (texto) => `profissao:${texto.normalize('NFD').replace(/[^a-zA-Z0-9 ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()}`;
    const [primeiraPropria] = base.cliente('Marta Edita').dados.perguntas;
    const SEI = 'Como sei se preciso de um psicólogo?';
    const QUANTAS = 'Quantas consultas vou precisar?';
    let partePerguntas = await (await obter('/meu/site/perguntas', { headers: { cookie: sessaoMarta } })).text();
    verificar('o editor mostra as perguntas de sempre da profissão, para tirar ou mudar de lugar', partePerguntas.includes('De sempre, da profissão') && partePerguntas.includes(SEI) && partePerguntas.includes('name="ordemDasPerguntas"'));
    r = await obter('/api/meu/site', comoMarta({ ordemDasPerguntas: JSON.stringify([chave(QUANTAS), primeiraPropria.id]), perguntasOcultas: JSON.stringify([chave(SEI), chave('E se precisar de desmarcar?')]) }));
    let faqNova = seccao('perguntas');
    verificar(
      'tirar uma pergunta da profissão e a de desmarcar, e pôr outra em primeiro',
      r.status === 200 && !faqNova.includes(SEI) && !faqNova.includes('E se precisar de desmarcar?') && faqNova.indexOf(QUANTAS) > -1 && faqNova.indexOf(QUANTAS) < faqNova.indexOf(primeiraPropria.pergunta),
      faqNova.slice(0, 300),
    );
    verificar('a ordem e as tiradas ficam guardadas', JSON.stringify(base.cliente('Marta Edita').dados.perguntasOcultas) === JSON.stringify([chave(SEI), chave('E se precisar de desmarcar?')]));
    partePerguntas = await (await obter('/meu/site/perguntas', { headers: { cookie: sessaoMarta } })).text();
    verificar('no editor, as tiradas ficam em «Tiradas do site», para voltar a pôr', partePerguntas.includes('Tiradas do site') && partePerguntas.includes('Voltar a pôr'));
    r = await obter('/api/meu/site', comoMarta({ ordemDasPerguntas: '[]', perguntasOcultas: '[]' }));
    faqNova = seccao('perguntas');
    verificar('voltar a pôr tudo como era', r.status === 200 && faqNova.includes(SEI) && faqNova.indexOf(primeiraPropria.pergunta) < faqNova.indexOf(QUANTAS));
    verificar('uma ordem que não se lê é recusada', (await obter('/api/meu/site', comoMarta({ ordemDasPerguntas: 'isto não é uma lista' }))).status === 400);
    // A primeira consulta: o texto de sempre em cinzento e nas perguntas frequentes; contada pela pessoa, ganha uma secção
    const parteConsultas = await (await obter('/meu/site/consultas', { headers: { cookie: sessaoMarta } })).text();
    verificar('o texto de sempre da primeira consulta aparece em cinzento, com «Mostrar no site»', parteConsultas.includes('placeholder="Na primeira consulta conversamos') && parteConsultas.includes('Mostrar no site'));
    const PRIMEIRA = 'Como é a primeira consulta?';
    verificar('o texto de sempre da primeira consulta vai nas perguntas frequentes, e não numa secção', seccao('perguntas').includes(PRIMEIRA) && !site().includes('id="primeira-consulta"'));
    r = await obter('/api/meu/site', comoMarta({ textosOcultos: { primeiraConsulta: true } }));
    verificar('tirar a primeira consulta do site', r.status === 200 && !site().includes(PRIMEIRA) && JSON.stringify(base.cliente('Marta Edita').dados.textosOcultos) === '["primeiraConsulta"]');
    await obter('/api/meu/site', comoMarta({ textosOcultos: { primeiraConsulta: false } }));
    verificar('a primeira consulta volta', seccao('perguntas').includes(PRIMEIRA));
    await obter('/api/meu/site', comoMarta({ primeiraConsulta: 'Na primeira consulta, ouço a sua história sem pressa.' }));
    verificar('contada pela pessoa, ganha a secção e sai das perguntas', seccao('primeira-consulta').includes('ouço a sua história sem pressa') && !site().includes(PRIMEIRA));
    await obter('/api/meu/site', comoMarta({ primeiraConsulta: '' }));

    // A nota dos contactos só aparece escrita: ninguém promete um prazo de resposta em nome do psicólogo
    verificar('sem nota escrita, o site não promete um prazo de resposta', !/próprio dia útil/.test(site()));
    await obter('/api/meu/site', comoMarta({ notaContacto: 'Respondo até ao dia seguinte.' }));
    verificar('e com nota, mostra-a', seccao('contactos').includes('Respondo até ao dia seguinte.'));
    await obter('/api/meu/site', comoMarta({ notaContacto: '' }));

    // Desde quando dá consultas
    r = await obter('/api/meu/site', comoMarta({ desde: '2018' }));
    verificar('o ano em que começou aparece com a formação', r.status === 200 && seccao('sobre').includes('Consultas desde 2018') && seccao('sobre').includes('Experiência'));
    verificar('um ano que ainda não chegou é recusado', (await obter('/api/meu/site', comoMarta({ desde: '2999' }))).status === 400);

    // A Rita (por rever) vê a própria fotografia na app; sem sessão, ou com a sessão de outra pessoa, não
    const fotoRita = base.cliente('Rita Por Rever').dados.fotografia;
    verificar('cliente por rever vê a própria fotografia', (await obter(`/api/fotografias/${fotoRita}`, { headers: { cookie: sessaoRita } })).status === 200);
    verificar('sem sessão, a fotografia de quem está por rever não abre', (await obter(`/api/fotografias/${fotoRita}`)).status === 404);
    verificar('outro cliente não vê essa fotografia', (await obter(`/api/fotografias/${fotoRita}`, { headers: { cookie: sessaoMarta } })).status === 404);

    // Guardar uma parte (só os contactos) não mexe nas outras
    const antesDaParte = base.cliente('Marta Edita').dados;
    r = await obter('/api/meu/site', comoMarta({ telefone: antesDaParte.telefone, whatsapp: antesDaParte.whatsapp ?? '', email: 'marta.nova@example.com', notaContacto: antesDaParte.notaContacto ?? '', pedidoGuiado: 'sim' }));
    const depoisDaParte = base.cliente('Marta Edita').dados;
    verificar('guardar só os contactos muda o email e deixa o resto como estava', r.status === 200 && depoisDaParte.email === 'marta.nova@example.com' && JSON.stringify(depoisDaParte.sobre) === JSON.stringify(antesDaParte.sobre) && JSON.stringify(depoisDaParte.servicos) === JSON.stringify(antesDaParte.servicos) && JSON.stringify(depoisDaParte.perguntas) === JSON.stringify(antesDaParte.perguntas));

    // A Rita muda o site: fica guardado mas não é publicado
    r = await obter('/api/meu/site', { method: 'PUT', ...json({ ...corpo, servicos: servicos('45 €') }, sessaoRita) });
    verificar('cliente por rever guarda sem publicar', r.status === 200 && !fs.existsSync(path.join(app.publicar, rita.slug)));

    // No painel, os mesmos editores das consultas e das perguntas, com o que a Marta guardou
    const painel = await (await obter(`/painel/${marta.id}`, { headers: { cookie: admin } })).text();
    verificar('o painel tem as consultas e os preços, com os serviços da Marta', painel.includes('Consultas e preços') && painel.includes('Primeira consulta'));
    verificar('o painel tem as perguntas próprias e como chegar', painel.includes('As perguntas frequentes') && painel.includes('Atendes ao sábado?') && painel.includes('estacionamento na rua de trás'));

    // As vagas continuam a funcionar
    r = await obter('/api/meu', { method: 'PATCH', ...json({ vagas: 'nao' }, sessaoMarta) });
    verificar('mudar as vagas volta a publicar', r.status === 200 && site().includes('Sem vagas de momento'));
    base.fechar();
  } finally {
    await app.parar();
    await push.fechar();
  }
});
