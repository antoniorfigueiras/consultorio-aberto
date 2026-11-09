// Gera, a partir da semente do site, o arco do goniómetro (o ângulo onde o ponteiro para) e as trajetórias
// (a «fotografia de longa exposição» de um gesto: 3 traços que se acompanham). Escreve os bocados de SVG em gerado.json.
// Uso: node gerar.cjs [semente]
const fs = require('node:fs');
const path = require('node:path');

// O mesmo acaso do motor (app/src/lib/sites/identidade/aleatorio.js): cyrb53 + mulberry32
function resumo(texto, semente = 0) {
  let h1 = 0xdeadbeef ^ semente;
  let h2 = 0x41c6ce57 ^ semente;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
function gerador(semente) {
  let estado = (typeof semente === 'number' ? semente : resumo(String(semente))) >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const entre = (a, min, max) => min + a() * (max - min);
const r1 = (n) => Math.round(n * 10) / 10;
const rad = (g) => (g * Math.PI) / 180;

const semente = process.argv[2] || 'rita-exemplo';

// ---------- O goniómetro ----------
// O centro, os raios e a caixa (viewBox 0 0 420 244). 0° é a ponta da esquerda; os graus crescem por cima até 180°.
const G = { cx: 210, cy: 214, marcas: 184, trilho: 164, rotulos: 199 };
const ponto = (graus, r) => [G.cx - r * Math.cos(rad(graus)), G.cy - r * Math.sin(rad(graus))];

function goniometro() {
  const a = gerador(`${semente}|goniometro`);
  // O ângulo onde o ponteiro para: entre 112° e 148° (decorativo: não é uma medida de nada)
  const angulo = Math.round(entre(a, 112, 148));
  const menores = [], medias = [], maiores = [];
  for (let g = 0; g <= 180; g += 5) {
    const comprimento = g % 30 === 0 ? 15 : g % 15 === 0 ? 10 : 6;
    const [x1, y1] = ponto(g, G.marcas);
    const [x2, y2] = ponto(g, G.marcas - comprimento);
    const d = `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`;
    (g % 30 === 0 ? maiores : g % 15 === 0 ? medias : menores).push(d);
  }
  const arco = (de, ate, r) => {
    const [x1, y1] = ponto(de, r);
    const [x2, y2] = ponto(ate, r);
    return `M${r1(x1)} ${r1(y1)}A${r} ${r} 0 0 1 ${r1(x2)} ${r1(y2)}`;
  };
  const rotulos = [30, 60, 90, 120, 150].map((g) => {
    const [x, y] = ponto(g, G.rotulos);
    return { g, x: r1(x), y: r1(y + 4.5) };
  });
  // O ponteiro desenhado já na posição final (o CSS roda-o a partir de 0°)
  const [px1, py1] = ponto(angulo, G.trilho - 20);
  const [px2, py2] = ponto(angulo, G.marcas + 8);
  const [bx, by] = ponto(angulo, G.trilho);
  return {
    angulo,
    menores: menores.join(''),
    medias: medias.join(''),
    maiores: maiores.join(''),
    trilho: arco(0, 180, G.trilho),
    amplitude: arco(0, angulo, G.trilho),
    resto: arco(angulo, 180, G.trilho),
    ponteiro: `M${r1(px1)} ${r1(py1)}L${r1(px2)} ${r1(py2)}`,
    bola: { x: r1(bx), y: r1(by) },
    rotulos,
  };
}

// ---------- As trajetórias ----------
// Um segmento que roda à volta de um eixo que também se desloca um pouco (como o ombro num gesto). Três marcadores a
// distâncias diferentes do eixo desenham três curvas parecidas, com um pequeno atraso entre elas: "acompanham-se".
function gesto() {
  const a = gerador(`${semente}|gesto`);
  return {
    inicio: entre(a, 190, 235),
    varrimento: entre(a, 120, 165) * (a() < 0.5 ? 1 : -1),
    raios: [1, entre(a, 0.8, 0.87), entre(a, 0.63, 0.72)],
    atrasos: [0, entre(a, 0.06, 0.1), entre(a, 0.12, 0.18)],
    onda: entre(a, 0.06, 0.11),
    frequencia: entre(a, 0.9, 1.6),
    fase: entre(a, 0, Math.PI * 2),
    desvioFase: entre(a, 0.25, 0.6),
    derivaX: entre(a, -0.45, 0.45),
    derivaY: entre(a, 0.15, 0.35),
  };
}

function pontosDoGesto(p, k, n = 17) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    // Os marcadores mais perto do eixo começam um pouco depois e acabam um pouco antes: as pontas desencontram-se
    const tk = p.atrasos[k] / 2 + t * (1 - p.atrasos[k]);
    const th = rad(p.inicio + p.varrimento * tk);
    const r = p.raios[k] * (1 + p.onda * Math.sin(2 * Math.PI * p.frequencia * t + p.fase + k * p.desvioFase));
    const ex = p.derivaX * t;
    const ey = -p.derivaY * Math.sin(Math.PI * t);
    pts.push([ex + r * Math.cos(th), ey - r * Math.sin(th)]);
  }
  return pts;
}

// Catmull-Rom para Bézier cúbicas: curvas suaves com poucos pontos
function caminho(pts) {
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

// Encaixa o gesto numa caixa: roda-o (cada vista mostra o gesto de outro ângulo), escala-o para ocupar a largura
// (com "sangrar", passa um pouco das bordas) e centra-o
function trajetoria({ largura, altura, rodar = 0, sangrar = 0.06, margem = 10 }) {
  const p = gesto();
  // Primeiro deita o gesto (a corda, do início ao fim do traço principal, fica na horizontal); depois roda-o pela vista
  const base = pontosDoGesto(p, 0);
  const corda = Math.atan2(base[base.length - 1][1] - base[0][1], base[base.length - 1][0] - base[0][0]);
  const angulo = rad(rodar) - corda;
  const c = Math.cos(angulo), s = Math.sin(angulo);
  const linhas = [0, 1, 2].map((k) => pontosDoGesto(p, k).map(([x, y]) => [x * c - y * s, x * s + y * c]));
  const todos = linhas.flat();
  const minX = Math.min(...todos.map((q) => q[0])), maxX = Math.max(...todos.map((q) => q[0]));
  const minY = Math.min(...todos.map((q) => q[1])), maxY = Math.max(...todos.map((q) => q[1]));
  const escalaL = (largura * (1 + 2 * sangrar)) / (maxX - minX);
  const escalaA = (altura - 2 * margem) / (maxY - minY);
  const escala = Math.min(escalaL, escalaA);
  const ox = largura / 2 - ((minX + maxX) / 2) * escala;
  const oy = altura / 2 - ((minY + maxY) / 2) * escala;
  const encaixadas = linhas.map((l) => l.map(([x, y]) => [x * escala + ox, y * escala + oy]));
  const fim = encaixadas[0][encaixadas[0].length - 1];
  const inicio = encaixadas[0][0];
  return { viewBox: `0 0 ${largura} ${altura}`, tracos: encaixadas.map(caminho), fim: fim.map(r1), inicio: inicio.map(r1) };
}

const resultado = {
  semente,
  gesto: gesto(),
  goniometro: goniometro(),
  trajetorias: {
    sequenciaMovel: trajetoria({ largura: 358, altura: 128, rodar: 0 }),
    sequenciaComputador: trajetoria({ largura: 1216, altura: 220, rodar: 0, sangrar: 0.02 }),
    sobreMovel: trajetoria({ largura: 358, altura: 170, rodar: -32, sangrar: -0.08, margem: 16 }),
    sobreComputador: trajetoria({ largura: 490, altura: 330, rodar: -32, sangrar: -0.08, margem: 26 }),
    contactosMovel: trajetoria({ largura: 358, altura: 110, rodar: 180 }),
    contactosComputador: trajetoria({ largura: 1216, altura: 200, rodar: 180, sangrar: 0.02 }),
  },
};
fs.writeFileSync(path.join(__dirname, `gerado-${semente}.json`), JSON.stringify(resultado, null, 1));
console.log(`ângulo ${resultado.goniometro.angulo}°`, JSON.stringify(resultado.gesto));
