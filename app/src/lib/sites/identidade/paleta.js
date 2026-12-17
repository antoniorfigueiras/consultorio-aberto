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
  // O Caderno: o papel creme e as notas brancas, a tinta escura no tom da pessoa e a caneta (o acento, as ligações e a
  // letra à mão) também. Os objetos colados no caderno têm cores fixas, porque são a cara da família (PAPEIS_DO_CADERNO).
  caderno: {
    fundo: { tom: 95, croma: [0.006, 0.01, 0.013], luz: 0.993 },
    superficie: { tom: 95, croma: 0, luz: 1 },
    superficieForte: { tom: 80, croma: [0.012, 0.016, 0.02], luz: 0.925 },
    texto: { tom: 'base', croma: 0.045, luz: 0.26 },
    textoSuave: { tom: 'base', croma: 0.035, luz: 0.43 },
    acento: { suave: 0.12, viva: 0.16, neutra: 0.15 },
    blocoEscuro: { tom: 'base', croma: 0.05, luz: 0.28 },
    fixas: 'caderno',
  },
  // A Sala (só na psicologia): a areia da parede, o papel das placas, o chão do rodapé e a tinta castanha ficam fixos,
  // como na maquete; o acento (o botão, as ligações, a primeira lombada) é o de cada site. O latão, a madeira, as
  // lombadas e as luzes da janela também são fixos (PECAS_DA_SALA).
  sala: {
    fundo: { tom: 78, croma: 0.018, luz: 0.928 },
    superficie: { tom: 85, croma: 0.006, luz: 0.986 },
    superficieForte: { tom: 78, croma: 0.028, luz: 0.887 },
    texto: { tom: 62, croma: 0.013, luz: 0.27 },
    textoSuave: { tom: 62, croma: 0.02, luz: 0.44 },
    acento: { suave: 0.11, viva: 0.15, neutra: 0.13 },
    blocoEscuro: { tom: 58, croma: 0.035, luz: 0.32 },
    fixas: 'sala',
  },
  // As três sóbrias da psicologia (17/12/2026): o acento é sempre escuro (nunca um amarelo com letra escura por cima).
  // A Lado: cinzento claro, notas brancas e um azul-noite (ou o tom da pessoa) no bloco do retrato
  lado: {
    fundo: { tom: 'base', croma: [0.003, 0.006, 0.01], luz: 0.966 },
    superficie: { tom: 'base', croma: 0, luz: 1 },
    superficieForte: { tom: 'base', croma: [0.008, 0.016, 0.024], luz: 0.915 },
    texto: { tom: 'base', croma: 0.035, luz: 0.26 },
    textoSuave: { tom: 'base', croma: 0.03, luz: 0.43 },
    acento: { suave: 0.085, viva: 0.13, neutra: 0.12, luz: 0.36 },
    blocoEscuro: { tom: 'base', croma: 0.065, luz: 0.29 },
  },
  // A Tarde: a página tem a cor da parede da sala (o tom da fotografia), e o verde-folha (ou o tom oposto) marca a consulta
  tarde: {
    fundo: { tom: 'base', croma: [0.02, 0.037, 0.052], luz: 0.75 },
    superficie: { tom: 'base', croma: [0.01, 0.019, 0.028], luz: 0.895 },
    superficieForte: { tom: 'base', croma: [0.014, 0.026, 0.036], luz: 0.83 },
    texto: { tom: 'base', croma: 0.03, luz: 0.22 },
    textoSuave: { tom: 'base', croma: 0.03, luz: 0.34 },
    acento: { suave: 0.032, viva: 0.06, neutra: 0.045, luz: 0.31, tom: { analoga: 95, complementar: 180, neutra: 0 } },
    blocoEscuro: { tom: 'acento', croma: 0.03, luz: 0.3 },
    linha: 0.6,
  },
  // A Índice: branco, um bloco escuro no topo e a lista das consultas num tom de água
  indice: {
    fundo: { tom: 'base', croma: 0, luz: 1 },
    superficie: { tom: 'base', croma: [0.008, 0.013, 0.02], luz: 0.925 },
    superficieForte: { tom: 'base', croma: [0.012, 0.02, 0.03], luz: 0.885 },
    texto: { tom: 'base', croma: 0.03, luz: 0.26 },
    textoSuave: { tom: 'base', croma: 0.03, luz: 0.43 },
    acento: { suave: 0.12, viva: 0.15, neutra: 0.13, luz: 0.46 },
    blocoEscuro: { tom: 'base', croma: 0.05, luz: 0.37 },
  },
};

/**
 * As cores fixas do Caderno (pesquisa/maquetes-familias/caderno.md): os papéis que levam texto (os post-its, o marcador,
 * os separadores e as cartolinas) e os que só enfeitam (o quadriculado, a margem, a cortiça, o pionés, a espiral, a
 * fita-cola). Vão para o :root como as outras, para o CSS da família só usar variáveis, e o contraste do texto e da
 * caneta em cada papel com texto é garantido aqui, em todos os tons (o teste identidade verifica os pares).
 */
export const PAPEIS_DO_CADERNO = {
  // Com texto por cima
  postIt: '#FFE680',
  postItRosa: '#FFD3DE',
  marcador: '#EEFB76',
  separador1: '#FFE07A',
  separador2: '#FFC8D5',
  separador3: '#BDE5D6',
  separador4: '#CBD7F6',
  separador5: '#F8D2AF',
  cartolina1: '#D4E8F3',
  cartolina2: '#FCDCCB',
  cartolina3: '#DDEFCB',
  // Só a enfeitar, sem texto por cima
  quadricula: '#E6EDF6',
  margem: '#E1675C',
  pauta: '#DCE5F1',
  dobra: '#E6DFCF',
  corte: '#8E9AAD',
  clip: '#6B7689',
  fita: '#E4D3A8',
  cortica: '#C99D6D',
  corticaPonto: '#AF8357',
  corticaClara: '#DBB78D',
  moldura: '#8B6744',
  molduraEscura: '#6E5034',
  alfinete: '#CF4A42',
  alfineteBrilho: '#F4A39B',
  argola: '#A3ACBB',
  furo: '#3B4257',
};
// Os papéis do Caderno com texto: o texto escuro lê-se em todos; a caneta (o acento como texto, a letra à mão), o foco e
// o ponto das vagas, nos dois post-its
const PAPEIS_COM_TEXTO = ['postIt', 'postItRosa', 'marcador', 'separador1', 'separador2', 'separador3', 'separador4', 'separador5', 'cartolina1', 'cartolina2', 'cartolina3'];
const PAPEIS_COM_CANETA = ['postIt', 'postItRosa'];

/**
 * As peças fixas da Sala (pesquisa/maquetes-familias/sala.md, «A paleta e os contrastes»): o latão da placa, as lombadas
 * da estante, o traço dos desenhos, a madeira, a folha da porta, o balcão e as luzes da janela. Vão para o :root como as
 * do Caderno, e o contraste de cada peça com texto é garantido aqui (o teste identidade verifica os pares). A primeira
 * lombada é o acento de cada site, no CSS.
 */
export const PECAS_DA_SALA = {
  // Com a tinta por cima: a placa de latão (o nome e o título gravados), as lombadas claras e a folha das cartas abertas
  latao: '#D4BF99',
  lataoClaro: '#E8DCC2',
  lombada2: '#D8C8AC',
  lombada4: '#E7D3C1',
  lombada6: '#CBD1B3',
  luzForte: '#FFF8EB',
  // Com o papel por cima (as lombadas escuras)
  lombada3: '#56653A',
  lombada5: '#6C5949',
  // O traço dos desenhos e dos ícones (3:1 na parede, no papel e no chão)
  traco: '#6F5E4F',
  // Só a enfeitar, sem texto por cima: os contornos, os parafusos, a madeira, a folha da porta, o balcão, o fundo do vão
  // e o sol da janela, da manhã ao fim da tarde (sempre mais claro do que a parede)
  linhaForte: '#A3927C',
  lataoEscuro: '#8C7450',
  madeira: '#A9876A',
  madeiraEscura: '#765A42',
  porta: '#E7DDCF',
  tampo: '#E2D4BF',
  paredeFunda: '#E3D9CA',
  luzManha: '#F9F6EF',
  luzTarde: '#FBEFDD',
};

// As cores fixas de cada família que as tem: as que levam o texto escuro por cima, as que levam a caneta (o acento como
// texto), as que levam o papel (a superfície) e as que levam um traço ou um ícone. O bloco 2 é o que se vê nas amostras
// das propostas (o post-it no Caderno, o latão na Sala).
const FIXAS = {
  caderno: { cores: PAPEIS_DO_CADERNO, comTexto: PAPEIS_COM_TEXTO, comCaneta: PAPEIS_COM_CANETA, comPapel: [], bloco2: 'postIt' },
  sala: { cores: PECAS_DA_SALA, comTexto: ['latao', 'lataoClaro', 'lombada2', 'lombada4', 'lombada6', 'luzForte'], comCaneta: [], comPapel: ['lombada3', 'lombada5'], bloco2: 'latao' },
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
  // As cores fixas do Caderno e da Sala (sem elas, listas vazias e tudo como antes)
  const fixas = FIXAS[perfil.fixas] ?? { cores: {}, comTexto: [], comCaneta: [], comPapel: [] };
  const papeis = fixas.cores;
  const comTexto = fixas.comTexto.map((nome) => papeis[nome]);
  const comCaneta = fixas.comCaneta.map((nome) => papeis[nome]);

  // O texto: o corpo com 7:1 no fundo e nas superfícies (e nas cores fixas com texto), e pelo menos 4,6:1 na superfície forte
  const texto = perfil.texto;
  cores.texto = luzComContraste({
    C: texto.croma,
    h: tomDe(texto.tom, base),
    contra: [...fundos, ...comTexto],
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
  const tomAcento = tom(base + (perfil.acento.tom ?? TOM_DO_ACENTO)[estrategia]);
  const cromaFamilia = estrategia === 'neutra' ? perfil.acento.neutra : viva ? perfil.acento.viva : perfil.acento.suave;
  const cromaAcento = estrategia === 'analoga' ? Math.min(cromaFamilia, Math.max(0.07, Number(croma) * 1.3)) : cromaFamilia;
  if (perfil.acento.luz) {
    // Nas sóbrias, o acento é escuro em todos os tons, com branco por cima
    cores.acento = luzComContraste({ C: cromaAcento, h: tomAcento, contra: ['#FFFFFF'], minimo: MINIMOS.corpo, preferida: perfil.acento.luz, min: 0.24, max: 0.5 }).hex;
    cores.sobreAcento = '#FFFFFF';
  } else if (acentoClaroPorNatureza(tomAcento)) {
    // Acento claro com texto escuro por cima
    cores.acento = luzComContraste({ C: cromaAcento, h: tomAcento, contra: [cores.texto], minimo: MINIMOS.texto, preferida: 0.84, min: 0.72, max: 0.95 }).hex;
    cores.sobreAcento = cores.texto;
  } else {
    cores.acento = luzComContraste({ C: cromaAcento, h: tomAcento, contra: ['#FFFFFF'], minimo: MINIMOS.texto, preferida: 0.52, min: 0.3, max: 0.62 }).hex;
    cores.sobreAcento = '#FFFFFF';
  }

  // O acento como texto (ligações, números, pequenos títulos), com 4,6:1 em todos os fundos (no Caderno, é também a caneta
  // da letra à mão e dos desenhos, e escreve nos post-its)
  cores.acentoTexto = luzComContraste({
    C: Math.min(cromaAcento, 0.14),
    h: tomAcento,
    contra: [...todosOsFundos, ...comCaneta],
    minimo: MINIMOS.texto,
    preferida: 0.46,
    max: 0.6,
  }).hex;
  // O acento claro (fundos de etiquetas e realces), com o texto normal por cima
  cores.acentoClaro = luzComContraste({ C: 0.045, h: tomAcento, contra: [cores.texto], minimo: MINIMOS.corpo, preferida: 0.92, min: 0.85 }).hex;
  cores.sobreAcentoClaro = cores.texto;

  // Ícones, foco e linhas
  cores.icone = cores.acentoTexto;
  cores.foco = luzComContraste({ C: Math.min(cromaAcento, 0.15), h: tomAcento, contra: [...fundos, ...comCaneta], minimo: MINIMOS.icone, preferida: 0.55, max: 0.7 }).hex;
  cores.linha = oklchParaHex([perfil.linha ?? 0.86, 0.02, tomDe(texto.tom, base)]);

  // Os blocos de cor (o Mosaico vive deles; nas outras famílias são o acento, a superfície forte e um escuro)
  cores.bloco1 = cores.acento;
  cores.sobreBloco1 = cores.sobreAcento;
  if (perfil.segundoBloco) {
    const segundo = perfil.segundoBloco;
    const tomSegundo = tom(base + segundo[estrategia]);
    cores.bloco2 = luzComContraste({ C: segundo.croma, h: tomSegundo, contra: [cores.texto], minimo: MINIMOS.corpo, preferida: segundo.luz, min: 0.78 }).hex;
  } else {
    // No Caderno, o post-it amarelo; na Sala, o latão (é o que se vê nas amostras das propostas)
    cores.bloco2 = fixas.bloco2 ? papeis[fixas.bloco2] : cores.superficieForte;
  }
  cores.sobreBloco2 = cores.texto;
  // O bloco escuro, no tom da pessoa (na Tarde, no do acento)
  const escuro = perfil.blocoEscuro;
  const tomEscuro = escuro.tom === 'acento' ? tomAcento : tomDe(escuro.tom, base);
  cores.bloco3 = luzComContraste({ C: escuro.croma, h: tomEscuro, contra: [cores.fundo], minimo: MINIMOS.corpo, preferida: escuro.luz, max: 0.4 }).hex;
  cores.sobreBloco3 = cores.fundo;

  // As cores dos padrões (decorativos, escondidos dos leitores de ecrã: sem mínimo de contraste)
  cores.padrao1 = cores.acento;
  cores.padrao2 = perfil.segundoBloco ? cores.bloco2 : oklchParaHex([0.84, 0.05, tomAcento]);
  cores.padrao3 = perfil.segundoBloco ? cores.bloco3 : oklchParaHex([0.8, 0.06, tomEscuro]);

  // As vagas: um ponto ao lado do texto (que diz o estado), com 3,1:1 no fundo (e no post-it das vagas, no Caderno)
  const ponto = (h, C, preferida) => luzComContraste({ C, h, contra: [...fundos, ...comCaneta], minimo: MINIMOS.icone, preferida, max: 0.7 }).hex;
  cores.vagasSim = ponto(150, 0.13, 0.55);
  cores.vagasPoucas = ponto(65, 0.14, 0.62);
  cores.vagasNao = ponto(tomDe(texto.tom, base), 0.015, 0.55);

  // As cores fixas (os papéis do Caderno, as peças da Sala), para o CSS as usar pelas variáveis
  Object.assign(cores, papeis);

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
    // No Caderno e na Sala: o texto em cada cor fixa com texto, e a caneta, o foco e as vagas nos post-its; na Sala, o
    // papel nas lombadas escuras e o traço dos desenhos na parede, no papel e no chão
    ...fixas.comTexto.map((papel) => ['texto', papel, MINIMOS.corpo, papeis[papel]]),
    ...fixas.comCaneta.flatMap((papel) => [
      ['acentoTexto', papel, MINIMOS.texto, papeis[papel]],
      ['foco', papel, MINIMOS.icone, papeis[papel]],
      ...['vagasSim', 'vagasPoucas', 'vagasNao'].map((ponto) => [ponto, papel, MINIMOS.icone, papeis[papel]]),
    ]),
    ...fixas.comPapel.map((papel) => ['superficie', papel, MINIMOS.texto, papeis[papel]]),
    ...(papeis.traco ? todosOsFundos.map((fundo, i) => ['traco', ['fundo', 'superficie', 'superficieForte'][i], MINIMOS.icone, fundo]) : []),
  ].map(([frente, fundo, minimo, hexFundo]) => ({ frente, fundo, minimo, contraste: contraste(cores[frente], hexFundo) }));

  return { cores, pares, ok: pares.every((par) => par.contraste >= par.minimo) };
}

// O nome de cada variável de CSS: textoSuave → --texto-suave
const variavel = (nome) => `--${nome.replace(/([A-Z0-9])/g, (letra) => `-${letra.toLowerCase()}`)}`;

/** As cores como variáveis de CSS, para o <style id="identidade"> de cada página */
export const cssDaPaleta = (cores) => `:root{${Object.entries(cores).map(([nome, hex]) => `${variavel(nome)}:${hex}`).join(';')}}`;
