// Identidade 2: símbolo "o aberto" e logótipo com o nome em Instrument Serif (letras convertidas em formas).
// Uso: node marca-v2.cjs <pasta da app> <pasta das letras TTF> <pasta de saída> [previsao]
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const opentype = require('opentype.js');

const [APP, LETRAS, SAIDA, MODO] = process.argv.slice(2);
// O createRequire só aceita caminhos absolutos (os relativos, como no LEIA-ME da marca, convertem-se aqui)
const sharp = createRequire(path.resolve(APP, 'package.json'))('sharp');
fs.mkdirSync(SAIDA, { recursive: true });

const COR = { pinho: '#14352D', papel: '#FAF7F2', alperce: '#F2A65A' };
const regular = opentype.loadSync(path.join(LETRAS, 'InstrumentSerif-Regular.ttf'));
const italico = opentype.loadSync(path.join(LETRAS, 'InstrumentSerif-Italic.ttf'));

const rad = (g) => (g * Math.PI) / 180;
const f = (n) => Number(n.toFixed(2));

// ---------- Símbolo: um anel aberto em cima, à direita, e o acento a sair da abertura ----------
// Coordenadas numa grelha de 100. O anel é um traço de 12 com as pontas redondas.
// O acento (desde 16/11/2026) é um acento agudo a sério, em forma cheia: uma cunha, fina junto ao anel e redonda na
// ponta de fora, com os lados ligeiramente curvos, ao longo do raio a -57° (aponta ao centro do anel, como o traço que
// era antes). d1 e d2: as distâncias ao centro das duas pontas; r1 e r2: os raios delas; bojo: a curva dos lados.
// Experimentou-se também o anel com o traço a variar, como numa letra, mas parecia rodado (a abertura não é simétrica):
// o anel ficou como estava. As contas estão em pesquisa/19-design-da-pagina.md.
const G = { cx: 44, cy: 60, r: 27, traco: 12, abertura: [-104, -42], acento: { angulo: -57, d1: 39.5, d2: 54, r1: 2.1, r2: 6.1, bojo: 0.7 } };

function pecasDoSimbolo(g = G) {
  const p = (r, a) => [g.cx + r * Math.cos(rad(a)), g.cy + r * Math.sin(rad(a))];
  const [x1, y1] = p(g.r, g.abertura[1]);
  const [x2, y2] = p(g.r, g.abertura[0] + 360);
  const anel = `M${f(x1)} ${f(y1)}A${g.r} ${g.r} 0 1 1 ${f(x2)} ${f(y2)}`;
  // O acento: as duas pontas ao longo do raio, ligadas pelas tangentes de fora (um pouco curvas)
  const ac = g.acento;
  const s = p(ac.d1, ac.angulo);
  const B = p(ac.d2, ac.angulo);
  const u = [Math.cos(rad(ac.angulo)), Math.sin(rad(ac.angulo))];
  const v = [-u[1], u[0]];
  const gama = Math.asin((ac.r2 - ac.r1) / (ac.d2 - ac.d1));
  const n = (sinal) => [-Math.sin(gama) * u[0] + sinal * Math.cos(gama) * v[0], -Math.sin(gama) * u[1] + sinal * Math.cos(gama) * v[1]];
  const mais = (q, r, w) => [q[0] + r * w[0], q[1] + r * w[1]];
  const pt = (q) => `${f(q[0])} ${f(q[1])}`;
  const lado = (a, b, w) => `Q${pt([(a[0] + b[0]) / 2 + ac.bojo * w[0], (a[1] + b[1]) / 2 + ac.bojo * w[1]])} ${pt(b)}`;
  const b1 = mais(B, ac.r2, n(1));
  const s1 = mais(s, ac.r1, n(1));
  const s2 = mais(s, ac.r1, n(-1));
  const b2 = mais(B, ac.r2, n(-1));
  const acento = `M${pt(b1)}${lado(b1, s1, n(1))}A${ac.r1} ${ac.r1} 0 0 1 ${pt(s2)}${lado(s2, b2, n(-1))}A${ac.r2} ${ac.r2} 0 1 1 ${pt(b1)}Z`;
  // Caixa à volta de tudo (o anel com as pontas redondas, e a ponta de fora do acento)
  const meio = g.traco / 2;
  const minX = g.cx - g.r - meio;
  const maxX = Math.max(g.cx + g.r + meio, B[0] + ac.r2);
  const minY = Math.min(B[1] - ac.r2, g.cy - g.r - meio);
  const maxY = g.cy + g.r + meio;
  return { anel, acento, caixa: { minX, minY, maxX, maxY } };
}

// O símbolo em SVG: o anel em traço e o acento em forma cheia
const pecasSvg = (anelCor, acentoCor) => {
  const { anel, acento } = pecasDoSimbolo();
  return `<path d="${anel}" fill="none" stroke="${anelCor}" stroke-width="${G.traco}" stroke-linecap="round"/><path d="${acento}" fill="${acentoCor}"/>`;
};

const simboloSvg = ({ anelCor, acentoCor, margem = 0, rotulo = true }) => {
  const { anel, acento, caixa } = pecasDoSimbolo();
  const vb = [caixa.minX - margem, caixa.minY - margem, caixa.maxX - caixa.minX + margem * 2, caixa.maxY - caixa.minY + margem * 2].map(f);
  const aria = rotulo ? ' role="img" aria-label="Consultório Aberto"' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}"${aria}>${pecasSvg(anelCor, acentoCor)}</svg>`;
};

// Ícone da app: o símbolo claro em fundo pinho, dentro da zona segura dos ícones adaptáveis (80 % ao centro)
const iconeSvg = ({ tamanho, raio = 0 }) => {
  const { anel, acento, caixa } = pecasDoSimbolo();
  const largura = caixa.maxX - caixa.minX;
  const altura = caixa.maxY - caixa.minY;
  const escala = (100 * 0.56) / Math.max(largura, altura);
  const tx = 50 - (caixa.minX + largura / 2) * escala;
  const ty = 50 - (caixa.minY + altura / 2) * escala;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${tamanho}" height="${tamanho}"><rect width="100" height="100" rx="${raio}" fill="${COR.pinho}"/><g transform="translate(${f(tx)} ${f(ty)}) scale(${f(escala)})">${pecasSvg(COR.papel, COR.alperce)}</g></svg>`;
};

// ---------- Logótipo: símbolo + nome ----------
function nomeEmFormas(tamanho, comItalico) {
  const partes = comItalico ? [['Consultório ', regular], ['Aberto', italico]] : [['Consultório Aberto', regular]];
  let x = 0;
  const caminhos = [];
  for (const [texto, letra] of partes) {
    caminhos.push(letra.getPath(texto, x, 0, tamanho));
    x += letra.getAdvanceWidth(texto, tamanho);
  }
  const d = caminhos.map((c) => c.toPathData(2)).join('');
  const caixas = caminhos.map((c) => c.getBoundingBox());
  return {
    d,
    largura: x,
    minY: Math.min(...caixas.map((c) => c.y1)),
    maxY: Math.max(...caixas.map((c) => c.y2)),
  };
}

function logotipoSvg({ corNome, anelCor, acentoCor, comItalico }) {
  const tamanho = 100;
  const nome = nomeEmFormas(tamanho, comItalico);
  const alturaMaiusculas = 0.72 * tamanho;
  const { anel, acento, caixa } = pecasDoSimbolo();
  // O anel (sem o acento) fica com a altura das maiúsculas mais um pouco, assente na linha de base
  const diametro = 2 * (G.r + G.traco / 2);
  const escala = (alturaMaiusculas * 1.08) / diametro;
  const baseAnel = G.cy + G.r + G.traco / 2; // fundo do anel, na grelha do símbolo
  const tx = -caixa.minX * escala;
  const ty = -baseAnel * escala + alturaMaiusculas * 0.02; // um nadinha abaixo da linha de base, como as letras redondas
  const larguraSimbolo = (caixa.maxX - caixa.minX) * escala;
  const espaco = tamanho * 0.22;
  const xNome = larguraSimbolo + espaco;
  const topo = Math.min(caixa.minY * escala + ty, nome.minY);
  const fundo = Math.max(nome.maxY, ty + baseAnel * escala);
  const margem = 4;
  const vb = [-margem, topo - margem, xNome + nome.largura + margem * 2, fundo - topo + margem * 2].map(f);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}" role="img" aria-label="Consultório Aberto"><g transform="translate(${f(tx)} ${f(ty)}) scale(${f(escala)})">${pecasSvg(anelCor, acentoCor)}</g><path transform="translate(${f(xNome)} 0)" fill="${corNome}" d="${nome.d}"/></svg>`;
}

// ICO com imagens PNG lá dentro (formato aceite por todos os browsers desde o Windows Vista)
function ico(pngs) {
  const cabecalho = Buffer.alloc(6);
  cabecalho.writeUInt16LE(0, 0);
  cabecalho.writeUInt16LE(1, 2);
  cabecalho.writeUInt16LE(pngs.length, 4);
  let deslocamento = 6 + 16 * pngs.length;
  const entradas = pngs.map(({ tamanho, dados }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(tamanho >= 256 ? 0 : tamanho, 0);
    e.writeUInt8(tamanho >= 256 ? 0 : tamanho, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(dados.length, 8);
    e.writeUInt32LE(deslocamento, 12);
    deslocamento += dados.length;
    return e;
  });
  return Buffer.concat([cabecalho, ...entradas, ...pngs.map((p) => p.dados)]);
}

const png = (svg, largura) => sharp(Buffer.from(svg), { density: 300 }).resize({ width: largura }).png().toBuffer();

(async () => {
  const logos = {
    'logotipo-claro': logotipoSvg({ corNome: COR.pinho, anelCor: COR.pinho, acentoCor: COR.alperce, comItalico: true }),
    'logotipo-escuro': logotipoSvg({ corNome: COR.papel, anelCor: COR.papel, acentoCor: COR.alperce, comItalico: true }),
    'logotipo-claro-regular': logotipoSvg({ corNome: COR.pinho, anelCor: COR.pinho, acentoCor: COR.alperce, comItalico: false }),
    simbolo: simboloSvg({ anelCor: COR.pinho, acentoCor: COR.alperce }),
    'simbolo-escuro': simboloSvg({ anelCor: COR.papel, acentoCor: COR.alperce }),
  };

  if (MODO === 'previsao') {
    // Folha de comparação: logótipos com e sem itálico, em tamanhos de cabeçalho, e os ícones
    const linhas = [
      [logos['logotipo-claro-regular'], 360, COR.papel],
      [logos['logotipo-claro'], 360, COR.papel],
      [logos['logotipo-claro'], 172, COR.papel],
      [logos['logotipo-escuro'], 360, COR.pinho],
    ];
    const camadas = [];
    let topo = 0;
    for (const [svg, largura, fundo] of linhas) {
      const imagem = await png(svg, largura);
      const { height } = await sharp(imagem).metadata();
      const caixa = await sharp({ create: { width: 900, height: height + 50, channels: 3, background: fundo } }).png().toBuffer();
      camadas.push({ input: caixa, top: topo, left: 0 }, { input: imagem, top: topo + 25, left: 40 });
      topo += height + 50;
    }
    let esquerda = 40;
    for (const tamanho of [180, 64, 32, 16]) {
      const imagem = await png(iconeSvg({ tamanho, raio: 22 }), tamanho);
      camadas.push({ input: imagem, top: topo + 20, left: esquerda });
      esquerda += tamanho + 40;
    }
    await sharp({ create: { width: 900, height: topo + 220, channels: 3, background: COR.papel } }).composite(camadas).png().toFile(path.join(SAIDA, 'previsao.png'));
    console.log('previsão: regular, itálico, itálico a 172 px (cabeçalho), escuro, ícones 180/64/32/16');
    return;
  }

  // Ficheiros finais
  for (const nome of ['logotipo-claro', 'logotipo-escuro', 'simbolo', 'simbolo-escuro']) fs.writeFileSync(path.join(SAIDA, `${nome}.svg`), logos[nome]);
  fs.writeFileSync(path.join(SAIDA, 'icone.svg'), iconeSvg({ tamanho: 512, raio: 0 }));
  const icones = { 'icone-app-1024.png': [1024, 0], 'icon-512.png': [512, 0], 'icon-192.png': [192, 0], 'apple-touch-icon.png': [180, 0], 'favicon-48.png': [48, 22], 'favicon-32.png': [32, 22], 'favicon-16.png': [16, 22] };
  for (const [nome, [tamanho, raio]] of Object.entries(icones)) fs.writeFileSync(path.join(SAIDA, nome), await png(iconeSvg({ tamanho, raio }), tamanho));
  fs.writeFileSync(
    path.join(SAIDA, 'favicon.ico'),
    ico(await Promise.all([16, 32, 48].map(async (tamanho) => ({ tamanho, dados: await png(iconeSvg({ tamanho, raio: 22 }), tamanho) })))),
  );
  // PNG para o kit da marca
  for (const nome of ['logotipo-claro', 'logotipo-escuro', 'simbolo', 'simbolo-escuro']) fs.writeFileSync(path.join(SAIDA, `${nome}.png`), await png(logos[nome], nome.startsWith('logotipo') ? 1600 : 600));

  // O nome sozinho, para quando o símbolo já aparece ao lado
  for (const [ficheiro, cor] of [['nome-claro', COR.pinho], ['nome-escuro', COR.papel]]) {
    const nome = nomeEmFormas(100, true);
    const vb = [-4, nome.minY - 4, nome.largura + 8, nome.maxY - nome.minY + 8].map(f);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}" role="img" aria-label="Consultório Aberto"><path fill="${cor}" d="${nome.d}"/></svg>`;
    fs.writeFileSync(path.join(SAIDA, `${ficheiro}.svg`), svg);
    fs.writeFileSync(path.join(SAIDA, `${ficheiro}.png`), await png(svg, 1400));
  }

  // O símbolo e o logótipo de cada profissão: o acento na cor da profissão, lida de modelos/site/profissoes.json (o único
  // sítio onde se mudam). Claro, para fundos claros (o anel pinho), e escuro, para fundos escuros (o anel papel).
  const profissoes = JSON.parse(fs.readFileSync(path.join(APP, 'modelos', 'site', 'profissoes.json'), 'utf8'));
  for (const [profissao, { cor }] of Object.entries(profissoes)) {
    const versoes = {
      [`simbolo-${profissao}`]: simboloSvg({ anelCor: COR.pinho, acentoCor: cor }),
      [`simbolo-${profissao}-escuro`]: simboloSvg({ anelCor: COR.papel, acentoCor: cor }),
      [`logotipo-${profissao}-claro`]: logotipoSvg({ corNome: COR.pinho, anelCor: COR.pinho, acentoCor: cor, comItalico: true }),
      [`logotipo-${profissao}-escuro`]: logotipoSvg({ corNome: COR.papel, anelCor: COR.papel, acentoCor: cor, comItalico: true }),
    };
    for (const [nome, svg] of Object.entries(versoes)) {
      fs.writeFileSync(path.join(SAIDA, `${nome}.svg`), svg);
      fs.writeFileSync(path.join(SAIDA, `${nome}.png`), await png(svg, nome.startsWith('logotipo') ? 1600 : 600));
    }
  }

  // A paleta
  const paleta = [
    ['Pinho', '#14352D', COR.papel],
    ['Papel', '#FAF7F2', COR.pinho],
    ['Linho', '#F1ECE3', COR.pinho],
    ['Alperce', '#F2A65A', COR.pinho],
    ['Salva', '#DCE6D5', COR.pinho],
    ['Grafite', '#4D5A54', COR.papel],
  ];
  const amostras = paleta
    .map(([nome, hex, texto], i) => `<g transform="translate(${i * 200} 0)"><rect width="200" height="260" fill="${hex}" stroke="#E5DFD4"/><text x="20" y="200" font-family="Georgia, serif" font-size="26" fill="${texto}">${nome}</text><text x="20" y="232" font-family="Arial, sans-serif" font-size="18" fill="${texto}">${hex}</text></g>`)
    .join('');
  fs.writeFileSync(path.join(SAIDA, 'paleta.png'), await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="260">${amostras}</svg>`)).png().toBuffer());

  console.log(fs.readdirSync(SAIDA).join('\n'));
})();
