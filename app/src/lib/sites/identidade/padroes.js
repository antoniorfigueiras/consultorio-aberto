// Os padrões gerados (os azulejos do Mosaico e os recortes do Caderno): decoração em SVG, feita a partir de uma semente (o site de cada pessoa tem os
// seus, sempre iguais). Escondidos dos leitores de ecrã e sem texto. As cores vêm das variáveis da paleta (classes
// p1, p2, p3 no CSS), para o mesmo SVG servir em qualquer paleta. Corre no browser e no servidor.
import { gerador } from './aleatorio.js';

const n = (valor) => Math.round(valor * 10) / 10;
const svg = (viewBox, conteudo, classe = '') =>
  `<svg class="padrao${classe ? ` ${classe}` : ''}" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${conteudo}</svg>`;

/**
 * Azulejos (Mosaico): uma grelha de quadrados, cada um com dois quartos de círculo em cantos opostos (os azulejos de
 * Truchet), rodados ao acaso. As cores alternam entre as três da paleta. colunas × linhas azulejos de 10×10.
 */
export function azulejos(semente, { colunas = 6, linhas = 4 } = {}) {
  const aleatorio = gerador(`${semente}|azulejos`);
  const pecas = [];
  for (let linha = 0; linha < linhas; linha++) {
    for (let coluna = 0; coluna < colunas; coluna++) {
      const x = coluna * 10;
      const y = linha * 10;
      const fundo = ['p1', 'p2', 'p3'][Math.floor(aleatorio() * 3)];
      const frente = fundo === 'p2' ? 'p1' : 'p2';
      const rodar = Math.floor(aleatorio() * 4) * 90;
      pecas.push(
        `<g transform="translate(${x} ${y}) rotate(${rodar} 5 5)"><rect class="${fundo}" width="10" height="10"/><path class="${frente}" d="M0 0h5a5 5 0 0 1-5 5zM10 10h-5a5 5 0 0 1 5-5z"/></g>`,
      );
    }
  }
  return svg(`0 0 ${colunas * 10} ${linhas * 10}`, pecas.join(''), 'padrao--azulejos');
}

/**
 * Recortes de papel colados (Caderno): cinco a sete tiras e retângulos rodados, nas três cores dos padrões, uns por cima
 * dos outros, como o fundo de uma colagem. Ficam por trás do cartão do monograma, quando não há fotografia.
 */
export function recortes(semente, { largura = 100, altura = 125 } = {}) {
  const aleatorio = gerador(`${semente}|recortes`);
  const quantos = 5 + Math.floor(aleatorio() * 3);
  const pecas = [];
  for (let i = 0; i < quantos; i++) {
    const tira = i % 3 === 2;
    const w = largura * (tira ? 0.9 + aleatorio() * 0.4 : 0.42 + aleatorio() * 0.36);
    const h = altura * (tira ? 0.08 + aleatorio() * 0.06 : 0.22 + aleatorio() * 0.24);
    const cx = largura * (0.15 + aleatorio() * 0.7);
    const cy = altura * (0.08 + (i / (quantos - 1)) * 0.84);
    const angulo = (aleatorio() - 0.5) * (tira ? 50 : 24);
    pecas.push(`<rect class="${['p2', 'p3', 'p1'][i % 3]}" x="${n(cx - w / 2)}" y="${n(cy - h / 2)}" width="${n(w)}" height="${n(h)}" transform="rotate(${n(angulo)} ${n(cx)} ${n(cy)})"/>`);
  }
  return svg(`0 0 ${largura} ${altura}`, pecas.join(''), 'padrao--recortes');
}

