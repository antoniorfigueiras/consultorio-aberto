// As propostas do /comecar: três identidades bem diferentes para a mesma pessoa, cada uma noutra família e com outra
// estratégia de cor, a partir do gosto (o que as pessoas devem sentir, que cores, suaves ou vivas) e da cor das
// fotografias. "Outra cor" e "Outro padrão" mudam só uma proposta; "Ver outras três" passa à ronda seguinte. O mesmo
// gosto e a mesma semente dão sempre as mesmas propostas. Corre no browser e no servidor (o servidor volta a validar a
// escolhida: identidade/index.js, normalizarIdentidade).
import { PROFISSAO_PREDEFINIDA, PROFISSOES } from '../../pedido/profissao.js';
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

// As famílias para todos, pela ordem em que respondem a cada sentir (a primeira é a que mais responde). O Caderno vem logo
// a seguir ao Atelier no "Em casa", em segundo plano no "Com energia" e no fim do "Em boas mãos" (decidido a 9/11/2026)
const ORDEM = {
  casa: ['atelier', 'caderno', 'essencial', 'editorial', 'mosaico'],
  maos: ['essencial', 'editorial', 'atelier', 'mosaico', 'caderno'],
  energia: ['mosaico', 'caderno', 'atelier', 'essencial', 'editorial'],
};
export const FAMILIAS_PARA_TODOS = ORDEM.maos;

// As famílias exclusivas de cada profissão que já estão no motor (pesquisa/08, «Famílias exclusivas de cada profissão»:
// até três por profissão, só dela). Hoje só a Sala, na psicologia; as outras da lista (o Jardim e o Horizonte na
// psicologia; a Mesa, a Horta e o Mercado na nutrição; o Movimento, o Passo e a Água na fisioterapia; o Som, as Letras e a
// Conversa na terapia da fala) entram aqui quando passarem para o motor, pela ordem em que devem aparecer nas propostas.
export const EXCLUSIVAS = { psicologia: ['sala'] };
const PROFISSAO_DA_FAMILIA = Object.fromEntries(Object.entries(EXCLUSIVAS).flatMap(([profissao, familias]) => familias.map((familia) => [familia, profissao])));
/** A profissão de uma família exclusiva ('' numa família para todos) */
export const profissaoDaFamilia = (familia) => PROFISSAO_DA_FAMILIA[familia] ?? '';
// Todas as que se podem escolher (as para todos e as exclusivas), para validar a escolhida
export const FAMILIAS_DAS_PROPOSTAS = [...FAMILIAS_PARA_TODOS, ...Object.keys(PROFISSAO_DA_FAMILIA)];

/**
 * As profissões de um site, ou das respostas do /comecar: a de quem trabalha sozinho ou, numa clínica, as da equipa
 * (cada pessoa com a sua; sem ela, a da clínica), como lib/sites/modelo.js (profissoesDoSite). Sem profissão, a
 * predefinida, como lib/pedido/campos.js (PREDEFINICOES).
 */
export function profissoesDe(dados = {}) {
  const principal = dados?.profissao || PROFISSAO_PREDEFINIDA;
  const daEquipa = dados?.tipo === 'clinica' && Array.isArray(dados.equipa) ? dados.equipa.map((membro) => membro?.profissao || principal) : [];
  return [...new Set(daEquipa.length ? daEquipa : [principal])];
}

/** As famílias exclusivas para um site com estas profissões: as da profissão, se forem todas a mesma; com várias, nenhuma */
export function exclusivasPara(profissoes = []) {
  const unicas = [...new Set(profissoes.filter(Boolean))];
  return unicas.length === 1 ? (EXCLUSIVAS[unicas[0]] ?? []) : [];
}

/** Se uma família serve um site com estas profissões: as para todos servem sempre; uma exclusiva, só a sua profissão */
export const familiaServe = (familia, profissoes) => !profissaoDaFamilia(familia) || exclusivasPara(profissoes).includes(familia);

/** As famílias de «O aspeto do site» (painel e app): as da profissão primeiro, e depois as para todos */
export const familiasPara = (profissoes) => [...exclusivasPara(profissoes), ...FAMILIAS_PARA_TODOS];

/** A nota de uma família exclusiva nos cartões («Feita para a psicologia»); '' numa família para todos */
export function feitaPara(familia) {
  const profissao = PROFISSOES[profissaoDaFamilia(familia)];
  return profissao ? `Feita para a ${profissao.nome.toLowerCase()}` : '';
}

/**
 * Quem trabalha com crianças (no "Para quem") ou na terapia da fala: o Caderno, pensado para crianças e famílias, ganha
 * peso nas propostas. respostas: as do /comecar ({ paraQuem, profissao }).
 */
export const comCriancas = ({ paraQuem = [], profissao = '' } = {}) =>
  profissao === 'terapia-da-fala' || (Array.isArray(paraQuem) && paraQuem.some((grupo) => /crian|infan|beb[eé]|pedi[aá]tr/i.test(String(grupo))));

/** A ordem das famílias de um sentir; com crianças, o Caderno sobe duas posições (no máximo, até ao primeiro lugar) */
export function ordemDasFamilias(sentir, { criancas = false } = {}) {
  const ordem = [...(ORDEM[sentir] ?? ORDEM.maos)];
  const lugar = ordem.indexOf('caderno');
  if (!criancas || lugar < 0) return ordem;
  ordem.splice(lugar, 1);
  ordem.splice(Math.max(0, lugar - 2), 0, 'caderno');
  return ordem;
}

// Como cada família se apresenta nas propostas: o nome, três palavras e a letra dos títulos (as @font-face estão no
// globals.css, com os ficheiros dos sites). Só nas que têm padrão (gerado a partir da semente) há "Outro padrão".
export const APRESENTACAO = {
  editorial: { titulo: 'Editorial', palavras: ['Revista', 'Serena', 'Elegante'], letra: "'Proposta Newsreader', Georgia, serif", padrao: true },
  atelier: { titulo: 'Atelier', palavras: ['Acolhedora', 'Calorosa', 'Próxima'], letra: "'Proposta Fraunces', Georgia, serif", padrao: true },
  mosaico: { titulo: 'Mosaico', palavras: ['Viva', 'Geométrica', 'Alegre'], letra: "'Proposta Bricolage', system-ui, sans-serif", padrao: true },
  essencial: { titulo: 'Essencial', palavras: ['Clara', 'Simples', 'Profissional'], letra: "'Proposta Figtree', system-ui, sans-serif", padrao: false },
  caderno: { titulo: 'Caderno', palavras: ['Cuidada', 'Familiar', 'Organizada'], letra: "'Proposta Fredoka', system-ui, sans-serif", padrao: true },
  sala: { titulo: 'Sala', palavras: ['Serena', 'Acolhedora', 'Discreta'], letra: "'Proposta Spectral', Georgia, serif", padrao: false },
};

// Os tons de cada gosto de cor, em graus de OKLCH: a semente tira um tom do intervalo
export const TONS = { quentes: [15, 85], frias: [190, 270], natureza: [100, 170] };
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
 * 'tipografico' (o que as fotografias permitem); ronda: quantas vezes se pediu "Ver outras três"; criancas: se trabalha
 * com crianças ou é terapeuta da fala (comCriancas); profissoes: as do site (profissoesDe). Sem profissões (a página
 * principal, que não as sabe), só as famílias para todos.
 * As famílias da profissão vêm primeiro, quando o site é todo de uma profissão que as tem (hoje, a Sala na psicologia), e
 * as outras propostas vêm das famílias para todos, pelo gosto; "Ver outras três" continua pela mesma lista.
 * Devolve três identidades { familia, semente, matiz, croma, estrategia, intensidade, variantes }.
 */
export function propostasPara({ semente, gosto = {}, inicio = 'tipografico', ronda = 0, criancas = false, profissoes = [] }) {
  const ordem = [...exclusivasPara(profissoes), ...ordemDasFamilias(gosto.sentir, { criancas })];
  const base = corDoGosto(gosto, semente, ronda);
  const intensidade = gosto.intensidade === 'viva' ? 'viva' : 'suave';
  // Com cores quentes, frias ou da natureza, as três ficam nesses tons, espalhadas pelo intervalo e sem acento do lado
  // oposto (o complementar). Num intervalo estreito, os acentos ficam mais perto: a família já os distingue.
  const intervalo = TONS[gosto.cores];
  const estrategias = intervalo ? ['analoga', 'neutra', 'analoga'] : ESTRATEGIAS;
  // No intervalo: perto do início, a meio e perto do fim (a semente afasta-as um pouco das pontas)
  const afastamento = intervalo ? gerador(`${semente}|tons|${ronda}`)() * 0.12 : 0;
  const tomNoIntervalo = (i) => arredondar(intervalo[0] + (intervalo[1] - intervalo[0]) * [afastamento, 0.5, 1 - afastamento][(i + ronda) % 3]);
  const propostas = [];
  for (let i = 0; i < 3; i++) {
    const proposta = {
      familia: ordem[(ronda * 3 + i) % ordem.length],
      semente: `${semente}-${ronda}${i}`.slice(0, 40),
      matiz: intervalo ? tomNoIntervalo(i) : base.matiz,
      croma: base.croma,
      estrategia: estrategias[(i + ronda) % estrategias.length],
      intensidade,
      variantes: { inicio },
    };
    // Fora de um intervalo, cada acento bem diferente dos das propostas anteriores: se ficar perto, roda o tom (no
    // máximo 8 vezes)
    for (let tentativa = 1; !intervalo && tentativa <= 8 && propostas.some((outra) => distancia(acentoDe(outra), acentoDe(proposta)) < DISTANCIA_MINIMA); tentativa++) {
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
