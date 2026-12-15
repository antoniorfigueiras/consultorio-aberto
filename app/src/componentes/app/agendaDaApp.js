// As contas da agenda na app (14/12/2026): os nomes dos dias, as horas em minutos e o horário pintado na grelha do
// «Horário» (componentes/app/HorarioMeu.js). O horário guarda-se como sempre (lib/agenda/agenda.js): por dia da semana,
// os períodos { de, ate, onde } em 'HH:MM'. Pintar ou apagar uma meia hora muda só essa meia hora: um período com horas
// que não são certas (das 9h15 às 13h) fica igual no resto. Corre só no browser.
import { DURACOES, MAXIMO_PERIODOS } from '@/lib/agenda/agenda';

export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// A ordem dos dias na grelha e nas listas: de segunda a domingo (0 é domingo)
export const ORDEM_DOS_DIAS = [1, 2, 3, 4, 5, 6, 0];

export const minutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
export const hora = (total) => `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
// "14h" ou "14h30", nas pontas dos blocos da grelha
export const horaCurta = (total) => (total % 60 ? `${Math.floor(total / 60)}h${String(total % 60).padStart(2, '0')}` : `${total / 60}h`);
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

const data = (dia) => new Date(`${dia}T12:00:00Z`);
export const diaDaSemanaDe = (dia) => data(dia).getUTCDay();
export const numeroDoDia = (dia) => data(dia).getUTCDate();
/** "Terça, 10 de novembro" */
export const diaPorExtenso = (dia) => `${DIAS[data(dia).getUTCDay()]}, ${data(dia).getUTCDate()} de ${MESES[data(dia).getUTCMonth()]}`;
/** "10 de novembro" */
export const diaEMes = (dia) => `${data(dia).getUTCDate()} de ${MESES[data(dia).getUTCMonth()]}`;
/** O dia seguinte (ou outro), em 'AAAA-MM-DD' */
export const somarDias = (dia, dias) => new Date(Date.parse(`${dia}T00:00:00Z`) + dias * 86_400_000).toISOString().slice(0, 10);

// ---------- A grelha: os períodos de um dia em minutos ----------

const emMinutos = (periodos = []) => periodos.map((p) => ({ de: minutos(p.de), ate: minutos(p.ate), onde: p.onde })).sort((a, b) => a.de - b.de);
const emHoras = (periodos) => periodos.map((p) => ({ de: hora(p.de), ate: hora(p.ate), onde: p.onde }));

/**
 * Pinta (onde: 'consultorio' ou 'online') ou apaga (onde: null) de 'de' a 'ate' (em minutos) nos períodos de um dia. O
 * que está por baixo sai; os períodos que ficam encostados e com o mesmo sítio juntam-se. Devolve os períodos novos.
 */
export function pintarPeriodos(periodos, de, ate, onde) {
  const lista = [];
  for (const p of emMinutos(periodos)) {
    if (p.ate <= de || p.de >= ate) lista.push(p);
    else {
      if (p.de < de) lista.push({ de: p.de, ate: de, onde: p.onde });
      if (p.ate > ate) lista.push({ de: ate, ate: p.ate, onde: p.onde });
    }
  }
  if (onde) lista.push({ de, ate, onde });
  lista.sort((a, b) => a.de - b.de);
  const juntos = [];
  for (const p of lista) {
    const ultimo = juntos.at(-1);
    if (ultimo && ultimo.onde === p.onde && ultimo.ate === p.de) ultimo.ate = p.ate;
    else juntos.push({ ...p });
  }
  return emHoras(juntos);
}

/** O que está pintado numa meia hora (o sítio do período que a cobre mais), ou null */
export function ondeNaMeiaHora(periodos, inicio) {
  let melhor = null;
  let maior = 0;
  for (const p of emMinutos(periodos)) {
    const tapa = Math.min(p.ate, inicio + 30) - Math.max(p.de, inicio);
    if (tapa > maior) {
      maior = tapa;
      melhor = p.onde;
    }
  }
  return melhor;
}

/**
 * Os blocos de um dia, para os desenhar: cada período, com as consultas que cabem (o início de cada uma) e onde começa a
 * sobra (o fim onde já não cabe outra, mais claro). Em minutos.
 */
export function blocosDoDia(periodos, duracao, intervalo) {
  return emMinutos(periodos).map((p) => {
    const consultas = [];
    for (let m = p.de; m + duracao <= p.ate; m += duracao + intervalo) consultas.push(m);
    const sobra = consultas.length ? Math.min(p.ate, consultas.at(-1) + duracao + intervalo) : p.de;
    return { ...p, consultas, sobra };
  });
}

/** As horas que o horário dá num dia da semana (para a pré-visualização da semana seguinte) */
export function horasDoDiaDaSemana(prof, ds) {
  return blocosDoDia(prof?.horario?.[ds] ?? [], prof.duracao, prof.intervalo).flatMap((bloco) => bloco.consultas.map((m) => ({ hora: hora(m), onde: bloco.onde })));
}

/**
 * O que impede o horário de se guardar, como o servidor o diria (lib/agenda/agenda.js): mais de 4 períodos num dia,
 * períodos mais curtos do que uma consulta, sobrepostos ou sem horas. Devolve [{ ds, texto }] (vazio: está bom).
 */
export function problemasDoHorario(prof) {
  const problemas = [];
  for (const ds of ORDEM_DOS_DIAS) {
    const periodos = prof.horario?.[ds] ?? [];
    if (!periodos.length) continue;
    const nome = DIAS[ds].toLowerCase();
    const artigo = ds === 0 || ds === 6 ? 'Ao' : 'À';
    if (periodos.some((p) => !/^\d\d:\d\d$/.test(p.de ?? '') || !/^\d\d:\d\d$/.test(p.ate ?? ''))) {
      problemas.push({ ds, texto: `${artigo} ${nome}, falta a hora de início ou de fim de um período.` });
      continue;
    }
    if (periodos.length > MAXIMO_PERIODOS) problemas.push({ ds, texto: `${artigo} ${nome} há ${periodos.length} blocos: o máximo é ${MAXIMO_PERIODOS}. Junta ou apaga um.` });
    const lista = emMinutos(periodos);
    if (lista.some((p) => p.ate - p.de < prof.duracao)) {
      problemas.push({ ds, texto: `${artigo} ${nome}, um bloco é mais curto do que uma consulta (${prof.duracao} min). Alarga-o ou apaga-o.` });
    }
    if (lista.some((p, i) => i > 0 && p.de < lista[i - 1].ate)) problemas.push({ ds, texto: `${artigo} ${nome} há períodos que se sobrepõem.` });
  }
  return problemas;
}

// O passo seguinte ou anterior de uma lista (a duração e o intervalo), sem sair dela
export function passoNaLista(lista, atual, passo) {
  const i = lista.indexOf(atual);
  if (i === -1) return lista.reduce((melhor, valor) => (Math.abs(valor - atual) < Math.abs(melhor - atual) ? valor : melhor), lista[0]);
  return lista[Math.min(lista.length - 1, Math.max(0, i + passo))];
}

export const duracaoValida = (valor) => (DURACOES.includes(valor) ? valor : 50);

/**
 * As horas de início e de fim da grelha: das 8h às 21h e, se o horário for mais cedo ou mais tarde, até onde ele vai
 * (à hora certa). A grelha nunca passa das 23h30: a última hora de fim que o horário aceita é 23h59.
 */
export function limitesDaGrelha(profissionais) {
  let inicio = 8 * 60;
  let fim = 21 * 60;
  for (const prof of Object.values(profissionais ?? {})) {
    for (const periodos of Object.values(prof?.horario ?? {})) {
      for (const p of periodos) {
        if (!/^\d\d:\d\d$/.test(p.de ?? '') || !/^\d\d:\d\d$/.test(p.ate ?? '')) continue;
        inicio = Math.min(inicio, Math.floor(minutos(p.de) / 60) * 60);
        fim = Math.max(fim, Math.ceil(minutos(p.ate) / 60) * 60);
      }
    }
  }
  return { inicio: Math.max(0, inicio), fim: Math.min(23 * 60 + 30, fim) };
}

// ---------- As mudanças da agenda guardada (as horas marcadas, pedidas e os dias fechados) ----------
// Recebem a agenda guardada mais recente (componentes/app/usarAgenda.js) e devolvem a nova; sem a pessoa, fica igual.

function comProfissional(agenda, quem, mudar) {
  const prof = agenda.profissionais?.[quem];
  if (!prof) return agenda;
  return { ...agenda, profissionais: { ...agenda.profissionais, [quem]: { ...prof, ...mudar(prof) } } };
}

const semPedida = (prof, chave) => {
  const pedidas = { ...prof.pedidas };
  delete pedidas[chave];
  return pedidas;
};

/** Uma hora marcada (sai do site) ou livre outra vez; em qualquer caso, deixa de estar pedida */
export const marcarHora = (agenda, quem, chave, marcada) =>
  comProfissional(agenda, quem, (prof) => ({
    ocupadas: marcada ? [...new Set([...(prof.ocupadas ?? []), chave])] : (prof.ocupadas ?? []).filter((c) => c !== chave),
    pedidas: semPedida(prof, chave),
  }));

/** «Não, volta ao site»: a hora pedida deixa de o estar, e volta a aparecer */
export const devolverHora = (agenda, quem, chave) => comProfissional(agenda, quem, (prof) => ({ pedidas: semPedida(prof, chave) }));

/** Um dia fechado (sai do site) ou aberto outra vez */
export const fecharDia = (agenda, quem, dia, fechado) =>
  comProfissional(agenda, quem, (prof) => ({ fechados: fechado ? [...new Set([...(prof.fechados ?? []), dia])].sort() : (prof.fechados ?? []).filter((d) => d !== dia) }));
