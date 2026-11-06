// A agenda sem dados de pacientes (lib/agenda/agenda.js, componentes/app/AgendaMeu.js, pesquisa/14-agenda-e-marcacoes.md): a forma
// de marcar (pelo contacto, com horas livres no site, ou numa agenda online), o horário da semana que dá as horas
// sozinho, as ocupadas, os dias fechados, o aviso (férias) e «Sem vagas» a tirá-las do site, e numa clínica um horário
// por pessoa, com o nome em cada hora. A hora tocada no site fica pedida (sai do site 24 horas) e o profissional recebe
// «Ficou marcado?»; a página «A sua consulta» (marcado.html) vai em cada site.
const fs = require('node:fs');
const path = require('node:path');
const { BASE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, executar, fazerPedido, json, obter, publicar, servicoDeNotificacoes, texto, verificar } = require('./ajudas.cjs');

const diaDaSemana = (dia) => new Date(`${dia}T12:00:00Z`).getUTCDay();

executar(async () => {
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp({ env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '3600' } });
  let base;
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
    verificar('a app pergunta como se marca consulta, com «Pelo contacto» escolhido', html.includes('Como te marcam consulta') && /aria-checked="true"[^>]*><strong>Pelo contacto/.test(html));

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
    verificar('cada hora leva ao WhatsApp, com a hora escrita, e diz de quem é', /data-quando="[^"]+T14:00" data-quem="eu"><a [^>]*href="https:\/\/wa\.me\/[^"]*14%3A00/.test(s));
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
    verificar('o profissional recebe «Ficou marcado?», com «Sim, tirar do site»', Boolean(aviso?.texto.includes('Ficou marcado?') && aviso.acoes?.[0]?.acao === 'sim' && aviso.acoes[0].url.includes('resposta=sim') && aviso.acoes[1]?.acao === 'nao' && !aviso.acoes[1].url));
    await tocar(`${dia}T14:00`, '10.0.0.2');
    await tocar(`${dia}T13:00`, '10.0.0.3');
    await tocar(`${dia}T15:00`, '10.0.0.4', 'outra');
    verificar('uma hora já pedida, fora do horário ou de quem não existe não conta', Object.keys(pedidas()).length === 1 && push.recebidas('/ana').length === 1);
    html = await texto('/meu', sessao);
    verificar('a app mostra a hora pedida, com «Sim, tirar do site» e «Ainda não»', html.includes('Pediram uma hora no site') && html.includes('Sim, tirar do site') && html.includes('Ainda não'));
    r = await meu({ agenda: agenda({ ocupadas: [`${dia}T14:00`] }) });
    verificar('com «Sim», fica ocupada e deixa de estar pedida', r.status === 200 && r.corpo.agenda.profissionais.eu.ocupadas.includes(`${dia}T14:00`) && !r.corpo.agenda.profissionais.eu.pedidas[`${dia}T14:00`]);
    r = await meu({ agenda: agenda({ pedidas: { [`${dia}T16:00`]: new Date(Date.now() - 25 * 3_600_000).toISOString() } }) });
    verificar('uma pedida com mais de 24 horas volta ao site', site(ana).includes(`data-quando="${dia}T16:00"`));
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
    verificar('cada hora diz com quem é, também na mensagem', s.includes('Marta Lopes · No consultório') && s.includes('Rui Costa · No consultório') && /com%20Marta%20Lopes/.test(s));
  } finally {
    base?.fechar();
    await app.parar();
    await push.fechar();
  }
});
