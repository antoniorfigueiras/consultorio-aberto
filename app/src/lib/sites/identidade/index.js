// A identidade de um site, no servidor: valida o que está guardado em dados.identidade (sem confiar no browser) e
// calcula o que dela sai: a paleta, o monograma (no site e no favicon) e as iniciais. Os glifos do monograma são lidos
// de modelos/sites/glifos/ (gerados por scripts/glifos.cjs).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MODELOS } from '../../base/caminhos';
import { tom } from './cor.js';
import { iniciaisDe, monogramaSvg } from './monograma.js';
import { cssDaPaleta, paletaDe } from './paleta.js';
import { familiaServe, profissoesDe } from './propostas.js';

// As famílias que já existem, com os glifos do monograma de cada uma e as variantes que se podem escolher. As exclusivas
// de uma profissão (identidade/propostas.js, EXCLUSIVAS) dizem também para que família para todos passa o site que deixe
// de ser dessa profissão (emVez), o mais parecido: a Sala vai para o Atelier (a areia, o calor, a serifa), a Tarde para
// o Editorial, e a Lado e a Índice para a Essencial.
export const FAMILIAS = {
  editorial: { glifos: { normal: 'newsreader', italico: 'newsreader-italico' }, variantes: { inicio: ['retrato', 'tipografico', 'sala'] } },
  atelier: { glifos: { normal: 'fraunces-suave' }, variantes: { inicio: ['retrato', 'tipografico', 'sala'] } },
  mosaico: { glifos: { normal: 'bricolage' }, variantes: { inicio: ['retrato', 'tipografico', 'sala'] } },
  essencial: { glifos: { normal: 'figtree' }, variantes: { inicio: ['retrato', 'sala', 'tipografico'] } },
  caderno: { glifos: { normal: 'fredoka' }, variantes: { inicio: ['retrato', 'sala', 'tipografico'] } },
  sala: { glifos: { normal: 'spectral' }, variantes: { inicio: ['retrato', 'sala', 'tipografico'] }, emVez: 'atelier' },
  // As três sóbrias da psicologia (17/12/2026). A Tarde abre com a sala, e não com o retrato
  lado: { glifos: { normal: 'familjen' }, variantes: { inicio: ['retrato', 'sala', 'tipografico'] }, emVez: 'essencial' },
  tarde: { glifos: { normal: 'brygada' }, variantes: { inicio: ['sala', 'retrato', 'tipografico'] }, emVez: 'editorial' },
  indice: { glifos: { normal: 'franklin' }, variantes: { inicio: ['retrato', 'sala', 'tipografico'] }, emVez: 'essencial' },
};

/**
 * A identidade com uma família que serve o site: uma exclusiva de outra profissão (a Sala num site que deixou de ser de
 * psicologia, ou numa clínica com várias profissões) passa para a família para todos que a substitui (emVez), com as
 * mesmas cores e a mesma abertura. Como com uma família que não existe (normalizarIdentidade dá null e o site fica com a
 * da migração), o site muda sem se perder nada: a escolha guardada fica como estava e volta se a profissão voltar.
 */
export const comFamiliaQueServe = (identidade, dados) =>
  identidade && FAMILIAS[identidade.familia]?.emVez && !familiaServe(identidade.familia, profissoesDe(dados)) ? { ...identidade, familia: FAMILIAS[identidade.familia].emVez } : identidade;
export const ESTRATEGIAS = ['analoga', 'complementar', 'neutra'];
export const INTENSIDADES = ['suave', 'viva'];

const numeroEntre = (valor, min, max, predefinido) => {
  const n = Number(valor);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : predefinido;
};

/**
 * A identidade guardada, validada: só famílias, estratégias e variantes que existem; números dentro dos limites; a
 * semente com até 40 caracteres simples. Sem família válida, null (o site usa a da migração: lib/sites/modelo.js, clienteComIdentidade).
 * dados: os do site, quando se sabem; com eles, uma família exclusiva de outra profissão passa à que a substitui
 * (comFamiliaQueServe).
 */
export function normalizarIdentidade(bruta, dados = null) {
  if (!bruta || typeof bruta !== 'object' || !Object.hasOwn(FAMILIAS, bruta.familia)) return null;
  const nome = dados ? comFamiliaQueServe(bruta, dados).familia : bruta.familia;
  const familia = FAMILIAS[nome];
  const variantes = {};
  for (const [seccao, opcoes] of Object.entries(familia.variantes)) {
    variantes[seccao] = opcoes.includes(bruta.variantes?.[seccao]) ? bruta.variantes[seccao] : opcoes[0];
  }
  // As fotografias do espaço em duas cores (uma opção de "O aspeto do site", em todas as famílias): só se guarda quando
  // está escolhida, para as identidades de antes ficarem iguais
  if (bruta.variantes?.fotografias === 'duas-cores') variantes.fotografias = 'duas-cores';
  // As caras da equipa de uma clínica no mesmo tom (também do aspeto): juntam fotografias com fundos diferentes
  if (bruta.variantes?.equipa === 'mesmo-tom') variantes.equipa = 'mesmo-tom';
  return {
    versao: 1,
    familia: nome,
    semente: String(bruta.semente ?? '').replace(/[^\w-]/g, '').slice(0, 40) || 'semente',
    matiz: tom(numeroEntre(bruta.matiz, 0, 360, 30)),
    croma: numeroEntre(bruta.croma, 0, 0.37, 0.1),
    estrategia: ESTRATEGIAS.includes(bruta.estrategia) ? bruta.estrategia : 'analoga',
    intensidade: INTENSIDADES.includes(bruta.intensidade) ? bruta.intensidade : 'suave',
    variantes,
  };
}

const glifosEmCache = new Map();
function glifo(nome) {
  if (!glifosEmCache.has(nome)) glifosEmCache.set(nome, JSON.parse(readFileSync(path.join(MODELOS, 'sites', 'glifos', `${nome}.json`), 'utf8')));
  return glifosEmCache.get(nome);
}
export const glifosDaFamilia = (familia) => Object.fromEntries(Object.entries(FAMILIAS[familia].glifos).map(([papel, nome]) => [papel, glifo(nome)]));

/**
 * Tudo o que a identidade dá a um site: { ...identidade, cores, css, iniciais, monograma, monogramaContorno, favicon }.
 * monograma usa as variáveis de cor do site; o favicon leva as cores escritas (vai ser um ficheiro à parte).
 */
export function identidadeDoSite(dados) {
  const identidade = normalizarIdentidade(dados.identidade, dados);
  if (!identidade) return null;
  const { cores } = paletaDe(identidade);
  const clinica = dados.tipo === 'clinica';
  const iniciais = iniciaisDe(dados.nome, { clinica });
  const glifos = glifosDaFamilia(identidade.familia);
  const estilo = identidade.familia;
  const comVariaveis = {
    mosaico: { letras: 'var(--sobre-bloco-1)', letras2: 'var(--sobre-bloco-2)', fundo: 'var(--bloco-1)', fundo2: 'var(--bloco-2)' },
    essencial: { letras: 'var(--sobre-acento)', fundo: 'var(--acento)' },
    caderno: { letras: 'var(--acento-texto)', fundo: 'var(--post-it)' },
    sala: { letras: 'var(--texto)', fundo: 'var(--latao)', filete: 'var(--latao-escuro)' },
    lado: { letras: 'var(--sobre-bloco-3)', fundo: 'var(--bloco-3)' },
    indice: { letras: 'var(--sobre-bloco-3)', fundo: 'var(--bloco-3)' },
  }[estilo] ?? { letras: 'currentColor', fundo: 'var(--acento-claro)' };
  const monograma = monogramaSvg({ iniciais, estilo, glifos, cores: comVariaveis }).svg;

  // O favicon: o monograma sobre o acento (no Mosaico, os próprios azulejos; na Essencial, o próprio quadrado; no
  // Caderno, o próprio post-it; na Sala, a própria placa de latão), com as cores escritas
  let favicon;
  if (estilo === 'mosaico') favicon = monogramaSvg({ iniciais, estilo, glifos, cores: { letras: cores.sobreBloco1, letras2: cores.sobreBloco2, fundo: cores.bloco1, fundo2: cores.bloco2 } }).svg;
  else if (estilo === 'essencial') favicon = monogramaSvg({ iniciais, estilo, glifos, cores: { letras: cores.sobreAcento, fundo: cores.acento } }).svg;
  else if (estilo === 'caderno') favicon = monogramaSvg({ iniciais, estilo, glifos, cores: { letras: cores.acentoTexto, fundo: cores.postIt } }).svg;
  else if (estilo === 'sala') favicon = monogramaSvg({ iniciais, estilo, glifos, cores: { letras: cores.texto, fundo: cores.latao, filete: cores.lataoEscuro } }).svg;
  else if (estilo === 'lado' || estilo === 'indice') favicon = monogramaSvg({ iniciais, estilo, glifos, cores: { letras: cores.sobreBloco3, fundo: cores.bloco3 } }).svg;
  else favicon = faviconSobreAcento(monogramaSvg({ iniciais, estilo: 'editorial', glifos, cores: { letras: cores.sobreAcento } }), cores.acento);

  return { ...identidade, cores, css: cssDaPaleta(cores), iniciais, monograma, favicon };
}

// O monograma dentro de um quadrado de cantos redondos com a cor do acento
function faviconSobreAcento({ svg, largura, altura }, acento) {
  const conteudo = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const caixa = /viewBox="([^"]+)"/.exec(svg)[1].split(' ').map(Number);
  const lado = Math.max(largura, altura) * 1.25;
  const dx = (lado - largura) / 2 - caixa[0];
  const dy = (lado - altura) / 2 - caixa[1];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(lado)} ${Math.round(lado)}"><rect width="${Math.round(lado)}" height="${Math.round(lado)}" rx="${Math.round(lado * 0.22)}" fill="${acento}"/><g transform="translate(${Math.round(dx)} ${Math.round(dy)})">${conteudo}</g></svg>`;
}
