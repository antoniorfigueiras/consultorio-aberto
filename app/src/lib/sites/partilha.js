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
const VERSAO = 1;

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
};
// O peso do nome em cada família, como os títulos do site
const PESO_DO_NOME = { editorial: 400, atelier: 400, mosaico: 700, essencial: 800, caderno: 600, sala: 400 };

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

const textosDaImagem = (dados) => ({
  rotulo: [dados.titulo, dados.cidade || (dados.online !== 'nao' ? 'Online' : '')].filter(Boolean).join(' · '),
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

// Os quadros das fotografias numa caixa: um só ocupa-a; dois ou três lado a lado (forma: 'retangulo', 'arco', 'circulo'
// ou 'cartao'). Cada quadro { x, y, largura, altura }.
function quadros(n, caixa, forma) {
  if (n <= 1) return [caixa];
  if (forma === 'circulo') {
    const d = Math.min((caixa.largura - 24) / 2, caixa.altura / (n === 2 ? 1 : 1.8));
    const linha = (y, quantos) => Array.from({ length: quantos }, (_, i) => ({ x: caixa.x + (caixa.largura - (quantos * d + (quantos - 1) * 24)) / 2 + i * (d + 24), y, largura: d, altura: d }));
    if (n === 2) return linha(caixa.y + (caixa.altura - d) / 2, 2);
    const topo = caixa.y + (caixa.altura - d * 1.8) / 2;
    return [...linha(topo, 2), ...linha(topo + d * 0.8, 1)];
  }
  if (forma === 'cartao' && n === 3) {
    const meia = (caixa.largura - 16) / 2;
    const metade = (caixa.altura - 16) / 2;
    return [
      { x: caixa.x, y: caixa.y, largura: meia, altura: caixa.altura },
      { x: caixa.x + meia + 16, y: caixa.y, largura: meia, altura: metade },
      { x: caixa.x + meia + 16, y: caixa.y + metade + 16, largura: meia, altura: metade },
    ];
  }
  const espaco = 16;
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
  if (forma === 'circulo') return `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${Math.min(w, h) / 2}"/>`;
  if (forma === 'arco') {
    const r = w / 2;
    return `<path d="M${x} ${y + h - 18}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - 18}Q${x + w} ${y + h} ${x + w - 18} ${y + h}H${x + 18}Q${x} ${y + h} ${x} ${y + h - 18}Z"/>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${forma === 'cartao' ? 28 : 0}"/>`;
}

// As fotografias nos quadros (com o recorte de cada uma), em SVG
async function fotografiasEmQuadros(fotografias, caixa, forma, { anel = '' } = {}) {
  const lista = quadros(fotografias.length, caixa, forma);
  const partes = [];
  for (const [i, q] of lista.entries()) {
    const lado = forma === 'circulo' ? Math.min(q.largura, q.altura) : 0;
    const quadro = forma === 'circulo' ? { ...q, largura: lado, altura: lado } : q;
    const href = await recortar(fotografias[i].nome, quadro.largura, quadro.altura, fotografias[i].foco);
    if (anel) partes.push(`<circle cx="${quadro.x + lado / 2}" cy="${quadro.y + lado / 2}" r="${lado / 2 + 10}" fill="${anel}"/>`);
    partes.push(`<clipPath id="q${i}">${contorno(quadro, forma)}</clipPath><image href="${href}" x="${quadro.x}" y="${quadro.y}" width="${quadro.largura}" height="${quadro.altura}" clip-path="url(#q${i})"/>`);
  }
  return partes.join('');
}

// ---------- A composição de cada família ----------

/**
 * A imagem de partilha de um cliente, em JPEG. Devolve o Buffer.
 */
export async function imagemDePartilha(cliente) {
  const comIdentidade = clienteComIdentidade(cliente);
  const { dados } = comIdentidade;
  const desenho = desenhoDasPecas(comIdentidade);
  const { familia, cores } = desenho;
  const fotografias = fotografiasDoTopo(dados);
  const textos = textosDaImagem(dados);
  const colunaDeTexto = familia === 'mosaico' ? 500 : 520;

  // O texto, igual em todas: o sobretítulo, o nome (na letra dos títulos) e a frase de abertura
  const maiusculas = familia === 'editorial' || familia === 'mosaico';
  const rotulo = await texto(maiusculas ? textos.rotulo.toUpperCase().replace(' · ', familia === 'mosaico' ? '  ■  ' : '  ·  ') : textos.rotulo, {
    letra: desenho.texto, tamanho: 21, peso: 600, cor: cores.acentoTexto, largura: colunaDeTexto, maxLinhas: 1, espacoEntreLetras: maiusculas ? 2.5 : 0,
  });
  const nome = await texto(textos.nome, { letra: desenho.titulos, tamanho: familia === 'essencial' ? 70 : 78, peso: PESO_DO_NOME[familia], cor: cores.texto, largura: colunaDeTexto, maxLinhas: 2, entrelinha: 1.04 });
  const frase = await texto(textos.frase, { letra: desenho.texto, tamanho: 28, cor: cores.textoSuave, largura: colunaDeTexto, maxLinhas: 3, minimo: 22, entrelinha: 1.35 });
  // O texto ao meio da altura, entre o topo e o monograma de baixo (na Editorial, nunca acima do filete)
  const alturaDoTexto = rotulo.altura + 22 + nome.altura + 24 + frase.altura;
  const yRotulo = Math.max(familia === 'editorial' ? 104 : MARGEM, Math.round(MARGEM + (ALTURA - MARGEM * 2 - 70 - alturaDoTexto) / 2));
  const yNome = yRotulo + rotulo.altura + 22;
  const yFrase = yNome + nome.altura + 24;

  let fundo = `<rect width="${LARGURA}" height="${ALTURA}" fill="${cores.fundo}"/>`;
  let visual = '';
  // A caixa da imagem, à direita
  const caixa = { x: 680, y: MARGEM, largura: LARGURA - 680 - MARGEM, altura: ALTURA - MARGEM * 2 };

  if (familia === 'editorial') {
    // A capa de revista: o filete em cima, a fotografia em retângulo e, por trás, o monograma gigante em contorno
    fundo += `<rect x="${MARGEM}" y="${MARGEM}" width="${LARGURA - MARGEM * 2}" height="2" fill="${cores.texto}"/>`;
    const quadro = { ...caixa, y: caixa.y + 24, altura: caixa.altura - 24 };
    if (fotografias.length) {
      const alturaContorno = 300;
      visual += svgEm(desenho.contorno, quadro.x - 140, ALTURA - alturaContorno - 20, alturaContorno * proporcao(desenho.contorno), alturaContorno, ' opacity="0.45"');
      visual += await fotografiasEmQuadros(fotografias, quadro, 'retangulo');
    } else {
      const altura = Math.min(quadro.altura * 0.8, quadro.largura / proporcao(desenho.contorno));
      visual += svgEm(desenho.contorno, quadro.x + (quadro.largura - altura * proporcao(desenho.contorno)) / 2, quadro.y + (quadro.altura - altura) / 2, altura * proporcao(desenho.contorno), altura);
    }
  } else if (familia === 'atelier') {
    // A forma orgânica por trás e a fotografia num arco (ou vários, na equipa); sem fotografia, o monograma no arco
    visual += svgEm(desenho.forma, caixa.x + 40, caixa.y + 30, caixa.largura + 40, caixa.altura + 10);
    const arcoUnico = { x: caixa.x + 60, y: caixa.y - 20, largura: caixa.largura - 120, altura: caixa.altura + 40 };
    if (fotografias.length) visual += await fotografiasEmQuadros(fotografias, fotografias.length > 1 ? caixa : arcoUnico, 'arco');
    else {
      visual += `<clipPath id="a"><path d="${contorno(arcoUnico, 'arco').replace(/^<path d="|"\/>$/g, '')}"/></clipPath><rect x="${arcoUnico.x}" y="${arcoUnico.y}" width="${arcoUnico.largura}" height="${arcoUnico.altura}" fill="${cores.acentoClaro}" clip-path="url(#a)"/>`;
      const altura = arcoUnico.altura * 0.3;
      const largura = altura * proporcao(desenho.monogramaGrande);
      visual += svgEm(desenho.monogramaGrande, arcoUnico.x + (arcoUnico.largura - largura) / 2, arcoUnico.y + arcoUnico.altura * 0.55 - altura / 2, largura, altura);
    }
  } else if (familia === 'mosaico') {
    // O bloco de cor à direita, com os azulejos gerados, e a fotografia (ou as caras) em azulejos redondos
    const x0 = 640;
    const lado = (LARGURA - x0) / 4;
    fundo += `<rect x="${x0}" width="${LARGURA - x0}" height="${ALTURA}" fill="${cores.bloco1}"/>`;
    fundo += svgEm(comCores(azulejos(`${dados.identidade.semente}|partilha`, { colunas: 4, linhas: 5 }), cores), x0, 0, lado * 4, lado * 5);
    const area = { x: x0 + 40, y: 60, largura: LARGURA - x0 - 80, altura: ALTURA - 120 };
    if (fotografias.length) visual += await fotografiasEmQuadros(fotografias, fotografias.length > 1 ? area : { x: area.x + (area.largura - area.altura) / 2, y: area.y, largura: area.altura, altura: area.altura }, 'circulo', { anel: cores.fundo });
    else {
      const d = area.altura;
      const cx = area.x + area.largura / 2;
      visual += `<circle cx="${cx}" cy="${ALTURA / 2}" r="${d / 2 + 10}" fill="${cores.fundo}"/><circle cx="${cx}" cy="${ALTURA / 2}" r="${d / 2}" fill="${cores.bloco3}"/>`;
      const largura = d * 0.6;
      visual += svgEm(desenho.monogramaGrande, cx - largura / 2, ALTURA / 2 - largura / proporcao(desenho.monogramaGrande) / 2, largura, largura / proporcao(desenho.monogramaGrande));
    }
  } else {
    // Essencial: a fotografia num cartão de cantos redondos (as caras em grelha); sem fotografia, o monograma no quadrado
    if (fotografias.length) visual += await fotografiasEmQuadros(fotografias, caixa, 'cartao');
    else {
      visual += `<rect x="${caixa.x}" y="${caixa.y}" width="${caixa.largura}" height="${caixa.altura}" rx="28" fill="${cores.superficie}"/>`;
      const lado = Math.min(caixa.largura, caixa.altura) * 0.5;
      visual += svgEm(desenho.monogramaGrande, caixa.x + (caixa.largura - lado) / 2, caixa.y + (caixa.altura - lado) / 2, lado, lado);
    }
  }

  // O monograma do cabeçalho, em baixo à esquerda (faz de logótipo); no Mosaico e na Essencial, o próprio quadrado
  const alturaDoMonograma = familia === 'atelier' ? 64 : 52;
  const larguraDoMonograma = alturaDoMonograma * proporcao(desenho.monograma);
  const monograma = svgEm(desenho.monograma, familia === 'atelier' ? MARGEM - 12 : MARGEM, ALTURA - MARGEM - alturaDoMonograma + 8, larguraDoMonograma, alturaDoMonograma);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARGURA}" height="${ALTURA}" viewBox="0 0 ${LARGURA} ${ALTURA}">${fundo}${visual}${monograma}</svg>`;
  const textosPostos = [
    { input: rotulo.input, left: MARGEM, top: yRotulo },
    { input: nome.input, left: MARGEM, top: yNome },
    ...(yFrase + frase.altura < ALTURA - MARGEM - alturaDoMonograma - 16 ? [{ input: frase.input, left: MARGEM, top: yFrase }] : []),
  ];
  return sharp(Buffer.from(svg)).composite(textosPostos).flatten({ background: cores.fundo }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}
