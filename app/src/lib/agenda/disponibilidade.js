// Horários livres e avisos (férias, ausências), escolhidos pelo profissional na app "O meu consultório".
// Corre no browser e no servidor: não pode importar módulos do Node.

// As datas e as horas são as de Portugal continental, mesmo que o servidor esteja noutro fuso
const FUSO = 'Europe/Lisbon';

const DIA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export const ONDE = { consultorio: 'No consultório', online: 'Online' };
/** Onde é uma hora, como o site a mostra: numa clínica, «Na clínica» em vez de «No consultório» */
export const ondeDaHora = (onde, clinica = false) => (clinica && onde === 'consultorio' ? 'Na clínica' : ONDE[onde]);
export const MAXIMO_HORARIOS = 20;
export const MAXIMO_AVISO = 160;
const DIAS_PARA_HORARIOS = 90;

// { dia: '2026-10-28', hora: '14:05' }, em Lisboa
export function agoraEmLisboa(data = new Date()) {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(data)
      .map(({ type, value }) => [type, value]),
  );
  return { dia: `${partes.year}-${partes.month}-${partes.day}`, hora: `${partes.hour}:${partes.minute}` };
}

// Um dia que existe no calendário: 2026-02-30 não passa
const diaValido = (dia) => DIA.test(dia) && new Date(`${dia}T00:00:00Z`).toISOString().startsWith(dia);

export const somarDias = (dia, dias) => new Date(Date.parse(`${dia}T00:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);

// "terça-feira, 4 de novembro"
export const diaPorExtenso = (dia, opcoes = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  new Intl.DateTimeFormat('pt-PT', { ...opcoes, timeZone: 'UTC' }).format(new Date(`${dia}T12:00:00Z`));

export const comMaiuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

// ---------- Horários livres ----------

// Um horário passa quando o dia já foi, ou quando é hoje e a hora já chegou
export const jaPassou = ({ dia, hora }, agora = agoraEmLisboa()) => dia < agora.dia || (dia === agora.dia && hora <= agora.hora);

export const horariosFuturos = (lista, agora = agoraEmLisboa()) =>
  (lista ?? []).filter((horario) => !jaPassou(horario, agora)).sort((a, b) => `${a.dia} ${a.hora}`.localeCompare(`${b.dia} ${b.hora}`));

// Valida a lista enviada pela app. Devolve { horarios } ou { erro }. Os que já passaram saem sem erro; os repetidos ficam um.
export function normalizarHorarios(entrada, agora = agoraEmLisboa()) {
  if (!Array.isArray(entrada)) return { erro: 'Lista de horários inválida.' };
  const limite = somarDias(agora.dia, DIAS_PARA_HORARIOS);
  const vistos = new Set();
  const horarios = [];
  for (const item of entrada) {
    const dia = String(item?.dia ?? '');
    const hora = String(item?.hora ?? '');
    const onde = String(item?.onde ?? '');
    if (!diaValido(dia) || !HORA.test(hora) || !Object.hasOwn(ONDE, onde)) return { erro: 'Há um horário sem dia, hora ou local.' };
    if (dia > limite) return { erro: 'Só dá para pôr horários nos próximos três meses.' };
    if (jaPassou({ dia, hora }, agora) || vistos.has(`${dia} ${hora}`)) continue;
    vistos.add(`${dia} ${hora}`);
    horarios.push({ dia, hora, onde });
  }
  if (horarios.length > MAXIMO_HORARIOS) return { erro: `No máximo ${MAXIMO_HORARIOS} horários de cada vez.` };
  return { horarios: horariosFuturos(horarios, agora) };
}

// A mensagem de WhatsApp com que o paciente pede o horário
// clinica e com: numa clínica, «na clínica» e o nome de quem dá a consulta; sessao: «consulta» ou «sessão», como a profissão diz
export const mensagemHorario = ({ dia, hora, onde, com = '', sessao = 'consulta', clinica = false }) =>
  `Olá, vi no seu site o horário livre de ${diaPorExtenso(dia)}, às ${hora}${com ? `, com ${com}` : ''} (${onde === 'online' ? `${sessao} online` : ondeDaHora(onde, clinica).toLowerCase()}). Gostava de o marcar.`;

// ---------- Aviso no site ----------

// O aviso aparece do dia "de" ao dia "ate", inclusive. Devolve { aviso } ou { erro }.
export function normalizarAviso(entrada, agora = agoraEmLisboa()) {
  const texto = String(entrada?.texto ?? '').replace(/\s+/g, ' ').trim();
  const de = String(entrada?.de || agora.dia);
  const ate = String(entrada?.ate ?? '');
  if (!texto) return { erro: 'Escreve o texto do aviso.' };
  if (texto.length > MAXIMO_AVISO) return { erro: `O aviso pode ter até ${MAXIMO_AVISO} caracteres.` };
  if (!diaValido(de) || !diaValido(ate)) return { erro: 'Escolhe os dias do aviso.' };
  if (ate < de) return { erro: 'O último dia tem de ser depois do primeiro.' };
  if (ate < agora.dia) return { erro: 'O último dia já passou.' };
  if (ate > somarDias(agora.dia, 366)) return { erro: 'O aviso pode durar até um ano.' };
  return { aviso: { texto, de, ate } };
}

export const avisoVisivel = (aviso, agora = agoraEmLisboa()) => Boolean(aviso) && aviso.de <= agora.dia && agora.dia <= aviso.ate;
