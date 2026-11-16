// Os ícones do separador do browser (favicon), a partir do símbolo da marca (modelos/partilhado/marca/simbolo.svg).
// Uso: node scripts/icones.cjs (escreve em public/)
//
// - icone.svg: só o símbolo, a encher o espaço todo do separador. O arco é verde-escuro nos browsers claros e creme
//   nos escuros (as cores do logotipo-claro.svg e do logotipo-escuro.svg), e o ponto é sempre alperce. É o que os
//   browsers de hoje usam.
// - favicon.ico e favicon-16/32/48.png: para os que não leem SVG. Não sabem se o separador é claro ou escuro, por isso
//   o símbolo vai num quadrado verde-escuro de cantos redondos, que se vê nos dois.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const APP = path.join(__dirname, '..');
const PUBLICO = path.join(APP, 'public');
const simbolo = fs.readFileSync(path.join(APP, 'modelos/partilhado/marca/simbolo.svg'), 'utf8');

// Os dois traços do símbolo (o arco e o ponto), tal como estão no ficheiro da marca
const [arco, ponto] = [...simbolo.matchAll(/<path d="([^"]+)"/g)].map((resultado) => resultado[1]);
// A caixa do símbolo no ficheiro da marca (viewBox="x y largura altura"), já com as pontas redondas dos traços
const [x, y, largura, altura] = simbolo.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
const TRACO = 12;
const PINHO = '#14352D';
const CREME = '#FAF7F2';
const ALPERCE = '#F2A65A';

// O símbolo num quadrado: o lado é a altura do símbolo, e ele fica ao meio
const lado = Math.max(largura, altura);
const caixa = `${(x - (lado - largura) / 2).toFixed(2)} ${(y - (lado - altura) / 2).toFixed(2)} ${lado} ${lado}`;
// O arco é um traço; o ponto (o acento), desde 16/11/2026, é uma forma cheia (uma cunha: pesquisa/marca/gerador)
const tracos = (corDoArco) =>
  `<path d="${arco}" fill="none" stroke="${corDoArco}" stroke-width="${TRACO}" stroke-linecap="round"/><path d="${ponto}" fill="${ALPERCE}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caixa}"><style>.arco{stroke:${PINHO}}@media (prefers-color-scheme:dark){.arco{stroke:${CREME}}}</style>${tracos(PINHO).replace('<path ', '<path class="arco" ')}</svg>\n`;
fs.writeFileSync(path.join(PUBLICO, 'icone.svg'), svg);

// O quadrado de cantos redondos, com o símbolo a ocupar 78% da altura
const escala = (0.78 * 100) / lado;
const mosaico = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="${PINHO}"/><g transform="translate(50 50) scale(${escala.toFixed(4)}) translate(${-(x + largura / 2)} ${-(y + altura / 2)})">${tracos(CREME)}</g></svg>`;

// Um .ico com os PNG lá dentro (o formato aceita PNG desde o Windows Vista): cabeçalho, uma entrada por tamanho e as imagens
function ico(imagens) {
  const cabecalho = Buffer.alloc(6 + 16 * imagens.length);
  cabecalho.writeUInt16LE(0, 0);
  cabecalho.writeUInt16LE(1, 2);
  cabecalho.writeUInt16LE(imagens.length, 4);
  let posicao = cabecalho.length;
  imagens.forEach(({ tamanho, png }, i) => {
    const entrada = 6 + 16 * i;
    cabecalho.writeUInt8(tamanho, entrada);
    cabecalho.writeUInt8(tamanho, entrada + 1);
    cabecalho.writeUInt16LE(1, entrada + 4);
    cabecalho.writeUInt16LE(32, entrada + 6);
    cabecalho.writeUInt32LE(png.length, entrada + 8);
    cabecalho.writeUInt32LE(posicao, entrada + 12);
    posicao += png.length;
  });
  return Buffer.concat([cabecalho, ...imagens.map((imagem) => imagem.png)]);
}

(async () => {
  const imagens = [];
  for (const tamanho of [16, 32, 48]) {
    const png = await sharp(Buffer.from(mosaico), { density: 72 * (tamanho / 100) * 8 }).resize(tamanho, tamanho).png().toBuffer();
    fs.writeFileSync(path.join(PUBLICO, `favicon-${tamanho}.png`), png);
    imagens.push({ tamanho, png });
  }
  fs.writeFileSync(path.join(PUBLICO, 'favicon.ico'), ico(imagens));
  console.log('Escritos: public/icone.svg, public/favicon.ico e public/favicon-16/32/48.png');
})();
