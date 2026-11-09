// Escreve pesquisa/maquetes-familias/som.html a partir de modelo.html, com as ondas geradas pelo onda.cjs.
// Uso: node construir.cjs
const fs = require('node:fs');
const path = require('node:path');
const { ondaQueCabe, geometria } = require('./onda.cjs');

const RAIZ = 'C:/Users/António Figueiras/Desktop/data3/consultorio-aberto';
const SAIDA = path.join(RAIZ, 'pesquisa/maquetes-familias/som.html');
const NOME = 'Teresa Exemplo';
const n = (v) => +(+v).toFixed(2);

// ---------- A cena da abertura: 358 × 150; o retrato (r 54) com a moldura (r 58,5) em (60, 64); a onda de 130 a 352 ----------
const CENA = { cx: 60, cy: 64, rFoto: 54, rMoldura: 58.5, x0: 130, x1: 352, meia: 50, linhaSilabas: 124, texto: 142 };
function cena(nome, opcoes = {}) {
  const { g } = ondaQueCabe(nome, opcoes, { x0: CENA.x0, largura: CENA.x1 - CENA.x0, meia: CENA.meia, cy: CENA.cy });
  const saida = CENA.cx + CENA.rMoldura;
  const barras = g.barras
    .map((b) => `<rect class="barra${b.tonica ? ' barra--tonica' : ''}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${n(b.w / 2)}" style="--i:${b.i}"/>`)
    .join('\n              ');
  // As fronteiras das sílabas: a meio do espaço entre dois grupos; nas pontas, a 4 da primeira e da última barra
  const fronteiras = new Set();
  const espaco = g.grupos.map((s, i) => {
    const antes = g.grupos[i - 1];
    const depois = g.grupos[i + 1];
    const esq = n(antes && antes.palavra === s.palavra ? (antes.x1 + s.x0) / 2 : s.x0 - 4);
    const dir = n(depois && depois.palavra === s.palavra ? (s.x1 + depois.x0) / 2 : s.x1 + 4);
    fronteiras.add(esq);
    fronteiras.add(dir);
    return dir - esq - 2;
  });
  const marcas = [...fronteiras].map((x) => `M${x} ${CENA.linhaSilabas - 4}V${CENA.linhaSilabas + 4}`).join('');
  // O tamanho das sílabas: 12,5, ou menos se alguma não couber entre as suas fronteiras (largura média de uma letra
  // minúscula da Figtree 600: 0,56 do tamanho; no motor, medida com as larguras guardadas, como nos glifos do monograma)
  const tamanho = Math.max(9, Math.min(12.5, ...g.grupos.map((s, i) => Math.floor((espaco[i] / (s.silaba.length * 0.56)) * 2) / 2)));
  const letra = tamanho < 12.5 ? `;font-size:${tamanho}px` : '';
  // Cada sílaba aparece quando a primeira barra dela sobe (--i é o número dessa barra)
  const primeira = (s) => g.barras.find((b) => Math.abs(b.x - s.x0) < 0.01).i;
  const silabas = g.grupos
    .map((s) => `<text class="silaba${s.tonica ? ' silaba--tonica' : ''}" x="${n((s.x0 + s.x1) / 2)}" y="${CENA.texto}" style="--i:${primeira(s)}${letra}">${s.silaba}</text>`)
    .join('\n              ');
  // A linha das sílabas, uma por palavra: entre as palavras fica o silêncio, sem linha
  const palavras = [...new Set(g.grupos.map((s) => s.palavra))].map((p) => {
    const gs = g.grupos.filter((s) => s.palavra === p);
    return `M${n(gs[0].x0 - 4)} ${CENA.linhaSilabas}H${n(gs[gs.length - 1].x1 + 4)}`;
  });
  return `<!-- A moldura do retrato (a fotografia, por cima, tem raio ${CENA.rFoto}) e a linha da voz, que sai dela -->
            <circle class="moldura" cx="${CENA.cx}" cy="${CENA.cy}" r="${CENA.rMoldura}"/>
            <path class="voz__linha" pathLength="1" d="M${saida} ${CENA.cy}H358"/>
            <circle class="voz__saida" cx="${saida}" cy="${CENA.cy}" r="3.5"/>
            <!-- A onda do nome: um grupo de barras por sílaba, centradas na linha (a tónica de cada palavra a coral) -->
            <g class="voz">
              ${barras}
            </g>
            <!-- As sílabas, por baixo, como na análise de uma gravação: as fronteiras e o texto de cada uma -->
            <g class="silabas">
              <path class="silabas__linha" d="${palavras.join('')}"/>
              <path class="silabas__marcas" d="${marcas}"/>
              ${silabas}
            </g>`;
}

// ---------- Uma onda pequena (as áreas, os textos, o topo, o ecrã do online, a assinatura dos contactos) ----------
function ondaPequena(texto, { classe = 'onda-pequena', meia = 11, w = 3, passo = 5, entreSilabas = 3, entrePalavras = 9, largura = 999, altura, rotulo = false } = {}) {
  const alt = altura ?? meia * 2 + 2;
  const { g } = ondaQueCabe(texto, {}, { x0: 0, largura, meia, cy: alt / 2, w, passo, entreSilabas, entrePalavras, minimo: w });
  const W = n(g.fim);
  const barras = g.barras.map((b) => `<rect class="${b.tonica ? 't' : 'b'}" x="${b.x}" y="${n(b.y)}" width="${b.w}" height="${b.h}" rx="${n(b.w / 2)}"/>`).join('');
  return `<svg class="${classe}" viewBox="0 0 ${W} ${alt}" width="${W}" height="${alt}" aria-hidden="true" focusable="false">${barras}</svg>`;
}

// ---------- A duração de um serviço: uma barra a cada minuto e meio, à escala de 60 minutos (300 de largura) ----------
function duracao(nome, minutos) {
  const { o } = ondaQueCabe(nome, {}, { x0: 0, largura: 999, meia: 14, cy: 18 });
  const env = o.flatMap((p) => p.grupos.flatMap((gr) => gr.barras));
  const N = Math.round(minutos / 1.5);
  const amostra = [];
  for (let j = 0; j < N; j++) {
    const t = (j / (N - 1)) * (env.length - 1);
    const a = Math.floor(t);
    const b = Math.min(env.length - 1, a + 1);
    amostra.push(Math.max(0.16, env[a] + (env[b] - env[a]) * (t - a)));
  }
  // A barra j fica a meio do seu minuto e meio (de 7,5 de largura): a última acaba no minuto certo
  const linhas = amostra.map((a, j) => { const x = n(3.75 + 7.5 * j); const h = n(a * 15); return `M${x} ${n(20 - h)}V${n(20 + h)}`; }).join('');
  const guias = [75, 150, 225].map((x) => `M${x} 2V38`).join('');
  return `<svg class="duracao__onda" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="duracao__guias" d="${guias}" vector-effect="non-scaling-stroke"/><path class="duracao__fundo" d="M0 20H300" vector-effect="non-scaling-stroke"/><path class="duracao__barras" d="${linhas}" vector-effect="non-scaling-stroke"/><path class="duracao__fim" d="M${5 * minutos} 4V36" vector-effect="non-scaling-stroke"/></svg>`;
}

// ---------- Um tom: o seno de cada idade (mais agudo nas crianças), com as pontas a sair e a voltar à linha ----------
function seno(ciclos, amp = 8, fase = 0, centro = 12) {
  const pts = [];
  for (let x = 0; x <= 80; x += 0.5) {
    const env = Math.sin((Math.PI * x) / 80);
    pts.push(`${n(x)} ${n(centro - amp * env * Math.sin((2 * Math.PI * ciclos * x) / 80 + fase))}`);
  }
  return `M${pts.join('L')}`;
}

// ---------- O ecrã da videochamada: a mesma voz, mais pequena, a sair do retrato ----------
function ecra(nome) {
  const { g } = ondaQueCabe(nome, {}, { x0: 112, largura: 74, meia: 15, cy: 62, w: 3, passo: 5, entreSilabas: 2, entrePalavras: 7 });
  return g.barras.map((b) => `<rect class="${b.tonica ? 'ecra__tonica' : 'ecra__barra'}" x="${b.x}" y="${n(b.y)}" width="${b.w}" height="${b.h}" rx="${n(b.w / 2)}"/>`).join('');
}

// ---------- O link de WhatsApp ----------
const wa = (texto) => `https://wa.me/351900000003?text=${encodeURIComponent(texto)}`;

module.exports = { cena, CENA };
if (require.main === module) {
let html = fs.readFileSync(path.join(__dirname, 'modelo.html'), 'utf8');
html = html
  .replace('{{CENA}}', () => cena(NOME))
  .replace(/\{\{AREA:([^}]+)\}\}/g, (_, t) => ondaPequena(t, { classe: 'area__onda' }))
  .replace(/\{\{TEXTO:([^}]+)\}\}/g, (_, t) => ondaPequena(t, { classe: 'texto__onda', meia: 9, w: 2.6, passo: 4.4 }))
  .replace('{{TOPO}}', () => ondaPequena(NOME, { classe: 'topo__onda', meia: 9, w: 2.4, passo: 4, entreSilabas: 2, entrePalavras: 6 }))
  .replace('{{ASSINATURA}}', () => ondaPequena(NOME, { classe: 'assinatura', meia: 22, w: 4, passo: 7, entreSilabas: 5, entrePalavras: 18 }))
  .replace(/\{\{RODAPE\}\}/g, () => ondaPequena(NOME, { classe: 'rodape__onda', meia: 8, w: 2.4, passo: 4, entreSilabas: 2, entrePalavras: 6 }))
  .replace(/\{\{SERVICO:([^:}]+):(\d+)\}\}/g, (_, t, m) => duracao(t, +m))
  .replace(/\{\{SENO:([\d.]+):([\d.]+):([\d.]+)(?::([\d.]+))?\}\}/g, (_, c, a, f, y) => seno(+c, +a, +f, y ? +y : 12))
  .replace('{{ECRA}}', () => ecra(NOME))
  .replace(/\{\{WA:([^}]+)\}\}/g, (_, t) => wa(t));
const sobra = html.match(/\{\{[^}]*\}\}/g);
if (sobra) throw new Error(`Ficou por trocar: ${sobra.join(', ')}`);
fs.writeFileSync(SAIDA, html);
console.log(`Escrito ${SAIDA} (${(html.length / 1024).toFixed(1)} KB)`);
}
