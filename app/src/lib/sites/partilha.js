// A imagem que aparece quando alguém partilha o link do site (no WhatsApp, no Facebook, no LinkedIn): 1200 × 630, com o
// desenho do site (a família, as cores, o monograma e os padrões, de lib/sites/pecas.js), o nome, o título e a frase de
// abertura, e a mesma imagem que o topo do site mostra (o retrato, a sala ou, numa clínica, as caras da equipa, com o
// ponto de foco de cada fotografia); sem fotografias, o monograma. Faz-se ao publicar (lib/sites/publicar.js), com o sharp: as
// formas num SVG e o texto com as letras da família em TTF (modelos/sites/letras-imagem, as mesmas dos sites, com as
// licenças em modelos/sites/letras: o sharp não lê WOFF2). O nome do ficheiro muda com o que a imagem mostra, para as
// redes não ficarem com uma antiga em cache. Só no servidor.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { FOTOGRAFIAS, MODELOS } from '../base/caminhos';
import { infoDaFotografia } from '../imagens/fotografias';
import { clienteComIdentidade } from './modelo';
import { azulejos } from './identidade/padroes.js';
import { comCores, desenhoDasPecas } from './pecas.js';

export const LARGURA = 1200;
export const ALTURA = 630;
const MARGEM = 72;
// A versão do desenho: mudá-la refaz as imagens de todos os sites na próxima publicação
const VERSAO = 2;

// As letras de cada família em TTF, com o nome que têm dentro do ficheiro (e os eixos das variáveis)
const LETRAS = {
  Newsreader: { ficheiro: 'newsreader.ttf', familia: 'Newsreader' },
  'Fraunces Suave': { ficheiro: 'fraunces.ttf', familia: 'Fraunces', eixos: 'SOFT=100' },
  'Bricolage Grotesque': { ficheiro: 'bricolage.ttf', familia: 'Bricolage Grotesque' },
  Figtree: { ficheiro: 'figtree.ttf', familia: 'Figtree' },
  'Instrument Sans': { ficheiro: 'instrument-sans.ttf', familia: 'Instrument Sans' },
  // A do Caderno é a instância de 600 (a única que o site usa)
  Fredoka: { ficheiro: 'fredoka.ttf', familia: 'Fredoka' },
  // A da Sala é a Spectral Regular (a imagem leva o nome a 400, como a placa da entrada)
  Spectral: { ficheiro: 'spectral.ttf', familia: 'Spectral' },
  'Familjen Grotesk': { ficheiro: 'familjen.ttf', familia: 'Familjen Grotesk' },
  'Brygada 1918': { ficheiro: 'brygada.ttf', familia: 'Brygada 1918' },
  'Libre Franklin': { ficheiro: 'franklin.ttf', familia: 'Libre Franklin' },
};
// O peso do nome em cada família, como os títulos do site
const PESO_DO_NOME = { editorial: 400, atelier: 400, mosaico: 700, essencial: 800, caderno: 600, sala: 400, lado: 500, tarde: 500, indice: 500 };

// ---------- O que a imagem mostra ----------

/**
 * As fotografias do topo do site, como as famílias as escolhem (familias/comuns.js, inicioPossivel): o retrato; numa
 * clínica, as caras da equipa (até 3); ou a primeira do espaço. Sem nenhuma, []. Cada uma { nome, foco }.
 */
function fotografiasDoTopo(dados) {
  const clinica = dados.tipo === 'clinica';
  const caras = clinica ? (dados.equipa ?? []).filter((membro) => membro.fotografia).slice(0, 3).map((membro) => membro.fotografia) : dados.fotografia ? [dados.fotografia] : [];
  const sala = dados.galeria?.[0] ? [dados.galeria[0]] : [];
  const pedida = dados.identidade?.variantes?.inicio;
  const escolhidas = pedida === 'tipografico' ? [] : pedida === 'sala' ? (sala.length ? sala : caras) : caras.length ? caras : sala;
  return escolhidas.map((nome) => ({ nome, foco: infoDaFotografia(nome)?.foco ?? [50, 35] }));
}

// Se a fotografia do topo é a do espaço (a Tarde esbate-a na parede)
const mostraOEspaco = (dados) => fotografiasDoTopo(dados)[0]?.nome === dados.galeria?.[0];

const textosDaImagem = (dados) => ({
  rotulo: [dados.titulo, dados.cidade || (dados.online !== 'nao' ? 'online' : '')].filter(Boolean).join(', '),
  nome: dados.nome ?? '',
  frase: dados.frase ?? '',
});

/** O nome do ficheiro da imagem de um cliente: muda com tudo o que ela mostra */
export function nomeDaPartilha(cliente) {
  const { dados } = clienteComIdentidade(cliente);
  const assinatura = JSON.stringify({ versao: VERSAO, identidade: dados.identidade, textos: textosDaImagem(dados), tipo: dados.tipo, fotografias: fotografiasDoTopo(dados) });
  return `partilha-${createHash('sha1').update(assinatura).digest('hex').slice(0, 10)}.jpg`;
}

// ---------- Peças ----------

const escapar = (texto) => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Um texto com as letras da família (o pango do sharp), em PNG transparente. largura: onde parte as linhas. Encolhe
// até caber em maxLinhas (ou até ao mínimo). Devolve { input, largura, altura }.
async function texto(conteudo, { letra, tamanho, peso = 400, cor, largura, maxLinhas = 2, minimo = tamanho * 0.7, espacoEntreLetras = 0, entrelinha = 1.08 }) {
  const definicao = LETRAS[letra] ?? LETRAS['Instrument Sans'];
  // Relativo à pasta da app: com um caminho absoluto com acentos ("António"), o pango no Windows não abria a letra e
  // usava outra sem avisar
  const absoluto = path.join(MODELOS, 'sites', 'letras-imagem', definicao.ficheiro);
  const relativo = path.relative(process.cwd(), absoluto);
  const fontfile = relativo.startsWith('..') ? absoluto : relativo;
  let atual = tamanho;
  for (;;) {
    const eixos = [definicao.eixos, `wght=${peso}`].filter(Boolean).join(',');
    const marcado = `<span foreground="${cor}" letter_spacing="${Math.round(espacoEntreLetras * 1024)}">${escapar(conteudo)}</span>`;
    const { data, info } = await sharp({
      text: { text: marcado, font: `${definicao.familia} ${atual} @${eixos}`, fontfile, width: Math.round(largura), rgba: true, dpi: 72, spacing: Math.round(atual * (entrelinha - 1)), wrap: 'word' },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
    if (info.height <= atual * entrelinha * maxLinhas * 1.15 || atual <= minimo) return { input: data, largura: info.width, altura: info.height };
    atual -= 2;
  }
}

// Uma fotografia recortada para um quadro, centrada no ponto de foco (como o object-position dos sites), em JPEG
async function recortar(nome, largura, altura, foco) {
  const imagem = sharp(readFileSync(path.join(FOTOGRAFIAS, nome)));
  const { width, height } = await imagem.metadata();
  const escala = Math.max(largura / width, altura / height);
  const [w, h] = [Math.ceil(width * escala), Math.ceil(height * escala)];
  const [fx, fy] = foco.map((valor) => valor / 100);
  const jpeg = await sharp(readFileSync(path.join(FOTOGRAFIAS, nome)))
    .resize(w, h)
    .extract({ left: Math.round((w - largura) * fx), top: Math.round((h - altura) * fy), width: Math.round(largura), height: Math.round(altura) })
    .jpeg({ quality: 86 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
}

// Um SVG (o monograma ou um padrão) posto numa caixa, com o tamanho dele na proporção certa
function svgEm(svg, x, y, largura, altura, extra = '') {
  const conteudo = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const caixa = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? `0 0 ${largura} ${altura}`;
  const ajuste = /preserveAspectRatio="none"/.test(svg) ? ' preserveAspectRatio="none"' : '';
  return `<svg x="${x}" y="${y}" width="${largura}" height="${altura}" viewBox="${caixa}"${ajuste}${extra}>${conteudo}</svg>`;
}
const proporcao = (svg) => {
  const [, , w, h] = (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? '0 0 1 1').split(/[\s,]+/).map(Number);
  return w / h;
};

// Os quadros das fotografias numa caixa: um só ocupa-a; dois ou três lado a lado (forma: 'retangulo', 'arco' ou 'cartao'). Cada quadro { x, y, largura, altura }.
function quadros(n, caixa, forma) {
  if (n <= 1) return [caixa];
  if (forma === 'cartao' && n === 3) {
    const meia = (caixa.largura - 16) / 2;
    const metade = (caixa.altura - 16) / 2;
    return [
      { x: caixa.x, y: caixa.y, largura: meia, altura: caixa.altura },
      { x: caixa.x + meia + 16, y: caixa.y, largura: meia, altura: metade },
      { x: caixa.x + meia + 16, y: caixa.y + metade + 16, largura: meia, altura: metade },
    ];
  }
  const espaco = forma === 'arco' ? 16 : 4;
  const largura = (caixa.largura - espaco * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => {
    // No Atelier, o arco do meio mais alto (como no site)
    const baixa = forma === 'arco' && n === 3 && i !== 1 ? caixa.altura * 0.14 : 0;
    return { x: caixa.x + i * (largura + espaco), y: caixa.y + baixa, largura, altura: caixa.altura - baixa };
  });
}

// O caminho de cada forma de quadro, para o clipPath
function contorno(q, forma) {
  const { x, y, largura: w, altura: h } = q;
  if (forma === 'arco') {
    const r = w / 2;
    return `<path d="M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}H${x}Z"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${forma === 'cartao' ? 6 : 0}"/>`;
}

// As fotografias nos quadros (com o recorte de cada uma), em SVG
async function fotografiasEmQuadros(fotografias, caixa, forma) {
  const lista = quadros(fotografias.length, caixa, forma);
  const partes = [];
  for (const [i, quadro] of lista.entries()) {
    const href = await recortar(fotografias[i].nome, quadro.largura, quadro.altura, fotografias[i].foco);
    partes.push(`<clipPath id="q${i}">${contorno(quadro, forma)}</clipPath><image href="${href}" x="${quadro.x}" y="${quadro.y}" width="${quadro.largura}" height="${quadro.altura}" clip-path="url(#q${i})"/>`);
  }
  return partes.join('');
}

// ---------- A composição de cada família ----------

// O que muda em cada família: o fundo, as cores do texto, a coluna do texto, a caixa da fotografia (as medidas são as da
// imagem, 1200 × 630) e a forma dela. caixa: numa imagem de lado a lado em altura, a fotografia sangra.
const DIREITA = { x: 680, y: MARGEM, largura: LARGURA - 680 - MARGEM, altura: ALTURA - MARGEM * 2 };
const ESTILOS = {
  editorial: { tamanho: 92, coluna: 540, caixa: { x: 690, y: 0, largura: 510, altura: ALTURA }, forma: 'retangulo' },
  atelier: { tamanho: 82, coluna: 520, caixa: { x: 690, y: 56, largura: 430, altura: ALTURA - 56 }, caixaDaEquipa: { x: 660, y: 110, largura: 500, altura: ALTURA - 110 }, forma: 'arco' },
  mosaico: { tamanho: 78, coluna: 500, caixa: { x: 640, y: 0, largura: 560, altura: 518 }, forma: 'retangulo' },
  essencial: { tamanho: 70, coluna: 520, caixa: DIREITA, forma: 'cartao' },
  caderno: { tamanho: 72, coluna: 520, caixa: DIREITA, forma: 'cartao' },
  sala: { tamanho: 78, coluna: 520, caixa: DIREITA, forma: 'cartao' },
  // A ficha à esquerda, como no site
  lado: { tamanho: 82, x: 520, coluna: 600, caixa: { x: 0, y: 0, largura: 440, altura: ALTURA }, forma: 'retangulo' },
  // A sala a aparecer da parede
  tarde: { tamanho: 88, coluna: 560, caixa: { x: 560, y: 0, largura: 640, altura: ALTURA }, caixaDaEquipa: { x: 690, y: 0, largura: 510, altura: ALTURA }, forma: 'retangulo' },
  // O bloco escuro, com a fotografia no canto
  indice: { tamanho: 80, coluna: 560, caixa: { x: 740, y: 0, largura: 460, altura: ALTURA }, forma: 'retangulo', escuro: true },
};

/**
 * A imagem de partilha de um cliente, em JPEG. Devolve o Buffer.
 */
export async function imagemDePartilha(cliente) {
  const comIdentidade = clienteComIdentidade(cliente);
  const { dados } = comIdentidade;
  const desenho = desenhoDasPecas(comIdentidade);
  const { familia, cores } = desenho;
  const estilo = ESTILOS[familia] ?? ESTILOS.essencial;
  const fotografias = fotografiasDoTopo(dados);
  const textos = textosDaImagem(dados);
  const semImagem = !fotografias.length && ['editorial', 'tarde', 'lado', 'indice'].includes(familia);
  // Sem fotografias, nestas quatro, a imagem é só a letra, maior e à largura toda
  const x = semImagem ? MARGEM : (estilo.x ?? MARGEM);
  const largura = semImagem ? LARGURA - MARGEM * 2 : estilo.coluna;
  const corDoTexto = estilo.escuro ? cores.sobreBloco3 : cores.texto;
  const corSuave = estilo.escuro ? cores.sobreBloco3 : cores.textoSuave;

  // O texto: o título e a cidade, o nome (na letra dos títulos) e a frase de abertura
  const rotulo = await texto(textos.rotulo, { letra: desenho.texto, tamanho: 25, peso: 500, cor: corSuave, largura, maxLinhas: 1 });
  const nome = await texto(textos.nome, { letra: desenho.titulos, tamanho: semImagem ? 120 : estilo.tamanho, peso: PESO_DO_NOME[familia], cor: corDoTexto, largura, maxLinhas: 2, entrelinha: 1.04 });
  const frase = await texto(textos.frase, { letra: desenho.texto, tamanho: semImagem ? 34 : 29, cor: corSuave, largura: Math.min(largura, 820), maxLinhas: 3, minimo: 22, entrelinha: 1.35 });
  // O texto ao meio da altura, por cima do monograma de baixo
  const alturaDoTexto = rotulo.altura + 22 + nome.altura + 24 + frase.altura;
  const yRotulo = Math.max(MARGEM, Math.round(MARGEM + (ALTURA - MARGEM * 2 - 70 - alturaDoTexto) / 2));
  const yNome = yRotulo + rotulo.altura + 22;
  const yFrase = yNome + nome.altura + 24;

  let fundo = `<rect width="${LARGURA}" height="${ALTURA}" fill="${estilo.escuro ? cores.bloco3 : cores.fundo}"/>`;
  let visual = '';
  const caixa = (fotografias.length > 1 && estilo.caixaDaEquipa) || estilo.caixa;

  if (fotografias.length) visual += await fotografiasEmQuadros(fotografias, caixa, estilo.forma);
  else if (!semImagem) {
    // O monograma no lugar da fotografia (no Atelier, dentro do arco; no Mosaico, sobre o bloco de cor)
    visual += `<clipPath id="a">${contorno(caixa, estilo.forma)}</clipPath><rect x="${caixa.x}" y="${caixa.y}" width="${caixa.largura}" height="${caixa.altura}" fill="${familia === 'mosaico' ? cores.bloco1 : familia === 'atelier' ? cores.acentoClaro : cores.superficie}" clip-path="url(#a)"/>`;
    const razao = proporcao(desenho.monogramaGrande);
    const altura = Math.min(caixa.altura * 0.4, (caixa.largura * 0.6) / razao);
    visual += svgEm(desenho.monogramaGrande, caixa.x + (caixa.largura - altura * razao) / 2, caixa.y + caixa.altura * (familia === 'atelier' ? 0.54 : 0.5) - altura / 2, altura * razao, altura);
  }
  if (familia === 'mosaico') {
    // Uma faixa de azulejos por baixo da fotografia, como a dos contactos do site
    const lado = LARGURA - estilo.caixa.x;
    fundo += svgEm(comCores(azulejos(`${dados.identidade.semente}|partilha`, { colunas: 10, linhas: 2 }), cores), estilo.caixa.x, estilo.caixa.altura, lado, lado / 5);
  }
  if (familia === 'lado' && semImagem) fundo += `<rect width="16" height="${ALTURA}" fill="${cores.bloco3}"/>`;
  // Só a sala sai da parede: numa cara, o esbatido apagava o cabelo
  if (familia === 'tarde' && fotografias.length && mostraOEspaco(dados)) {
    visual += `<defs><linearGradient id="parede"><stop offset="0" stop-color="${cores.fundo}"/><stop offset="1" stop-color="${cores.fundo}" stop-opacity="0"/></linearGradient></defs><rect x="${caixa.x - 1}" width="${caixa.largura * 0.5}" height="${ALTURA}" fill="url(#parede)"/>`;
  }

  // O monograma do cabeçalho, em baixo (faz de logótipo)
  const alturaDoMonograma = familia === 'atelier' ? 64 : 52;
  const monograma = svgEm(desenho.monograma, x, ALTURA - MARGEM - alturaDoMonograma + 8, alturaDoMonograma * proporcao(desenho.monograma), alturaDoMonograma);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA}" viewBox="0 0 ${LARGURA} ${ALTURA}">${fundo}${visual}${monograma}</svg>`;
  const textosPostos = [
    { input: rotulo.input, left: x, top: yRotulo },
    { input: nome.input, left: x, top: yNome },
    ...(yFrase + frase.altura < ALTURA - MARGEM - alturaDoMonograma - 16 ? [{ input: frase.input, left: x, top: yFrase }] : []),
  ];
  return sharp(Buffer.from(svg)).composite(textosPostos).flatten({ background: cores.fundo }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}
