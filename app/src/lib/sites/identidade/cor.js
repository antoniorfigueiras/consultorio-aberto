// As contas de cor da identidade de cada site: OKLCH (onde a luminosidade se percebe como o olho a vê), sRGB e o
// contraste da WCAG. Escritas à mão, sem dependências. Corre no browser e no servidor (imports com .js).
// Fórmulas de Björn Ottosson (https://bottosson.github.io/posts/oklab/) e da WCAG 2.2 (luminância relativa).

const paraLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const deLinear = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** Linear sRGB (0–1) → OKLab */
export function linearParaOklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab → linear sRGB (pode sair de 0–1: fora da gama) */
export function oklabParaLinear([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export const oklchParaOklab = ([L, C, h]) => [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)];

export function oklabParaOklch([L, a, b]) {
  const C = Math.hypot(a, b);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return [L, C, C < 1e-6 ? 0 : (h + 360) % 360];
}

/** sRGB de 8 bits (0–255) → OKLCH */
export const rgbParaOklch = ([r, g, b]) => oklabParaOklch(linearParaOklab([r, g, b].map((c) => paraLinear(c / 255))));

const dentroDaGama = (linear) => linear.every((c) => c >= -0.0001 && c <= 1.0001);

/**
 * OKLCH → sRGB de 8 bits. Uma cor fora do sRGB volta para dentro baixando o croma aos poucos (o tom e a luz ficam),
 * para a cor continuar a ser a que se escolheu, só menos viva.
 */
export function oklchParaRgb([L, C, h]) {
  let croma = C;
  let linear = oklabParaLinear(oklchParaOklab([L, croma, h]));
  if (!dentroDaGama(linear)) {
    let baixo = 0;
    let alto = C;
    for (let i = 0; i < 24; i++) {
      croma = (baixo + alto) / 2;
      if (dentroDaGama(oklabParaLinear(oklchParaOklab([L, croma, h])))) baixo = croma;
      else alto = croma;
    }
    croma = baixo;
    linear = oklabParaLinear(oklchParaOklab([L, croma, h]));
  }
  return linear.map((c) => Math.round(Math.min(1, Math.max(0, deLinear(Math.min(1, Math.max(0, c))))) * 255));
}

export const rgbParaHex = (rgb) => `#${rgb.map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
export const hexParaRgb = (hex) => [1, 3, 5].map((i) => parseInt(String(hex).slice(i, i + 2), 16));
export const oklchParaHex = (oklch) => rgbParaHex(oklchParaRgb(oklch));

/** A luminância relativa da WCAG, de uma cor em hexadecimal */
export function luminancia(hex) {
  const [r, g, b] = hexParaRgb(hex).map((c) => paraLinear(c / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** O contraste da WCAG entre duas cores (1 a 21), medido no hexadecimal já arredondado, como o browser o mostra */
export function contraste(hexA, hexB) {
  const [a, b] = [luminancia(hexA), luminancia(hexB)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

/** A distância entre duas cores em OKLab (0 = iguais; 0,1 já se distingue bem) */
export function distancia(hexA, hexB) {
  const [a, b] = [hexA, hexB].map((hex) => linearParaOklab(hexParaRgb(hex).map((c) => paraLinear(c / 255))));
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/**
 * A luminosidade (L de OKLCH) mais perto da preferida, entre min e max, com que a cor (croma C, tom h) tem pelo menos
 * o contraste pedido com todas as cores de referência. Procura dos dois lados da preferida, de 0,005 em 0,005. Se não
 * houver nenhuma no intervalo, alarga até ao preto ou ao branco (há sempre uma). Devolve { L, hex }.
 */
export function luzComContraste({ C, h, contra, minimo, preferida, min = 0, max = 1 }) {
  const serve = (L) => {
    const hex = oklchParaHex([L, C, h]);
    return contra.every((outra) => contraste(hex, outra) >= minimo) ? hex : null;
  };
  for (const [de, ate] of [
    [min, max],
    [0, 1],
  ]) {
    for (let passo = 0; passo <= 200; passo++) {
      for (const L of [preferida - passo * 0.005, preferida + passo * 0.005]) {
        if (L < de || L > ate) continue;
        const hex = serve(L);
        if (hex) return { L, hex };
      }
      if (preferida - passo * 0.005 < de && preferida + passo * 0.005 > ate) break;
    }
  }
  // Sem saída (não devia acontecer): o preto ou o branco, o que contrastar mais
  const preto = contra.every((outra) => contraste('#000000', outra) >= minimo);
  return preto ? { L: 0, hex: '#000000' } : { L: 1, hex: '#FFFFFF' };
}

/** O tom (h) dentro de 0–360 */
export const tom = (h) => ((h % 360) + 360) % 360;
