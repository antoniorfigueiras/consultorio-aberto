// A agenda sem dados de pacientes (pesquisa/14-agenda-e-marcacoes.md): o profissional diz uma vez o horário da semana,
// e as horas livres das próximas semanas calculam-se sozinhas. Tira-se uma hora com «Ocupada» (marcada por telefone),
// um dia com «Fechar este dia», e os dias do aviso no site (férias) também saem. Não guarda nada dos pacientes.
//
// dados.formaDeMarcar: 'contacto' (o botão leva ao WhatsApp ou ao telefone, como sempre), 'horas' (esta agenda) ou
// 'link' (a agenda online do profissional, em marcacaoOnline). Sem ela, vale 'link' com marcacaoOnline e 'contacto' sem.
// dados.agenda = { semanas, profissionais: { <id>: { duracao, intervalo, horario, fechados, ocupadas, pedidas } } },
// com o id 'eu' num site individual e o id de cada pessoa da equipa numa clínica. horario = { '1': [{ de, ate, onde }] },
// de 0 (domingo) a 6 (sábado). pedidas = { '2026-11-10T15:00': quando foi pedida }: fica fora do site até o profissional
// responder ao «Ficou marcado?» (desde 10/11/2026; antes, 24 horas), para o site nunca mostrar uma hora que já não existe.
//
// Corre no browser e no servidor: não pode importar módulos do Node.
import { agoraEmLisboa, horariosFuturos, somarDias } from './disponibilidade';

export const FORMAS_DE_MARCAR = ['contacto', 'horas', 'link'];
export const ONDE_DA_AGENDA = { consultorio: 'No consultório', online: 'Online' };
export const DURACOES = [30, 40, 45, 50, 60, 75, 90];
export const INTERVALOS = [0, 5, 10, 15, 20, 30];
export const SEMANAS = [1, 2, 3, 4];
export const MAXIMO_PERIODOS = 4;
export const HORAS_DA_PEDIDA = 24;
// O site mostra, no máximo, estas horas: as famílias desenham uma linha ou um cartão por hora, e com o horário a dar
// horas sozinho, 12 cartões ficavam muito compridos no telemóvel
export const MAXIMO_NO_SITE = 8;
const DIAS_PARA_FECHAR = 120;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const DIA = /^\d{4}-\d{2}-\d{2}$/;
const CHAVE = /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/;

export const ID_INDIVIDUAL = 'eu';

const minutos = (hora) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};
const hora = (total) => `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
export const diaDaSemana = (dia) => new Date(`${dia}T12:00:00Z`).getUTCDay();

// "50 minutos", "1 hora", "45 min" → minutos, para propor a duração da agenda a partir do que o site já diz
export function minutosDaDuracao(texto) {
  const t = String(texto ?? '').toLowerCase();
  const horas = t.match(/(\d+(?:[.,]\d+)?)\s*h/);
  const mins = t.match(/(\d+)\s*m/);
  const total = (horas ? Math.round(parseFloat(horas[1].replace(',', '.')) * 60) : 0) + (mins ? Number(mins[1]) : 0);
  const numero = total || Number(t.match(/\d+/)?.[0] ?? 0);
  return DURACOES.includes(numero) ? numero : DURACOES.reduce((melhor, d) => (Math.abs(d - numero) < Math.abs(melhor - numero) ? d : melhor), 50);
}

export function formaDeMarcar(dados) {
  if (FORMAS_DE_MARCAR.includes(dados?.formaDeMarcar)) return dados.formaDeMarcar;
  return dados?.marcacaoOnline ? 'link' : 'contacto';
}

// Quem tem agenda: 'eu' num site individual; numa clínica, cada pessoa da equipa (o id e o nome)
export const pessoasDaAgenda = (dados) =>
  dados?.tipo === 'clinica' ? (dados.equipa ?? []).map((membro) => ({ id: membro.id, nome: membro.nome })) : [{ id: ID_INDIVIDUAL, nome: dados?.nome ?? '' }];

export const agendaVazia = (duracao = 50) => ({ duracao, intervalo: 10, horario: {}, fechados: [], ocupadas: [], pedidas: {} });

// Quantas consultas cabem numa semana com este horário
export function consultasPorSemana(prof) {
  let total = 0;
  for (const periodos of Object.values(prof?.horario ?? {})) {
    for (const { de, ate } of periodos) {
      const tempo = minutos(ate) - minutos(de);
      if (tempo >= prof.duracao) total += Math.floor((tempo - prof.duracao) / (prof.duracao + prof.intervalo)) + 1;
    }
  }
  return total;
}

// Valida o horário de uma pessoa. Devolve { prof } ou { erro }. Os dias fechados, as ocupadas e as pedidas que já
// passaram saem sem erro.
function normalizarProfissional(entrada, agora, nome) {
  const quem = nome ? ` (${nome})` : '';
  const duracao = Number(entrada?.duracao);
  const intervalo = Number(entrada?.intervalo ?? 0);
  if (!DURACOES.includes(duracao)) return { erro: `Escolhe a duração da consulta${quem}.` };
  if (!INTERVALOS.includes(intervalo)) return { erro: `Escolhe o intervalo entre consultas${quem}.` };

  const horario = {};
  for (const [ds, lista] of Object.entries(entrada?.horario ?? {})) {
    if (!/^[0-6]$/.test(ds) || !Array.isArray(lista)) return { erro: `Há um dia inválido no horário${quem}.` };
    if (!lista.length) continue;
    if (lista.length > MAXIMO_PERIODOS) return { erro: `No máximo ${MAXIMO_PERIODOS} períodos por dia${quem}.` };
    const periodos = [];
    for (const bruto of lista) {
      const de = String(bruto?.de ?? '');
      const ate = String(bruto?.ate ?? '');
      const onde = String(bruto?.onde ?? '');
      if (!HORA.test(de) || !HORA.test(ate) || !Object.hasOwn(ONDE_DA_AGENDA, onde)) return { erro: `Há um período sem hora de início, de fim ou sítio${quem}.` };
      if (minutos(ate) - minutos(de) < duracao) return { erro: `Um período tem de ter pelo menos a duração da consulta (${duracao} minutos)${quem}.` };
      periodos.push({ de, ate, onde });
    }
    periodos.sort((a, b) => a.de.localeCompare(b.de));
    if (periodos.some((p, i) => i > 0 && minutos(p.de) < minutos(periodos[i - 1].ate))) return { erro: `Há períodos sobrepostos no mesmo dia${quem}.` };
    horario[ds] = periodos;
  }

  const limite = somarDias(agora.dia, DIAS_PARA_FECHAR);
  const fechados = [...new Set((Array.isArray(entrada?.fechados) ? entrada.fechados : []).map(String))]
    .filter((dia) => DIA.test(dia) && dia >= agora.dia && dia <= limite)
    .sort();
  const futura = (chave) => CHAVE.test(chave) && chave.slice(0, 10) <= limite && `${chave.slice(0, 10)} ${chave.slice(11)}` > `${agora.dia} ${agora.hora}`;
  const ocupadas = [...new Set((Array.isArray(entrada?.ocupadas) ? entrada.ocupadas : []).map(String))].filter(futura).sort();
  const pedidas = {};
  for (const [chave, quando] of Object.entries(entrada?.pedidas ?? {})) {
    if (futura(chave) && !Number.isNaN(Date.parse(quando))) pedidas[chave] = new Date(quando).toISOString();
  }
  return { prof: { duracao, intervalo, horario, fechados, ocupadas, pedidas } };
}

// Valida a agenda inteira (vinda da app). pessoas: as de pessoasDaAgenda(dados). Devolve { agenda } ou { erro }.
export function normalizarAgenda(entrada, pessoas, agora = agoraEmLisboa()) {
  const semanas = Number(entrada?.semanas ?? 2);
  if (!SEMANAS.includes(semanas)) return { erro: 'Escolhe quantas semanas o site mostra.' };
  const profissionais = {};
  for (const [id, bruto] of Object.entries(entrada?.profissionais ?? {})) {
    const pessoa = pessoas.find((p) => p.id === id);
    if (!pessoa) continue; // quem saiu da equipa
    const { prof, erro } = normalizarProfissional(bruto, agora, pessoas.length > 1 ? pessoa.nome : '');
    if (erro) return { erro };
    profissionais[id] = prof;
  }
  return { agenda: { semanas, profissionais } };
}

// Uma pedida fica fora do site até o profissional responder: «Sim» passa-a a ocupada, «Não» devolve-a ao site. Ao fim de
// HORAS_DA_PEDIDA sem resposta, a app lembra-o uma vez (lib/base/tarefas.js). Antes de 10/11/2026, voltava sozinha ao
// fim de 24 horas, mesmo que tivesse sido marcada por telefone.
export const pedidaPorLembrar = (quando, agoraISO = new Date().toISOString()) => Date.parse(agoraISO) - Date.parse(quando) >= HORAS_DA_PEDIDA * 3_600_000;

// O estado de uma hora: 'fechada' (o dia), 'ocupada', 'pedida' ou 'livre'
function estadoDaHora(prof, chave, dia) {
  if (prof.fechados.includes(dia)) return 'fechada';
  if (prof.ocupadas.includes(chave)) return 'ocupada';
  if (prof.pedidas[chave]) return 'pedida';
  return 'livre';
}

// Todas as horas de uma pessoa nas próximas semanas, com o estado de cada uma (para a app)
export function horasDoProfissional(prof, { semanas = 2, agora = agoraEmLisboa(), agoraISO = new Date().toISOString() } = {}) {
  const lista = [];
  for (let i = 0; i < semanas * 7; i++) {
    const dia = somarDias(agora.dia, i);
    for (const { de, ate, onde } of prof.horario[diaDaSemana(dia)] ?? []) {
      for (let t = minutos(de); t + prof.duracao <= minutos(ate); t += prof.duracao + prof.intervalo) {
        if (i === 0 && hora(t) <= agora.hora) continue;
        const chave = `${dia}T${hora(t)}`;
        lista.push({ dia, hora: hora(t), chave, onde, estado: estadoDaHora(prof, chave, dia) });
      }
    }
  }
  return lista;
}

// As horas livres que o site mostra: { quem, dia, hora, onde }, por ordem. Com a agenda, as que estão livres (fora dos
// dias do aviso no site); sem forma escolhida, os horários soltos antigos (dados.horariosLivres), que ainda se aceitam.
export function horasLivresDe(dados, { agora = agoraEmLisboa(), agoraISO = new Date().toISOString() } = {}) {
  if (!dados || dados.vagas === 'nao') return [];
  const forma = dados.formaDeMarcar;
  if (!forma) return horariosFuturos(dados.horariosLivres, agora).map((h) => ({ quem: ID_INDIVIDUAL, ...h }));
  if (forma !== 'horas' || !dados.agenda) return [];
  // Os dias do aviso no site (férias, ausências) ficam sem horas
  const comAviso = (dia) => Boolean(dados.aviso) && dados.aviso.de <= dia && dia <= dados.aviso.ate;
  const lista = [];
  for (const { id } of pessoasDaAgenda(dados)) {
    const prof = dados.agenda.profissionais?.[id];
    if (!prof) continue;
    for (const h of horasDoProfissional(prof, { semanas: dados.agenda.semanas ?? 2, agora, agoraISO })) {
      if (h.estado === 'livre' && !comAviso(h.dia)) lista.push({ quem: id, dia: h.dia, hora: h.hora, onde: h.onde });
    }
  }
  return lista.sort((a, b) => `${a.dia} ${a.hora}`.localeCompare(`${b.dia} ${b.hora}`));
}

// As pedidas de horas que já passaram saem (só arrumam a agenda: essas horas já não aparecem). Devolve a agenda nova,
// ou null se nada mudou.
export function semPedidasPassadas(agenda, agora = agoraEmLisboa()) {
  let mudou = false;
  const profissionais = {};
  for (const [id, prof] of Object.entries(agenda?.profissionais ?? {})) {
    const pedidas = Object.fromEntries(Object.entries(prof.pedidas ?? {}).filter(([chave]) => `${chave.slice(0, 10)} ${chave.slice(11)}` > `${agora.dia} ${agora.hora}`));
    if (Object.keys(pedidas).length !== Object.keys(prof.pedidas ?? {}).length) mudou = true;
    profissionais[id] = { ...prof, pedidas };
  }
  return mudou ? { ...agenda, profissionais } : null;
}

// As pedidas sem resposta há HORAS_DA_PEDIDA ou mais: [{ id, chave }], para o lembrete (lib/base/tarefas.js)
export const pedidasPorLembrar = (agenda, agoraISO = new Date().toISOString()) =>
  Object.entries(agenda?.profissionais ?? {}).flatMap(([id, prof]) =>
    Object.entries(prof.pedidas ?? {})
      .filter(([, quando]) => pedidaPorLembrar(quando, agoraISO))
      .map(([chave]) => ({ id, chave })),
  );
