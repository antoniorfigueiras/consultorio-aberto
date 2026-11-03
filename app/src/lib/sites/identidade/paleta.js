// A paleta de cada site: as cores de cada papel (fundo, texto, acento, blocos…), geradas a partir do tom e do croma
// da fotografia da pessoa (ou do gosto dela), com as regras da família, e com o contraste da WCAG garantido em cada
// par que leva texto. Corre no browser e no servidor.
import { contraste, luzComContraste, oklchParaHex, tom } from './cor.js';

// Os mínimos de contraste: texto normal, corpo do texto (mais exigente), títulos grandes, ícones e o anel do foco
export const MINIMOS = { texto: 4.6, corpo: 7, grande: 3.1, icone: 3.1 };

// O tom do acento a partir do tom base, por estratégia: na mesma família de cor, do lado oposto, ou quase neutro
// (fundo sem cor e um acento vivo)
const TOM_DO_ACENTO = { analoga: 0, complementar: 180, neutra: 0 };

// Cada família: o fundo, as superfícies e o texto (tom fixo ou o da pessoa, croma e luz preferida), e o croma do acento
// em suave e em viva. "base" usa o tom da pessoa; um número é um tom fixo (as areias do Atelier, por exemplo).
const FAMILIAS = {
  editorial: {
    fundo: { tom: 'base', croma: [0.006, 0.014, 0.022], luz: 0.972 },
    superficie: { tom: 'base', croma: [0.008, 0.018, 0.028], luz: 0.945 },
    superficieForte: { tom: 'base', croma: [0.01, 0.022, 0.034], luz: 0.905 },
    texto: { tom: 'base', croma: 0.025, luz: 0.22 },
    textoSuave: { tom: 'base', croma: 0.02, luz: 0.42 },
    acento: { suave: 0.11, viva: 0.15, neutra: 0.16 },
    blocoEscuro: { tom: 'base', croma: 0.03, luz: 0.24 },
  },
  atelier: {
    fundo: { tom: 75, croma: [0.012, 0.026, 0.034], luz: 0.955 },
    superficie: { tom: 62, croma: [0.016, 0.032, 0.04], luz: 0.925 },
    superficieForte: { tom: 45, croma: [0.02, 0.045, 0.055], luz: 0.875 },
    texto: { tom: 45, croma: 0.03, luz: 0.24 },
    textoSuave: { tom: 50, croma: 0.025, luz: 0.42 },
    acento: { suave: 0.1, viva: 0.14, neutra: 0.13 },
    blocoEscuro: { tom: 40, croma: 0.06, luz: 0.3 },
  },
  mosaico: {
    fundo: { tom: 'base', croma: [0.004, 0.006, 0.008], luz: 0.975 },
    superficie: { tom: 'base', croma: [0.006, 0.01, 0.012], luz: 0.95 },
    superficieForte: { tom: 'base', croma: [0.01, 0.015, 0.02], luz: 0.9 },
    texto: { tom: 'base', croma: 0.03, luz: 0.2 },
    textoSuave: { tom: 'base', croma: 0.025, luz: 0.42 },
    acento: { suave: 0.13, viva: 0.17, neutra: 0.17 },
    // O segundo bloco de cor: claro, num tom ao lado (análoga), oposto (complementar) ou a 120° (neutra)
    segundoBloco: { analoga: 40, complementar: 180, neutra: 120, croma: 0.09, luz: 0.86 },
    blocoEscuro: { tom: 'base+220', croma: 0.07, luz: 0.3 },
  },
  // A Essencial: branco quase puro, cinzentos com um toque do tom da pessoa e um acento sério (como num site de saúde)
  essencial: {
    fundo: { tom: 'base', croma: [0.002, 0.004, 0.006], luz: 0.99 },
    superficie: { tom: 'base', croma: [0.006, 0.01, 0.014], luz: 0.965 },
    superficieForte: { tom: 'base', croma: [0.01, 0.018, 0.024], luz: 0.925 },
    texto: { tom: 'base', croma: 0.03, luz: 0.22 },
    textoSuave: { tom: 'base', croma: 0.02, luz: 0.45 },
    acento: { suave: 0.11, viva: 0.15, neutra: 0.14 },
    blocoEscuro: { tom: 'base', croma: 0.05, luz: 0.27 },
  },
};

export const FAMILIAS_COM_PALETA = Object.keys(FAMILIAS);

const tomDe = (definicao, base) => {
  if (definicao === 'base') return base;
  if (typeof definicao === 'string' && definicao.startsWith('base+')) return tom(base + Number(definicao.slice(5)));
  return definicao;
};

// O croma do fundo e das superfícies: quase nada na estratégia neutra, mais na viva
const cromaDe = (lista, estrategia, intensidade) => (Array.isArray(lista) ? lista[estrategia === 'neutra' ? 0 : intensidade === 'viva' ? 2 : 1] : lista);

// Os amarelos e os verdes-limão só ficam bonitos claros: aí o texto por cima é escuro, e não branco
const acentoClaroPorNatureza = (h) => h >= 70 && h <= 125;

/**
 * As cores de um site. identidade: { familia, matiz (0–360), croma (0–0,37, da fotografia), estrategia ('analoga' |
 * 'complementar' | 'neutra'), intensidade ('suave' | 'viva') }. Devolve { cores, pares, ok }: cores são hexadecimais
 * por papel; pares, os pares que levam texto ou ícones, com o contraste e o mínimo (para os testes e para o painel).
 */
export function paletaDe({ familia, matiz = 30, croma = 0.1, estrategia = 'analoga', intensidade = 'suave' }) {
  const perfil = FAMILIAS[familia] ?? FAMILIAS.editorial;
  const base = tom(Number(matiz) || 0);
  const viva = intensidade === 'viva';
  const cores = {};
  const fixa = (nome, definicao) => {
    cores[nome] = oklchParaHex([definicao.luz, cromaDe(definicao.croma, estrategia, intensidade), tomDe(definicao.tom, base)]);
  };

  // Fundo e superfícies: as luzes estão escolhidas para o texto escuro passar sempre
  fixa('fundo', perfil.fundo);
  fixa('superficie', perfil.superficie);
  fixa('superficieForte', perfil.superficieForte);
  const fundos = [cores.fundo, cores.superficie];

  // O texto: o corpo com 7:1 no fundo e nas superfícies, e pelo menos 4,6:1 na superfície forte
  const texto = perfil.texto;
  cores.texto = luzComContraste({
    C: texto.croma,
    h: tomDe(texto.tom, base),
    contra: fundos,
    minimo: MINIMOS.corpo,
    preferida: texto.luz,
    max: 0.4,
  }).hex;
  if (contraste(cores.texto, cores.superficieForte) < MINIMOS.texto) cores.superficieForte = cores.superficie;
  const todosOsFundos = [...fundos, cores.superficieForte];
  cores.textoSuave = luzComContraste({
    C: perfil.textoSuave.croma,
    h: tomDe(perfil.textoSuave.tom, base),
    contra: todosOsFundos,
    minimo: MINIMOS.texto,
    preferida: perfil.textoSuave.luz,
    max: 0.55,
  }).hex;

  // O acento: o tom da pessoa (ou o oposto), com o croma da família, limitado pelo da fotografia na estratégia análoga
  const tomAcento = tom(base + TOM_DO_ACENTO[estrategia]);
  const cromaFamilia = estrategia === 'neutra' ? perfil.acento.neutra : viva ? perfil.acento.viva : perfil.acento.suave;
  const cromaAcento = estrategia === 'analoga' ? Math.min(cromaFamilia, Math.max(0.07, Number(croma) * 1.3)) : cromaFamilia;
  if (acentoClaroPorNatureza(tomAcento)) {
    // Acento claro com texto escuro por cima
    cores.acento = luzComContraste({ C: cromaAcento, h: tomAcento, contra: [cores.texto], minimo: MINIMOS.texto, preferida: 0.84, min: 0.72, max: 0.95 }).hex;
    cores.sobreAcento = cores.texto;
  } else {
    cores.acento = luzComContraste({ C: cromaAcento, h: tomAcento, contra: ['#FFFFFF'], minimo: MINIMOS.texto, preferida: 0.52, min: 0.3, max: 0.62 }).hex;
    cores.sobreAcento = '#FFFFFF';
  }

  // O acento como texto (ligações, números, pequenos títulos), com 4,6:1 em todos os fundos
  cores.acentoTexto = luzComContraste({
    C: Math.min(cromaAcento, 0.14),
    h: tomAcento,
    contra: todosOsFundos,
    minimo: MINIMOS.texto,
    preferida: 0.46,
    max: 0.6,
  }).hex;
  // O acento claro (fundos de etiquetas e realces), com o texto normal por cima
  cores.acentoClaro = luzComContraste({ C: 0.045, h: tomAcento, contra: [cores.texto], minimo: MINIMOS.corpo, preferida: 0.92, min: 0.85 }).hex;
  cores.sobreAcentoClaro = cores.texto;

  // Ícones, foco e linhas
  cores.icone = cores.acentoTexto;
  cores.foco = luzComContraste({ C: Math.min(cromaAcento, 0.15), h: tomAcento, contra: fundos, minimo: MINIMOS.icone, preferida: 0.55, max: 0.7 }).hex;
  cores.linha = oklchParaHex([0.86, 0.02, tomDe(texto.tom, base)]);

  // Os blocos de cor (o Mosaico vive deles; nas outras famílias são o acento, a superfície forte e um escuro)
  cores.bloco1 = cores.acento;
  cores.sobreBloco1 = cores.sobreAcento;
  if (perfil.segundoBloco) {
    const segundo = perfil.segundoBloco;
    const tomSegundo = tom(base + segundo[estrategia]);
    cores.bloco2 = luzComContraste({ C: segundo.croma, h: tomSegundo, contra: [cores.texto], minimo: MINIMOS.corpo, preferida: segundo.luz, min: 0.78 }).hex;
  } else {
    cores.bloco2 = cores.superficieForte;
  }
  cores.sobreBloco2 = cores.texto;
  const escuro = perfil.blocoEscuro;
  cores.bloco3 = luzComContraste({ C: escuro.croma, h: tomDe(escuro.tom, base), contra: [cores.fundo], minimo: MINIMOS.corpo, preferida: escuro.luz, max: 0.4 }).hex;
  cores.sobreBloco3 = cores.fundo;

  // As cores dos padrões (decorativos, escondidos dos leitores de ecrã: sem mínimo de contraste)
  cores.padrao1 = cores.acento;
  cores.padrao2 = perfil.segundoBloco ? cores.bloco2 : oklchParaHex([0.84, 0.05, tomAcento]);
  cores.padrao3 = perfil.segundoBloco ? cores.bloco3 : oklchParaHex([0.8, 0.06, tomDe(escuro.tom, base)]);

  // As vagas: um ponto ao lado do texto (que diz o estado), com 3,1:1 no fundo
  const ponto = (h, C, preferida) => luzComContraste({ C, h, contra: fundos, minimo: MINIMOS.icone, preferida, max: 0.7 }).hex;
  cores.vagasSim = ponto(150, 0.13, 0.55);
  cores.vagasPoucas = ponto(65, 0.14, 0.62);
  cores.vagasNao = ponto(tomDe(texto.tom, base), 0.015, 0.55);

  const pares = [
    ...fundos.map((fundo, i) => ['texto', i ? 'superficie' : 'fundo', MINIMOS.corpo, fundo]),
    ['texto', 'superficieForte', MINIMOS.texto, cores.superficieForte],
    ...todosOsFundos.map((fundo, i) => ['textoSuave', ['fundo', 'superficie', 'superficieForte'][i], MINIMOS.texto, fundo]),
    ...todosOsFundos.map((fundo, i) => ['acentoTexto', ['fundo', 'superficie', 'superficieForte'][i], MINIMOS.texto, fundo]),
    ['sobreAcento', 'acento', MINIMOS.texto, cores.acento],
    ['sobreAcentoClaro', 'acentoClaro', MINIMOS.texto, cores.acentoClaro],
    ['sobreBloco1', 'bloco1', MINIMOS.texto, cores.bloco1],
    ['sobreBloco2', 'bloco2', MINIMOS.texto, cores.bloco2],
    ['sobreBloco3', 'bloco3', MINIMOS.texto, cores.bloco3],
    ...fundos.map((fundo, i) => ['foco', i ? 'superficie' : 'fundo', MINIMOS.icone, fundo]),
    ...['vagasSim', 'vagasPoucas', 'vagasNao'].map((ponto) => [ponto, 'fundo', MINIMOS.icone, cores.fundo]),
  ].map(([frente, fundo, minimo, hexFundo]) => ({ frente, fundo, minimo, contraste: contraste(cores[frente], hexFundo) }));

  return { cores, pares, ok: pares.every((par) => par.contraste >= par.minimo) };
}

// O nome de cada variável de CSS: textoSuave → --texto-suave
const variavel = (nome) => `--${nome.replace(/([A-Z0-9])/g, (letra) => `-${letra.toLowerCase()}`)}`;

/** As cores como variáveis de CSS, para o <style id="identidade"> de cada página */
export const cssDaPaleta = (cores) => `:root{${Object.entries(cores).map(([nome, hex]) => `${variavel(nome)}:${hex}`).join(';')}}`;
