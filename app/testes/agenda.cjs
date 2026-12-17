// A agenda sem dados de pacientes (lib/agenda/agenda.js, componentes/app/HorarioMeu.js, pesquisa/14-agenda-e-marcacoes.md): a forma
// de marcar (pelo contacto, com horas livres no site, ou numa agenda online), o horário da semana que dá as horas
// sozinho, as ocupadas, os dias fechados, o aviso (férias) e «Sem vagas» a tirá-las do site, e numa clínica um horário
// por pessoa, com o nome em cada hora. A hora tocada no site fica pedida (sai do site até o profissional responder) e
// ele recebe «Ficou marcado?», com um lembrete ao fim de 24 horas sem resposta; a página «A sua consulta» (marcado.html) vai em cada site. No browser: numa clínica, «Com quem?» por
// cima das horas, e tocar numa hora abre o pedido em 3 toques só com as perguntas que faltam.
const fs = require('node:fs');
const path = require('node:path');
const { APP, BASE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, esperarPor, executar, fazerPedido, json, obter, publicar, servicoDeNotificacoes, texto, verificar } = require('./ajudas.cjs');

const { abrirNavegador } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

const diaDaSemana = (dia) => new Date(`${dia}T12:00:00Z`).getUTCDay();
// As estatísticas não contam browsers sem janela (o ROBO de api/estatisticas): o browser dos testes passa por um Android
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';

executar(async () => {
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp({ env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '3600' } });
  let base;
  let nav;
  try {
    await fazerPedido({ nome: 'Ana Agenda', cidade: 'Braga', onde: 'ambos', morada: 'Rua do Souto, 20, Braga' });
    const equipa = [
      { nome: 'Marta Lopes', titulo: 'Psicóloga clínica', cedula: '22222' },
      { nome: 'Rui Costa', titulo: 'Psicólogo', cedula: '33333' },
    ];
    await fazerPedido({ tipo: 'clinica', nome: 'Clínica do Largo', titulo: 'Clínica de psicologia', cedula: '', equipa, entidade: 'Largo, Lda.', cidade: 'Porto', onde: 'consultorio', morada: 'Largo de São Domingos, 12, Porto' });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Agenda');
    const clinica = base.cliente('Clínica do Largo');
    await publicar(admin, ana.id);
    await publicar(admin, clinica.id);
    const sessao = await entrarComoCliente(admin, ana.id);
    const site = (cliente) => fs.readFileSync(path.join(app.publicar, cliente.slug, 'index.html'), 'utf8');
    const privacidade = (cliente) => fs.readFileSync(path.join(app.publicar, cliente.slug, 'privacidade.html'), 'utf8');
    const meu = async (mudanca, cookie = sessao) => {
      const r = await obter('/api/meu', { method: 'PATCH', ...json(mudanca, cookie) });
      return { status: r.status, corpo: await r.json() };
    };

    // ---------- Por omissão, pelo contacto ----------
    let html = await texto('/meu', sessao);
    verificar('a app pergunta como se marca consulta, com «Pelo contacto» escolhido', html.includes('Como te marcam consulta<strong>Pelo contacto</strong>'));

    // ---------- Numa agenda online ----------
    let r = await meu({ formaDeMarcar: 'link' });
    verificar('a agenda online precisa do link', r.status === 400 && r.corpo.erro.includes('link'));
    r = await meu({ marcacaoOnline: 'doctoralia', formaDeMarcar: 'link' });
    verificar('um link sem https:// é recusado', r.status === 400);
    r = await meu({ marcacaoOnline: 'https://www.doctoralia.pt/maria', formaDeMarcar: 'link' });
    verificar('com o link, o botão passa a «Marcar online»', r.status === 200 && r.corpo.formaDeMarcar === 'link' && site(ana).includes('Marcar online') && site(ana).includes('https://www.doctoralia.pt/maria'));

    // ---------- Com horas livres no site ----------
    // Um dia daqui a 2 a 8 dias (nunca hoje, para as horas não terem passado), das 14h às 17h, com consultas de 50 minutos
    const dia = diaLisboa(2);
    const ds = String(diaDaSemana(dia));
    const agenda = (prof = {}) => ({
      semanas: 2,
      profissionais: { eu: { duracao: 50, intervalo: 10, horario: { [ds]: [{ de: '14:00', ate: '17:00', onde: 'consultorio' }] }, fechados: [], ocupadas: [], pedidas: {}, ...prof } },
    });
    r = await meu({ formaDeMarcar: 'horas', agenda: agenda() });
    let s = site(ana);
    verificar('o horário da semana dá as horas sozinho: 14h, 15h e 16h (a das 17h já não cabe)', r.status === 200 && ['14:00', '15:00', '16:00'].every((h) => s.includes(`data-quando="${dia}T${h}"`)) && !s.includes(`data-quando="${dia}T17:00"`));
    verificar('e o botão deixa de levar à agenda online', !s.includes('Marcar online'));
    verificar(
      'o aviso de privacidade do site explica as horas pedidas (só com horas no site)',
      privacidade(ana).includes('Quando toca numa hora livre') && privacidade(ana).includes('o seu nome e o seu contacto não são enviados') && privacidade(ana).includes('e as horas pedidas, descritas'),
    );
    verificar('cada hora leva ao WhatsApp, com a hora escrita, e diz de quem é', /data-quando="[^"]+T14:00" data-quem="eu" data-resumo="[^"]*"><a [^>]*href="https:\/\/wa\.me\/[^"]*14%3A00/.test(s));
    const proximaSemana = diaLisboa(9);
    verificar('e repete na semana seguinte (o site mostra 2 semanas)', s.includes(`data-quando="${proximaSemana}T14:00"`));

    for (const [nome, prof] of [
      ['um período mais curto do que a consulta', { horario: { [ds]: [{ de: '14:00', ate: '14:30', onde: 'consultorio' }] } }],
      ['períodos sobrepostos', { horario: { [ds]: [{ de: '14:00', ate: '17:00', onde: 'consultorio' }, { de: '16:00', ate: '18:00', onde: 'online' }] } }],
      ['um sítio inventado', { horario: { [ds]: [{ de: '14:00', ate: '17:00', onde: 'praia' }] } }],
      ['uma duração fora da lista', { duracao: 37 }],
    ]) {
      r = await meu({ agenda: agenda(prof) });
      verificar(`recusa ${nome}`, r.status === 400, r.corpo.erro);
    }

    r = await meu({ agenda: agenda({ ocupadas: [`${dia}T15:00`] }) });
    s = site(ana);
    verificar('uma hora ocupada sai do site, e as outras ficam', r.status === 200 && !s.includes(`data-quando="${dia}T15:00"`) && s.includes(`data-quando="${dia}T14:00"`));
    r = await meu({ agenda: agenda({ fechados: [dia] }) });
    verificar('um dia fechado sai inteiro', !site(ana).includes(`data-quando="${dia}T`) && site(ana).includes(`data-quando="${proximaSemana}T14:00"`));
    r = await meu({ agenda: agenda({ ocupadas: ['2020-01-01T10:00'], fechados: ['2020-01-01'] }) });
    verificar('as ocupadas e os dias que já passaram não se guardam', r.corpo.agenda.profissionais.eu.ocupadas.length === 0 && r.corpo.agenda.profissionais.eu.fechados.length === 0);

    await meu({ aviso: { texto: 'De férias.', de: dia, ate: dia } });
    verificar('os dias do aviso no site (férias) ficam sem horas', !site(ana).includes(`data-quando="${dia}T`) && site(ana).includes(`data-quando="${proximaSemana}T14:00"`));
    await meu({ aviso: null });
    await meu({ vagas: 'nao' });
    verificar('com «Sem vagas», o site não mostra horas', !site(ana).includes('data-quando='));
    await meu({ vagas: 'sim' });
    html = await texto('/meu', sessao);
    verificar('a app mostra o horário e as próximas horas, com «Fechar este dia»', html.includes('O horário da semana') && html.includes('As próximas horas') && html.includes('Fechar este dia') && html.includes('Cabem <strong>3 consultas</strong> por semana'));
    verificar('o diretório mostra o próximo horário livre', (await texto('/psicologos')).includes('Próximo horário livre'));

    // ---------- A hora pedida no site ----------
    await meu({ agenda: agenda() });
    verificar('o profissional ativa as notificações', (await obter('/api/meu/notificacoes', { method: 'POST', ...json(push.subscricao('/ana'), sessao) })).status === 200);
    // Cada toque vem de outro sítio (outro paciente): o mesmo sítio só conta um toque por minuto
    const tocar = (quando, ip, quem = 'eu') =>
      obter('/api/estatisticas', { method: 'POST', headers: { 'x-forwarded-for': ip, 'user-agent': 'Mozilla/5.0' }, body: JSON.stringify({ site: ana.slug, tipo: 'horario', quando, quem }) });
    const pedidas = () => base.cliente('Ana Agenda').dados.agenda.profissionais.eu.pedidas;
    await tocar(`${dia}T14:00`, '10.0.0.1');
    verificar('tocar numa hora no site deixa-a pedida', Boolean(pedidas()[`${dia}T14:00`]));
    verificar('e ela sai do site, para mais ninguém a pedir', !site(ana).includes(`data-quando="${dia}T14:00"`) && site(ana).includes(`data-quando="${dia}T15:00"`));
    const aviso = push.recebidas('/ana').at(-1);
    verificar('o profissional recebe «Ficou marcado?», com «Sim, tirar do site»', Boolean(aviso?.texto.includes('Ficou marcado?') && aviso.acoes?.[0]?.acao === 'sim' && aviso.acoes[0].url.includes('resposta=sim') && aviso.acoes[1]?.acao === 'nao' && aviso.acoes[1].url.includes('resposta=nao')));
    await tocar(`${dia}T14:00`, '10.0.0.2');
    await tocar(`${dia}T13:00`, '10.0.0.3');
    await tocar(`${dia}T15:00`, '10.0.0.4', 'outra');
    verificar('uma hora já pedida, fora do horário ou de quem não existe não conta', Object.keys(pedidas()).length === 1 && push.recebidas('/ana').length === 1);
    html = await texto('/meu', sessao);
    verificar(
      'a app mostra a hora pedida, com «Sim, tirar do site» e «Não, volta ao site», e diz que fica fora do site até responder',
      html.includes('Pediram uma hora no site') && html.includes('Sim, tirar do site') && html.includes('Não, volta ao site') && html.includes('Enquanto não responderes, a hora fica fora do site.'),
    );
    r = await meu({ agenda: agenda({ ocupadas: [`${dia}T14:00`] }) });
    verificar('com «Sim», fica ocupada e deixa de estar pedida', r.status === 200 && r.corpo.agenda.profissionais.eu.ocupadas.includes(`${dia}T14:00`) && !r.corpo.agenda.profissionais.eu.pedidas[`${dia}T14:00`]);
    // Desde 10/11/2026, uma pedida sem resposta não volta sozinha: podia já estar marcada por telefone
    const pedidaAntiga = { [`${dia}T16:00`]: new Date(Date.now() - 25 * 3_600_000).toISOString() };
    r = await meu({ agenda: agenda({ pedidas: pedidaAntiga }) });
    verificar('uma pedida sem resposta fica fora do site, mesmo com mais de 24 horas', r.status === 200 && !site(ana).includes(`data-quando="${dia}T16:00"`));
    r = await meu({ agenda: agenda() });
    verificar('com «Não», deixa de estar pedida e volta ao site', r.status === 200 && site(ana).includes(`data-quando="${dia}T16:00"`));
    const marcado = fs.readFileSync(path.join(app.publicar, ana.slug, 'marcado.html'), 'utf8');
    verificar('o site tem a página «A sua consulta», fora das pesquisas, com o calendário', marcado.includes('A sua consulta') && marcado.includes('noindex') && marcado.includes('BEGIN:VCALENDAR') && marcado.includes('Rua do Souto'));

    // ---------- Pelo contacto outra vez ----------
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.horariosLivres', json(?)) WHERE id = ?").run(JSON.stringify([{ dia, hora: '10:00', onde: 'online' }]), ana.id);
    r = await meu({ formaDeMarcar: 'contacto' });
    verificar('pelo contacto, o site não mostra horas (nem os horários soltos antigos)', r.status === 200 && !site(ana).includes('data-quando=') && site(ana).includes('Marcar consulta'));

    // ---------- Numa clínica: um horário por pessoa ----------
    const ids = base.cliente('Clínica do Largo').dados.equipa.map((membro) => membro.id);
    const sessaoClinica = await entrarComoCliente(admin, clinica.id);
    html = await texto('/meu', sessaoClinica);
    verificar('na clínica, a app pergunta como se marca, no plural', html.includes('Como se marca consulta'));
    const porPessoa = (de) => ({ duracao: 45, intervalo: 15, horario: { [ds]: [{ de, ate: `${String(Number(de.slice(0, 2)) + 1).padStart(2, '0')}:00`, onde: 'consultorio' }] } });
    r = await meu({ formaDeMarcar: 'horas', agenda: { semanas: 1, profissionais: { [ids[0]]: porPessoa('10:00'), [ids[1]]: porPessoa('11:00'), m0naoexiste: porPessoa('12:00') } } }, sessaoClinica);
    s = site(clinica);
    verificar('cada pessoa tem o seu horário, e quem não é da equipa sai', r.status === 200 && Object.keys(r.corpo.agenda.profissionais).length === 2 && s.includes(`data-quando="${dia}T10:00"`) && s.includes(`data-quando="${dia}T11:00"`) && !s.includes(`data-quando="${dia}T12:00"`));
    verificar('cada hora diz com quem é, também na mensagem', s.includes('Marta Lopes · Na clínica') && s.includes('Rui Costa · Na clínica') && !/no consultório/i.test(s) && /com%20Marta%20Lopes/.test(s));

    // ---------- «Com quem?»: até 8 horas de cada pessoa ----------
    // A Marta com o dia inteiro (10 horas por dia, em 2 semanas), o Rui com uma hora por semana, ao fim da tarde
    r = await meu(
      { agenda: { semanas: 2, profissionais: { [ids[0]]: { duracao: 45, intervalo: 15, horario: { [ds]: [{ de: '08:00', ate: '18:00', onde: 'consultorio' }] } }, [ids[1]]: { duracao: 45, intervalo: 15, horario: { [ds]: [{ de: '18:00', ate: '19:00', onde: 'consultorio' }] } } } } },
      sessaoClinica,
    );
    s = site(clinica);
    const horasDe = (id) => (s.match(new RegExp(`data-quem="${id}"`, 'g')) ?? []).length;
    verificar('numa clínica, o site leva até 8 horas de cada pessoa', r.status === 200 && horasDe(ids[0]) === 8 && horasDe(ids[1]) === 2);
    verificar('e as que passam das 8 primeiras de todas ficam escondidas, sem scripts', (s.match(/<li data-quando="[^"]+" data-quem="[^"]+" data-resumo="[^"]+" hidden>/g) ?? []).length === 2);
    verificar('com «Com quem?», «O mais cedo possível» e as duas pessoas', s.includes('data-com-quem hidden') && s.includes('>O mais cedo possível</button>') && s.includes(`data-quem-escolha="${ids[1]}">Rui Costa</button>`));

    // ---------- No browser: escolher a pessoa e pedir uma hora ----------
    nav = await abrirNavegador({ porta: 9454 });
    await nav.pedir('Network.enable');
    await nav.pedir('Network.setUserAgentOverride', { userAgent: ANDROID });
    // O WhatsApp não abre a sério: fica-se a saber para onde ia (Page.getNavigationHistory)
    await nav.pedir('Network.setBlockedURLs', { urls: ['*wa.me*'] });
    await nav.abrir(`${BASE}/${clinica.slug}/`, { largura: 390, altura: 844, movel: true });
    const vistas = () => nav.avaliar(`[...document.querySelectorAll('[data-quando]')].filter((hora) => !hora.hidden).map((hora) => hora.dataset.quem)`);
    let visiveis = await vistas();
    verificar('no browser, «Com quem?» aparece, e vêem-se as 8 primeiras de todos', (await nav.avaliar(`!document.querySelector('[data-com-quem]').hidden`)) && visiveis.length === 8 && visiveis.every((quem) => quem === ids[0]));
    await nav.avaliar(`document.querySelector('[data-quem-escolha="${ids[1]}"]').click()`);
    visiveis = await vistas();
    verificar('ao escolher o Rui, só as horas dele', visiveis.length === 2 && visiveis.every((quem) => quem === ids[1]) && (await nav.avaliar(`document.querySelector('[data-quem-escolha="${ids[1]}"]').getAttribute('aria-pressed')`)) === 'true');
    // Na equipa, «Ver horas livres» de cada pessoa: desce aos horários, já com as horas dela
    await nav.avaliar(`document.querySelector('a[data-ver-horas="${ids[0]}"]').click()`);
    visiveis = await vistas();
    verificar('na equipa, «Ver horas livres» da Marta mostra as dela, nos horários', visiveis.length === 8 && visiveis.every((quem) => quem === ids[0]) && (await nav.avaliar(`location.hash + document.querySelector('[data-quem-escolha="${ids[0]}"]').getAttribute('aria-pressed')`)) === '#horariostrue');
    await nav.avaliar(`document.querySelector('a[data-ver-horas="${ids[1]}"]').click()`);
    visiveis = await vistas();
    verificar('e as do Rui, as dele', visiveis.length === 2 && visiveis.every((quem) => quem === ids[1]));
    await nav.avaliar(`[...document.querySelectorAll('[data-quando]')].find((hora) => !hora.hidden).querySelector('a').click()`);
    const caixa = await nav.avaliar(`(() => { const p = document.getElementById('pedido'); return { aberta: p.open, titulo: p.querySelector('#t-pedido').textContent, intro: p.querySelector('.pedido__intro').textContent, perguntas: [...p.querySelectorAll('.pedido__pergunta')].filter((f) => !f.hidden).map((f) => f.querySelector('input').name) }; })()`);
    verificar(
      'tocar numa hora abre o pedido em 3 toques, com a hora e só as perguntas que faltam',
      caixa.aberta && caixa.titulo === 'Pedir esta hora' && caixa.intro.includes(', às 18:00, com Rui Costa, na clínica.') && caixa.perguntas.join() === 'primeira',
      JSON.stringify(caixa),
    );
    verificar('a hora ainda não fica pedida só por abrir as perguntas', !Object.keys(base.cliente('Clínica do Largo').dados.agenda.profissionais[ids[1]].pedidas ?? {}).length);
    await nav.avaliar(`(() => { document.querySelector('#pedido input[name="primeira"]').click(); document.querySelector('#pedido form').requestSubmit(); })()`);
    let destino = '';
    for (let i = 0; i < 30 && !destino.startsWith('https://wa.me/'); i++) {
      await new Promise((resolver) => setTimeout(resolver, 200));
      const { entries, currentIndex } = await nav.pedir('Page.getNavigationHistory');
      destino = entries[currentIndex]?.url ?? '';
    }
    const mensagem = decodeURIComponent(new URL(destino || 'https://x/?text=').searchParams.get('text') ?? '');
    verificar('o WhatsApp abre com a hora, com quem e as respostas', mensagem.includes('às 18:00, com Rui Costa (na clínica). Gostava de o marcar. Seria uma primeira consulta.'), destino);
    let pedida = false;
    for (let i = 0; i < 20 && !pedida; i++) {
      await new Promise((resolver) => setTimeout(resolver, 200));
      pedida = Object.keys(base.cliente('Clínica do Largo').dados.agenda.profissionais[ids[1]].pedidas ?? {}).length === 1;
    }
    verificar('e a hora fica pedida (sai do site)', pedida);

    // Para o lembrete (abaixo): a Ana outra vez com as horas no site, e uma hora pedida há 25 horas, sem resposta
    r = await meu({ formaDeMarcar: 'horas', agenda: agenda({ pedidas: pedidaAntiga }) });
    verificar('(a Ana com uma hora pedida há 25 horas)', r.status === 200);
  } finally {
    base?.fechar();
    await nav?.fechar();
    await app.parar();
  }

  // ---------- O lembrete: as tarefas de hora a hora lembram uma vez a hora pedida sem resposta há 24 horas ----------
  const comTarefas = await arrancarApp({ pasta: app.pasta, env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
  try {
    const lembrete = () => push.recebidas('/ana').find((notificacao) => notificacao.titulo === 'Uma hora por responder');
    await esperarPor(() => Boolean(lembrete()), 15000);
    const aviso = lembrete();
    verificar(
      'sem resposta em 24 horas, a app lembra, com «Sim» e «Não», e diz que a hora continua fora do site',
      Boolean(aviso?.texto.includes('Ficou marcado? Enquanto não responderes, a hora fica fora do site.') && aviso.acoes?.[0]?.acao === 'sim' && aviso.acoes?.[1]?.url.includes('resposta=nao')),
      JSON.stringify(aviso),
    );
  } finally {
    await comTarefas.parar();
    await push.fechar();
  }
});
