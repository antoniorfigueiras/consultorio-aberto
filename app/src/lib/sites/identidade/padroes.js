// Os padrões gerados de cada família: decoração em SVG, feita a partir de uma semente (o site de cada pessoa tem os
// seus, sempre iguais). Escondidos dos leitores de ecrã e sem texto. As cores vêm das variáveis da paleta (classes
// p1, p2, p3 no CSS), para o mesmo SVG servir em qualquer paleta. Corre no browser e no servidor.
import { gerador } from './aleatorio.js';
import { curvaFechada } from './monograma.js';

const n = (valor) => Math.round(valor * 10) / 10;
const svg = (viewBox, conteudo, classe = '') =>
  `<svg class="padrao${classe ? ` ${classe}` : ''}" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${conteudo}</svg>`;

/** Uma onda para separar secções (Atelier): a soma de duas ondas com fases tiradas da semente */
export function onda(semente, { largura = 1440, altura = 64, classe = 'p1' } = {}) {
  const aleatorio = gerador(`${semente}|onda`);
  const [f1, f2] = [1 + Math.floor(aleatorio() * 2), 3 + Math.floor(aleatorio() * 2)];
  const [d1, d2] = [aleatorio() * Math.PI * 2, aleatorio() * Math.PI * 2];
  const pontos = [];
  for (let i = 0; i <= 48; i++) {
    const x = (i / 48) * largura;
    const t = (i / 48) * Math.PI * 2;
    pontos.push([x, altura * 0.5 + Math.sin(t * f1 + d1) * altura * 0.22 + Math.sin(t * f2 + d2) * altura * 0.1]);
  }
  const d = `M0 ${altura}L${pontos.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}L${largura} ${altura}Z`;
  return svg(`0 0 ${largura} ${altura}`, `<path class="${classe}" d="${d}"/>`, 'padrao--onda');
}

/** Uma forma orgânica (Atelier), à volta de um centro, com 7 a 9 pontos */
export function forma(semente, { largura = 100, altura = 100, classe = 'p2' } = {}) {
  const aleatorio = gerador(`${semente}|forma-grande`);
  const quantos = 7 + Math.floor(aleatorio() * 3);
  const pontos = Array.from({ length: quantos }, (_, i) => {
    const angulo = (i / quantos) * Math.PI * 2 + aleatorio() * 0.25;
    const raio = 0.78 + aleatorio() * 0.2;
    return [largura / 2 + Math.cos(angulo) * (largura / 2) * raio, altura / 2 + Math.sin(angulo) * (altura / 2) * raio];
  });
  return svg(`0 0 ${largura} ${altura}`, `<path class="${classe}" d="${curvaFechada(pontos)}"/>`, 'padrao--forma');
}

/** Um sublinhado como que feito à mão (Atelier): um traço com pequenas ondulações tiradas da semente */
export function sublinhado(semente, { largura = 300, altura = 18, classe = 'p1' } = {}) {
  const aleatorio = gerador(`${semente}|sublinhado`);
  const pontos = Array.from({ length: 9 }, (_, i) => [(i / 8) * largura, altura * 0.55 + (aleatorio() - 0.5) * altura * 0.5 - (i / 8) * altura * 0.15]);
  let d = `M${n(pontos[0][0])} ${n(pontos[0][1])}`;
  for (let i = 1; i < pontos.length; i++) {
    const [x0, y0] = pontos[i - 1];
    const [x1, y1] = pontos[i];
    d += `Q${n((x0 + x1) / 2)} ${n(y0 + (aleatorio() - 0.5) * 4)} ${n(x1)} ${n(y1)}`;
  }
  return svg(`0 0 ${largura} ${altura}`, `<path class="${classe} traco" d="${d}"/>`, 'padrao--sublinhado');
}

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

/** Filetes finos (Editorial): linhas horizontais com espaçamentos tirados da semente, como numa página de revista */
export function filetes(semente, { largura = 100, altura = 100, classe = 'p3' } = {}) {
  const aleatorio = gerador(`${semente}|filetes`);
  const linhas = [];
  for (let y = 4; y < altura; y += 3 + aleatorio() * 6) linhas.push(`<path class="${classe} traco" d="M0 ${n(y)}H${largura}"/>`);
  return svg(`0 0 ${largura} ${altura}`, linhas.join(''), 'padrao--filetes');
}
