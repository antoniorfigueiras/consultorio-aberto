// As propostas do /comecar: três identidades bem diferentes para a mesma pessoa, cada uma noutra família e com outra
// estratégia de cor, a partir do gosto (o que as pessoas devem sentir, que cores, suaves ou vivas) e da cor das
// fotografias. "Outra cor" e "Outro padrão" mudam só uma proposta; "Ver outras três" passa à ronda seguinte. O mesmo
// gosto e a mesma semente dão sempre as mesmas propostas. Corre no browser e no servidor (o servidor volta a validar a
// escolhida: identidade/index.js, normalizarIdentidade).
import { gerador } from './aleatorio.js';
import { distancia, tom } from './cor.js';
import { paletaDe } from './paleta.js';

// As perguntas do gosto (as palavras ainda se afinam)
export const SENTIR = [
  { valor: 'casa', nome: 'Em casa' },
  { valor: 'maos', nome: 'Em boas mãos' },
  { valor: 'energia', nome: 'Com energia' },
];
export const CORES_DO_GOSTO = [
  { valor: 'fotografias', nome: 'Das minhas fotografias' },
  { valor: 'quentes', nome: 'Quentes' },
  { valor: 'frias', nome: 'Frias' },
  { valor: 'natureza', nome: 'Da natureza' },
  { valor: 'surpresa', nome: 'Surpreende-me' },
];

// As famílias, pela ordem em que respondem a cada sentir (a primeira é a que mais responde)
const ORDEM = {
  casa: ['atelier', 'essencial', 'editorial', 'mosaico'],
  maos: ['essencial', 'editorial', 'atelier', 'mosaico'],
  energia: ['mosaico', 'atelier', 'essencial', 'editorial'],
};
export const FAMILIAS_DAS_PROPOSTAS = ORDEM.maos;

// As famílias com padrões gerados a partir da semente: só nelas "Outro padrão" muda alguma coisa
export const COM_PADRAO = ['editorial', 'atelier', 'mosaico'];

// Os tons de cada gosto de cor, em graus de OKLCH: a semente tira um tom do intervalo
const TONS = { quentes: [20, 75], frias: [195, 265], natureza: [105, 165] };
const ESTRATEGIAS = ['analoga', 'complementar', 'neutra'];
// O ângulo de ouro: cada passo cai longe dos anteriores, por isso "Outra cor" nunca repete uma cor já vista
const ANGULO_DE_OURO = 137.508;
// Os acentos de duas propostas têm de estar pelo menos a esta distância (OKLab) para se distinguirem à primeira vista
const DISTANCIA_MINIMA = 0.1;

const arredondar = (n) => Math.round(n * 10) / 10;

/** A cor base: a das fotografias (corBase de fotografia.js) ou a do gosto; sem nenhuma, uma tirada da semente */
export function corDoGosto({ cores = '', corDasFotografias = null } = {}, semente = '', ronda = 0) {
  const aleatorio = gerador(`${semente}|cor|${ronda}`);
  if (cores === 'fotografias' && corDasFotografias) return { matiz: tom(corDasFotografias.matiz), croma: Math.min(0.2, Math.max(0.05, corDasFotografias.croma)) };
  const intervalo = TONS[cores];
  if (intervalo) return { matiz: arredondar(intervalo[0] + aleatorio() * (intervalo[1] - intervalo[0])), croma: 0.1 };
  return { matiz: arredondar(aleatorio() * 360), croma: 0.1 };
}

/**
 * As três propostas. gosto: { sentir, cores, intensidade, corDasFotografias }; inicio: 'retrato', 'sala' ou
 * 'tipografico' (o que as fotografias permitem); ronda: quantas vezes se pediu "Ver outras três".
 * Devolve três identidades { familia, semente, matiz, croma, estrategia, intensidade, variantes }.
 */
export function propostasPara({ semente, gosto = {}, inicio = 'tipografico', ronda = 0 }) {
  const ordem = ORDEM[gosto.sentir] ?? ORDEM.maos;
  const base = corDoGosto(gosto, semente, ronda);
  const intensidade = gosto.intensidade === 'viva' ? 'viva' : 'suave';
  const propostas = [];
  for (let i = 0; i < 3; i++) {
    const proposta = {
      familia: ordem[(ronda * 3 + i) % ordem.length],
      semente: `${semente}-${ronda}${i}`.slice(0, 40),
      matiz: base.matiz,
      croma: base.croma,
      estrategia: ESTRATEGIAS[(i + ronda) % ESTRATEGIAS.length],
      intensidade,
      variantes: { inicio },
    };
    // Cada acento bem diferente dos das propostas anteriores: se ficar perto, roda o tom (no máximo 8 vezes)
    for (let tentativa = 1; tentativa <= 8 && propostas.some((outra) => distancia(acentoDe(outra), acentoDe(proposta)) < DISTANCIA_MINIMA); tentativa++) {
      proposta.matiz = arredondar(tom(base.matiz + tentativa * 47));
    }
    propostas.push(proposta);
  }
  return propostas;
}

const acentoDe = (identidade) => paletaDe(identidade).cores.acento;

/** "Outra cor": a mesma proposta com o tom seguinte (n: quantas vezes já se pediu) */
export const outraCor = (proposta, n = 1) => ({ ...proposta, matiz: arredondar(tom(proposta.matiz + ANGULO_DE_OURO * n)) });

/** "Outro padrão": a mesma proposta com outra semente (as ondas, as formas e os azulejos mudam; as cores não) */
export const outroPadrao = (proposta, n = 1) => ({ ...proposta, semente: `${proposta.semente.replace(/-p\d+$/, '').slice(0, 34)}-p${n}` });

/** Uma semente nova, ao abrir o /comecar (só letras, algarismos e hífenes, como pede normalizarIdentidade) */
export const sementeNova = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
