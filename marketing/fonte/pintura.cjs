// Um consultório pintado por código, pincelada a pincelada, para a story 45 («Mostra-nos o teu consultório»), desde
// 16/11/2026: node marketing/fonte/pintura.cjs (escreve fotografias/consultorio-pintado.jpg; depois, gerar.cjs --so 45).
// A cena define-se com formas simples (a referência: a parede, a janela, os dois cadeirões, a mesa, a planta, o
// candeeiro e o tapete, nas cores da marca). A pintura faz-se por camadas de pinceladas, das largas às finas: cada
// pincelada tem a cor da referência nesse ponto, segue a direção das formas (perpendicular à mudança de luz) e só entra
// onde a tela ainda está longe da referência. Os números ao acaso têm semente: a pintura sai igual de cada vez.
// A pincelada nota-se só de perto (o primeiro ensaio, com riscos de cerdas e a cor a variar muito, parecia demasiado
// pincelado e amador): a tela começa com as cores da cena desfocadas, a cor de cada pincelada varia pouco, e há uma
// camada fina a mais, que define as formas.
// Só para peças leves (pesquisa/19): nas do produto, as capturas verdadeiras da app. Para outra cena, muda CENA.
const path = require('node:path');
const sharp = require(path.join(__dirname, '..', '..', 'app', 'node_modules', 'sharp'));
const W = 1080;
const H = 1920;
const SAIDA = path.join(__dirname, 'fotografias');

// Números ao acaso, mas sempre os mesmos (a pintura sai igual de cada vez)
let semente = 20261116;
const acaso = () => {
  semente = (semente * 1664525 + 1013904223) >>> 0;
  return semente / 4294967296;
};

// ---------- A cena de referência ----------
const cadeirao = (x, cores, espelho = false) => {
  const [costas, sombra, assento, braco1, braco2] = cores;
  const g = `
    <ellipse cx="${x + 165}" cy="1408" rx="190" ry="26" fill="#3B2415" opacity="0.32"/>
    <line x1="${x + 45}" y1="1335" x2="${x + 35}" y2="1402" stroke="#4E3120" stroke-width="15" stroke-linecap="round"/>
    <line x1="${x + 285}" y1="1335" x2="${x + 295}" y2="1402" stroke="#4E3120" stroke-width="15" stroke-linecap="round"/>
    <path d="M${x + 20},1015 q0,-78 78,-78 h134 q78,0 78,78 v245 h-290 z" fill="${costas}"/>
    <path d="M${x + 215},937 h17 q78,0 78,78 v245 h-95 z" fill="${sombra}"/>
    <rect x="${x + 30}" y="1296" width="270" height="48" rx="14" fill="${sombra}"/>
    <rect x="${x + 38}" y="1212" width="254" height="92" rx="30" fill="${assento}"/>
    <rect x="${x}" y="1128" width="58" height="208" rx="27" fill="${braco1}"/>
    <rect x="${x + 272}" y="1128" width="58" height="208" rx="27" fill="${braco2}"/>`;
  return espelho ? `<g transform="translate(${2 * x + 330} 0) scale(-1 1)">${g}</g>` : g;
};
const folha = (x0, y0, x1, y1, largura, cor) => {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const n = Math.hypot(dx, dy);
  const px = (-dy / n) * largura;
  const py = (dx / n) * largura;
  return `<path d="M${x0},${y0} Q${mx + px},${my + py} ${x1},${y1} Q${mx - px},${my - py} ${x0},${y0}z" fill="${cor}"/>`;
};
const CENA = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="parede" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#10302A"/><stop offset="0.55" stop-color="#184237"/><stop offset="1" stop-color="#225446"/></linearGradient>
    <linearGradient id="chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CC9E70"/><stop offset="1" stop-color="#9C6A42"/></linearGradient>
    <radialGradient id="brilho"><stop offset="0" stop-color="#FFE9B8" stop-opacity="0.75"/><stop offset="1" stop-color="#FFE9B8" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="1240" fill="url(#parede)"/>
  <!-- A janela, com a luz quente do fim da tarde -->
  <rect x="452" y="838" width="500" height="330" rx="6" fill="#0E2A23"/>
  <rect x="470" y="856" width="464" height="294" fill="#F4D9A6"/>
  <rect x="470" y="1040" width="464" height="110" fill="#EDBE84"/>
  <circle cx="800" cy="1010" r="46" fill="#FBEFD0"/>
  <rect x="694" y="856" width="16" height="294" fill="#0E2A23"/>
  <rect x="470" y="994" width="464" height="14" fill="#0E2A23"/>
  <rect y="1240" width="${W}" height="680" fill="url(#chao)"/>
  <rect y="1222" width="${W}" height="22" fill="#0E2A23"/>
  <!-- A luz no chão -->
  <polygon points="455,1246 1080,1246 1080,1492 800,1548 360,1420" fill="#F1CC9A" opacity="0.72"/>
  <!-- O tapete -->
  <ellipse cx="540" cy="1650" rx="505" ry="172" fill="#173B32"/>
  <ellipse cx="540" cy="1650" rx="440" ry="140" fill="none" stroke="#2F6656" stroke-width="16"/>
  <!-- A planta, atrás do cadeirão da esquerda -->
  ${folha(74, 1160, 20, 850, 34, '#3C8266')}
  ${folha(78, 1160, 96, 790, 36, '#55A481')}
  ${folha(82, 1160, 186, 852, 34, '#2F6E57')}
  ${folha(70, 1165, -18, 965, 30, '#4A9675')}
  ${folha(86, 1165, 236, 968, 30, '#62B08D')}
  ${folha(80, 1165, 140, 905, 26, '#3F8A6B')}
  <path d="M30,1150 h104 l-14,96 h-76 z" fill="#C4703E"/>
  <path d="M96,1150 h38 l-14,96 h-30 z" fill="#A85A2E"/>
  <!-- O candeeiro de pé, à direita -->
  <circle cx="1008" cy="884" r="150" fill="url(#brilho)"/>
  <line x1="1008" y1="915" x2="1008" y2="1236" stroke="#0C231D" stroke-width="10"/>
  <path d="M968,838 h80 l24,80 h-128 z" fill="#F8E4B4"/>
  <path d="M1020,838 h28 l24,80 h-40 z" fill="#E9C98A"/>
  <!-- Os dois cadeirões, frente a frente, e a mesa com a chávena -->
  ${cadeirao(120, ['#DCE6D5', '#B3C6AC', '#E8EFE2', '#C6D5BE', '#A9BDA2'])}
  ${cadeirao(640, ['#F0A65C', '#D2803A', '#F7BC7C', '#E3964D', '#C27432'], true)}
  <ellipse cx="545" cy="1452" rx="46" ry="10" fill="#3B2415" opacity="0.4"/>
  <line x1="545" y1="1338" x2="545" y2="1446" stroke="#5A3921" stroke-width="13"/>
  <ellipse cx="545" cy="1334" rx="66" ry="17" fill="#7A5030"/>
  <ellipse cx="545" cy="1330" rx="66" ry="15" fill="#8E603B"/>
  <rect x="528" y="1298" width="32" height="26" rx="5" fill="#FAF7F2"/>
  <path d="M560,1304 q14,2 0,14" fill="none" stroke="#FAF7F2" stroke-width="5"/>
</svg>`;

const cru = async (imagem) => {
  const { data } = await imagem.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return data;
};
const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

(async () => {
  const referencia = await sharp(Buffer.from(CENA)).png().toBuffer();

  // A tela começa com as cores da cena muito desfocadas: entre as pinceladas não se vê outro fundo
  let tela = await sharp(referencia).blur(28).png().toBuffer();
  const CAMADAS = [
    { raio: 46, passo: 62, limiar: 0, comprimento: 5, opacidade: 0.95 },
    { raio: 24, passo: 30, limiar: 18, comprimento: 6, opacidade: 0.92 },
    { raio: 12, passo: 15, limiar: 15, comprimento: 6, opacidade: 0.9 },
    { raio: 6, passo: 8, limiar: 14, comprimento: 7, opacidade: 0.9 },
    { raio: 3.2, passo: 4, limiar: 17, comprimento: 7, opacidade: 0.92 },
    { raio: 1.8, passo: 3, limiar: 16, comprimento: 8, opacidade: 0.95 },
  ];
  let total = 0;
  for (const [n, camada] of CAMADAS.entries()) {
    const { raio, passo, limiar, comprimento, opacidade } = camada;
    // A referência desfocada à medida do pincel: um pincel largo não vê pormenores
    const ref = await cru(sharp(referencia).blur(Math.max(0.6, raio / 2.4)));
    const atual = await cru(sharp(tela));
    const em = (dados, x, y) => {
      const i = (Math.max(0, Math.min(H - 1, Math.round(y))) * W + Math.max(0, Math.min(W - 1, Math.round(x)))) * 3;
      return [dados[i], dados[i + 1], dados[i + 2]];
    };
    const lum = (x, y) => {
      const [r, g, b] = em(ref, x, y);
      return 0.3 * r + 0.59 * g + 0.11 * b;
    };
    const dif = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const pinceladas = [];
    for (let gy = passo / 2; gy < H; gy += passo) {
      for (let gx = passo / 2; gx < W; gx += passo) {
        // O ponto da célula onde a tela está mais longe da referência
        let melhor = null;
        let erroMedio = 0;
        for (let k = 0; k < 6; k++) {
          const x = gx + (acaso() - 0.5) * passo;
          const y = gy + (acaso() - 0.5) * passo;
          const e = dif(em(ref, x, y), em(atual, x, y));
          erroMedio += e / 6;
          if (!melhor || e > melhor.e) melhor = { x, y, e };
        }
        if (erroMedio < limiar) continue;
        const cor = em(ref, melhor.x, melhor.y);
        // A espinha da pincelada: segue as formas (perpendicular à mudança de luz); onde não há formas, a parede pinta-se
        // quase na vertical e o chão quase na horizontal
        const pontos = [[melhor.x, melhor.y]];
        let [x, y] = [melhor.x, melhor.y];
        let dirAnterior = null;
        for (let s = 0; s < comprimento; s++) {
          const d = Math.max(2, raio * 0.6);
          const gxl = lum(x + d, y) - lum(x - d, y);
          const gyl = lum(x, y + d) - lum(x, y - d);
          let dir;
          if (Math.hypot(gxl, gyl) > 5) dir = [-gyl, gxl];
          else {
            const base = y < 1235 ? Math.PI / 2 - 0.35 : 0.06;
            const a = base + Math.sin(x / 170 + y / 230) * 0.2 + (acaso() - 0.5) * 0.22;
            dir = [Math.cos(a), Math.sin(a)];
          }
          const m = Math.hypot(dir[0], dir[1]);
          dir = [dir[0] / m, dir[1] / m];
          if (dirAnterior && dir[0] * dirAnterior[0] + dir[1] * dirAnterior[1] < 0) dir = [-dir[0], -dir[1]];
          // Curva suave: a direção nova mistura-se com a anterior
          if (dirAnterior) {
            dir = [dir[0] * 0.6 + dirAnterior[0] * 0.4, dir[1] * 0.6 + dirAnterior[1] * 0.4];
            const m2 = Math.hypot(dir[0], dir[1]);
            dir = [dir[0] / m2, dir[1] / m2];
          }
          x += dir[0] * raio * 1.15;
          y += dir[1] * raio * 1.15;
          if (x < -raio || y < -raio || x > W + raio || y > H + raio) break;
          // Para quando a cor da pincelada já não serve ali melhor do que o que lá está
          if (s > 0 && dif(em(ref, x, y), cor) > dif(em(ref, x, y), em(atual, x, y))) break;
          pontos.push([x, y]);
          dirAnterior = dir;
        }
        if (pontos.length < 2) pontos.push([melhor.x + raio * 0.9, melhor.y + (acaso() - 0.5) * raio]);
        // A cor, com a variação de uma mistura feita à mão
        const v = (acaso() - 0.5) * 7;
        const tom = [cor[0] + v + (acaso() - 0.5) * 3.5, cor[1] + v + (acaso() - 0.5) * 3.5, cor[2] + v + (acaso() - 0.5) * 3.5];
        const d = 'M' + pontos.map(([px, py], i) => (i ? 'L' : '') + px.toFixed(1) + ' ' + py.toFixed(1)).join('');
        const largura = raio * 2 * (0.75 + acaso() * 0.4);
        let svg = `<path d="${d}" stroke="${hex(...tom)}" stroke-width="${largura.toFixed(1)}" stroke-opacity="${opacidade}"/>`;
        // As cerdas: dois riscos finos dentro da pincelada, um mais claro e um mais escuro, quase sem se verem
        if (raio >= 6) {
          const desvio = largura * 0.22;
          const [p0, p1] = [pontos[0], pontos[pontos.length - 1]];
          const nx = -(p1[1] - p0[1]);
          const ny = p1[0] - p0[0];
          const nm = Math.hypot(nx, ny) || 1;
          for (const [lado, mais] of [[1, 16], [-1, -14]]) {
            const dd = 'M' + pontos.map(([px, py], i) => (i ? 'L' : '') + (px + (nx / nm) * desvio * lado).toFixed(1) + ' ' + (py + (ny / nm) * desvio * lado).toFixed(1)).join('');
            svg += `<path d="${dd}" stroke="${hex(tom[0] + mais, tom[1] + mais, tom[2] + mais)}" stroke-width="${(largura * 0.16).toFixed(1)}" stroke-opacity="0.14"/>`;
          }
        }
        pinceladas.push(svg);
      }
    }
    // Baralhadas, para não se notar a grelha
    for (let i = pinceladas.length - 1; i > 0; i--) {
      const j = Math.floor(acaso() * (i + 1));
      [pinceladas[i], pinceladas[j]] = [pinceladas[j], pinceladas[i]];
    }
    const camadaSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${pinceladas.join('')}</g></svg>`;
    tela = await sharp(tela).composite([{ input: Buffer.from(camadaSvg) }]).png().toBuffer();
    total += pinceladas.length;
    console.log(`camada ${n + 1}: pincel de ${raio * 2} px, ${pinceladas.length} pinceladas`);
  }
  // O grão da tela, muito leve
  const grao = await sharp({ create: { width: W, height: H, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 9 } } }).blur(0.6).png().toBuffer();
  tela = await sharp(tela).composite([{ input: grao, blend: 'soft-light' }]).png().toBuffer();
  await sharp(tela).jpeg({ quality: 90 }).toFile(path.join(SAIDA, 'consultorio-pintado.jpg'));
  console.log(`ok: ${total} pinceladas`);
})();
