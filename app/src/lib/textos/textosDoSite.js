// Os textos da biblioteca (modelos/textos/<profissão>.json, lib/textos/biblioteca.js) num site: a frase de abertura e um texto
// por área, no tom do site. Escolhem-se ao receber o pedido (e na pré-visualização do /comecar) e ficam nos dados do
// cliente (frase, tom e textosDasAreas): não mudam sozinhos quando entram outros clientes ou a biblioteca muda. No
// painel e na app, "Outra versão" passa às outras (versoesDaFrase e areasDaBiblioteca), e cada texto também se escreve
// à mão. Só no servidor (lê os ficheiros da biblioteca).
import { TONS, aberturas, escolherVersao, textoDaArea } from './biblioteca.js';
import { ler } from '../sites/modelo';
import { verificarTexto } from './verificador.js';
import { emCidade } from './cidades.js';

// O tom de cada resposta a "Ao abrir o teu site, as pessoas sentem-se…" (lib/sites/identidade/propostas.js, SENTIR). A
// terapia da fala fica sempre no sóbrio: o código da APTF pede avisos discretos, sem elogiar a competência.
const TOM_DO_SENTIR = { casa: 'proximo', maos: 'sereno', energia: 'proximo' };
export const TOM_PREDEFINIDO = 'sereno';
export const MAXIMO_TEXTO_DA_AREA = 220;

export const tomValido = (tom) => Object.hasOwn(TONS, String(tom ?? ''));
export const tomDoSite = ({ profissao, gosto } = {}) => (profissao === 'terapia-da-fala' ? 'sobrio' : (TOM_DO_SENTIR[gosto?.sentir] ?? TOM_PREDEFINIDO));
const tomDe = (dados) => (tomValido(dados?.tom) ? dados.tom : TOM_PREDEFINIDO);

const bibliotecas = new Map();
/** A biblioteca de uma profissão, ou null se não houver */
export function bibliotecaDe(profissao) {
  const chave = String(profissao ?? '');
  if (!bibliotecas.has(chave)) {
    let biblioteca = null;
    try {
      if (/^[a-z-]+$/.test(chave)) biblioteca = JSON.parse(ler(`textos/${chave}.json`));
    } catch {}
    bibliotecas.set(chave, biblioteca);
  }
  return bibliotecas.get(chave);
}

// O "onde" da frase de abertura, a partir dos dados do site: "em Braga e online", "em Braga" ou "online". Na
// pré-visualização, antes de haver cidade, "na tua cidade".
function ondeDoSite(dados, { semCidade = false } = {}) {
  const online = dados.online === 'sim';
  const presencial = Boolean(dados.cidade);
  if (semCidade && presencial) return online ? 'na tua cidade e online' : 'na tua cidade';
  if (presencial) return `${emCidade(dados.cidade)}${online ? ' e online' : ''}`;
  return online ? 'online' : '';
}

/**
 * As frases de abertura da biblioteca para um site, já preenchidas: primeiro as do tom do site, depois as dos outros
 * tons, sem repetidas. Vazio se a profissão não tiver biblioteca.
 */
export function versoesDaFrase(dados, { tom = tomDe(dados), semCidade = false } = {}) {
  const tons = [tom, ...Object.keys(TONS).filter((outro) => outro !== tom)];
  return [...new Set(tons.flatMap((cada) => frasesDoTom(dados, cada, { semCidade })))];
}

// As frases de abertura de um tom, preenchidas para o site
function frasesDoTom(dados, tom, { semCidade = false } = {}) {
  const biblioteca = bibliotecaDe(dados.profissao);
  if (!biblioteca) return [];
  return aberturas(biblioteca, { clinica: dados.tipo === 'clinica', tom, ondeTexto: ondeDoSite(dados, { semCidade }) });
}

/** Os textos das áreas da biblioteca de uma profissão, por área e por tom ({ Ansiedade: { proximo, sereno, sobrio } }) */
export const areasDaBiblioteca = (profissao) => bibliotecaDe(profissao)?.areas ?? {};

/**
 * Os textos da biblioteca para um site novo: o tom, a frase de abertura (das do tom, a menos usada pelos outros sites,
 * e entre essas a que a semente tirar) e o texto de cada área que a biblioteca tem, no tom. outros: os dados dos outros
 * sites (a frase leva a cidade, por isso só os da mesma cidade contam). Sem biblioteca, nada muda.
 */
export function textosDaBiblioteca(dados, { tom = TOM_PREDEFINIDO, semente = '', outros = [], semCidade = false } = {}) {
  const biblioteca = bibliotecaDe(dados.profissao);
  if (!biblioteca) return {};
  const tomCerto = tomValido(tom) ? tom : TOM_PREDEFINIDO;
  const doTom = frasesDoTom(dados, tomCerto, { semCidade });
  const usos = {};
  for (const outro of outros) if (doTom.includes(outro?.frase)) usos[outro.frase] = (usos[outro.frase] ?? 0) + 1;
  const frase = escolherVersao(doTom, { usos, semente: semente || dados.nome || '' });
  const textosDasAreas = Object.fromEntries(
    (dados.areas ?? []).map((area) => [area, textoDaArea(biblioteca, area, tomCerto)]).filter(([, texto]) => texto),
  );
  return { tom: tomCerto, ...(frase ? { frase } : {}), textosDasAreas };
}

/**
 * Lê os textos das áreas vindos do painel ou da app (em JSON, de componentes/editar/EditarTextosDasAreas.js): só os das áreas
 * do site, cada um até MAXIMO_TEXTO_DA_AREA caracteres e aprovado pelo verificador. Devolve { textosDasAreas } ou { erro }.
 */
export function normalizarTextosDasAreas(entrada, { areas = [], profissao = '' } = {}) {
  let lidos;
  try {
    lidos = typeof entrada === 'string' ? JSON.parse(entrada || '{}') : entrada;
  } catch {
    return { erro: 'Não foi possível ler os textos das áreas.' };
  }
  if (!lidos || typeof lidos !== 'object' || Array.isArray(lidos)) return { erro: 'Não foi possível ler os textos das áreas.' };
  const textosDasAreas = {};
  for (const area of areas) {
    const texto = String(lidos[area] ?? '').replace(/\s+/g, ' ').trim();
    if (!texto) continue;
    if (texto.length > MAXIMO_TEXTO_DA_AREA) return { erro: `O texto de «${area}» pode ter até ${MAXIMO_TEXTO_DA_AREA} caracteres.` };
    if (profissao) {
      const [bloqueio] = verificarTexto(texto, { profissao, especialidade: true }).bloqueios;
      if (bloqueio) return { erro: `No texto de «${area}», «${bloqueio.trecho}» não pode ir no site: ${bloqueio.motivo}` };
    }
    textosDasAreas[area] = texto;
  }
  return { textosDasAreas };
}

/** O que os editores do painel e da app precisam (componentes/editar/Campo.js e EditarTextosDasAreas.js) */
export const textosParaOEditor = (dados) => ({ frase: versoesDaFrase(dados), areas: areasDaBiblioteca(dados.profissao), tom: tomDe(dados) });
