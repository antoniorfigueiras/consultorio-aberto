// A agenda sem dados de pacientes (lib/agenda.js, componentes/AgendaMeu.js, pesquisa/14-agenda-e-marcacoes.md): a forma
// de marcar (pelo contacto, com horas livres no site, ou numa agenda online), o horário da semana que dá as horas
// sozinho, as ocupadas, os dias fechados, o aviso (férias) e «Sem vagas» a tirá-las do site, e numa clínica um horário
// por pessoa, com o nome em cada hora.
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const diaDaSemana = (dia) => new Date(`${dia}T12:00:00Z`).getUTCDay();

executar(async () => {
  const app = await arrancarApp();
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
    verificar('cada hora leva ao WhatsApp, com a hora escrita', /data-quando="[^"]+T14:00"><a [^>]*href="https:\/\/wa\.me\/[^"]*14%3A00/.test(s));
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
  }
});
