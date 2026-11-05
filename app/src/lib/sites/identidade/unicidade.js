// Nunca dois sites iguais na mesma cidade. A assinatura de um site é a família, a abertura (o retrato, a sala ou o
// monograma), a estratégia de cor e a intensidade; dois sites com a mesma assinatura precisam de tons bem afastados
// (TOM_NA_CIDADE). Em qualquer cidade, a mesma assinatura com o tom quase igual (TOM_EM_QUALQUER_LADO) também conta:
// pareciam o mesmo site com outro nome. Antes de mostrar as propostas do /comecar, a identidade desvia-se para a livre
// mais parecida com a escolhida: primeiro o tom, aos poucos (para continuar perto do gosto da pessoa), depois a outra
// intensidade e só no fim outra estratégia. A família e a abertura nunca mudam (são escolhas da pessoa). Com 300 sites
// na mesma cidade, nenhum fica igual a outro (o teste unicidade). Corre no browser e no servidor. ocupadas:
// [{ identidade, cidade }] dos outros sites (publicados ou por rever), sem os da própria pessoa.
import { tom } from './cor.js';

export const TOM_NA_CIDADE = 24;
export const TOM_EM_QUALQUER_LADO = 4;

const arredondar = (n) => Math.round(n * 10) / 10;
// A distância entre dois tons, na roda das cores (0 a 180)
export const distanciaDeTom = (a, b) => {
  const d = Math.abs(tom(a) - tom(b)) % 360;
  return d > 180 ? 360 - d : d;
};

const mesmaCidade = (a, b) => Boolean(a && b) && a.trim().toLowerCase() === b.trim().toLowerCase();
const mesmaAssinatura = (a, b) =>
  a.familia === b.familia && (a.variantes?.inicio ?? '') === (b.variantes?.inicio ?? '') && a.estrategia === b.estrategia && a.intensidade === b.intensidade;

/**
 * Os sites com que esta identidade se confunde: a mesma assinatura e o tom a menos de TOM_NA_CIDADE na mesma cidade (ou
 * a menos de TOM_EM_QUALQUER_LADO, noutra). Devolve a lista das ocupadas em conflito (vazia, se está livre).
 */
export function conflitos(identidade, cidade, ocupadas = []) {
  return ocupadas.filter(({ identidade: outra, cidade: daOutra }) => {
    if (!outra || !mesmaAssinatura(identidade, outra)) return false;
    const distancia = distanciaDeTom(identidade.matiz, outra.matiz);
    return distancia < TOM_EM_QUALQUER_LADO || (mesmaCidade(cidade, daOutra) && distancia < TOM_NA_CIDADE);
  });
}

// As alternativas de uma identidade, da que menos muda à que mais muda: o custo é o desvio do tom em graus, mais 40 por
// mudar a intensidade e 70 (ou 80) por mudar a estratégia. O tom anda de 4 em 4 graus, para os lados.
const OUTRA_INTENSIDADE = { suave: 'viva', viva: 'suave' };
const OUTRAS_ESTRATEGIAS = { analoga: ['neutra', 'complementar'], neutra: ['analoga', 'complementar'], complementar: ['analoga', 'neutra'] };
function alternativas({ estrategia, intensidade }) {
  const combinacoes = [
    [estrategia, intensidade, 0],
    [estrategia, OUTRA_INTENSIDADE[intensidade] ?? intensidade, 40],
    ...(OUTRAS_ESTRATEGIAS[estrategia] ?? []).flatMap((outra, i) => [
      [outra, intensidade, 70 + i * 10],
      [outra, OUTRA_INTENSIDADE[intensidade] ?? intensidade, 110 + i * 10],
    ]),
  ];
  const lista = [];
  for (const [comEstrategia, comIntensidade, custo] of combinacoes) {
    for (let desvio = 0; desvio <= 180; desvio += 4) {
      for (const lado of desvio ? [1, -1] : [1]) lista.push({ custo: custo + desvio, estrategia: comEstrategia, intensidade: comIntensidade, desvio: lado * desvio });
    }
  }
  return lista.sort((a, b) => a.custo - b.custo);
}

/**
 * A identidade livre mais parecida com esta: a própria, se não se confunde com nenhuma; senão, a alternativa que menos
 * muda (alternativas). A família, a abertura e a semente ficam. Se tudo estiver ocupado, fica a própria (e o painel
 * e a app avisam: AspetoDoSite.js).
 */
export function desviar(identidade, cidade, ocupadas = []) {
  if (!conflitos(identidade, cidade, ocupadas).length) return identidade;
  // Só contam as da mesma família e abertura (as outras nunca se confundem com esta): a procura fica muito mais curta
  const relevantes = ocupadas.filter(({ identidade: outra }) => outra?.familia === identidade.familia && (outra.variantes?.inicio ?? '') === (identidade.variantes?.inicio ?? ''));
  for (const alternativa of alternativas(identidade)) {
    const candidata = { ...identidade, estrategia: alternativa.estrategia, intensidade: alternativa.intensidade, matiz: arredondar(tom(identidade.matiz + alternativa.desvio)) };
    if (!conflitos(candidata, cidade, relevantes).length) return candidata;
  }
  return identidade;
}

/**
 * As três propostas livres: cada uma desviada das ocupadas e das anteriores (para as três continuarem diferentes entre
 * si; como são de famílias diferentes, raramente se tocam).
 */
export function propostasLivres(propostas, cidade, ocupadas = []) {
  const livres = [];
  for (const proposta of propostas) livres.push(desviar(proposta, cidade, [...ocupadas, ...livres.map((outra) => ({ identidade: outra, cidade }))]));
  return livres;
}
