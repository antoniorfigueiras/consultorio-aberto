// Gera os glifos dos monogramas (as letras de A a Z de uma fonte, em caminhos SVG), para os sites desenharem as iniciais
// sem precisarem da fonte: no favicon, na imagem de partilha e nos cartões, as letras ficam iguais em todo o lado.
// Corre-se uma vez por fonte, no computador de desenvolvimento (o opentype.js é só de desenvolvimento):
//   node scripts/glifos.cjs <ficheiro .ttf> <nome>
// Escreve modelos/sites/glifos/<nome>.json. Os TTF não ficam no projeto: só os glifos.
const fs = require('node:fs');
const path = require('node:path');
const opentype = require('opentype.js');

const [ficheiro, nome] = process.argv.slice(2);
if (!ficheiro || !nome) {
  console.error('Uso: node scripts/glifos.cjs <ficheiro .ttf> <nome>');
  process.exit(1);
}

const fonte = opentype.loadSync(ficheiro);
const unidades = fonte.unitsPerEm;
const ascendente = fonte.ascender;
const caixaDoH = fonte.charToGlyph('H').getBoundingBox();
const letras = {};
for (const letra of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
  const glifo = fonte.charToGlyph(letra);
  // Em unidades da fonte, com o y a crescer para baixo e a linha de base em y = ascendente (como no SVG)
  const caminho = glifo.getPath(0, ascendente, unidades);
  const caixa = caminho.getBoundingBox();
  letras[letra] = {
    largura: glifo.advanceWidth,
    d: caminho.toPathData(1),
    caixa: [caixa.x1, caixa.y1, caixa.x2, caixa.y2].map((n) => Math.round(n)),
  };
}

const destino = path.join(__dirname, '..', 'modelos', 'sites', 'glifos', `${nome}.json`);
fs.mkdirSync(path.dirname(destino), { recursive: true });
fs.writeFileSync(
  destino,
  `${JSON.stringify({ fonte: fonte.names.fullName?.en ?? nome, unidades, ascendente, linhaDeBase: ascendente, alturaMaiusculas: Math.round(caixaDoH.y2 - caixaDoH.y1), letras })}\n`,
);
console.log(`${destino}: ${Object.keys(letras).length} letras, ${fs.statSync(destino).size} bytes`);
