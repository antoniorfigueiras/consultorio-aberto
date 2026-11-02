// As cores de uma fotografia (a sala, a porta ou o retrato), para a paleta do site partir delas. Recebe os píxeis de uma
// amostra pequena (64×64): no /comecar vêm de um canvas, no browser, para a fotografia não sair do telemóvel antes de
// "Enviar"; no servidor, do sharp. Agrupa as cores em 5 (k-means em OKLab), sempre da mesma maneira, para o browser e o
// servidor darem o mesmo resultado. Corre no browser e no servidor.
import { linearParaOklab, oklabParaOklch, oklchParaHex } from './cor.js';

const paraLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const GRUPOS = 5;
const VOLTAS = 12;

// Cinzento: quase sem cor. Pele: os tons quentes médios de um rosto (só se ignoram no retrato, para a madeira de uma
// sala continuar a contar)
const cinzento = ([, C]) => C < 0.03;
const pele = ([L, C, h]) => h >= 20 && h <= 75 && C >= 0.03 && C <= 0.13 && L >= 0.45 && L <= 0.9;

/**
 * As cores principais de uma imagem. pixeis: RGBA (canvas) ou RGB (sharp), de 0 a 255; canais: 4 ou 3.
 * retrato: true ignora os tons de pele. Devolve até 5 cores { L, C, h, peso, hex }, das mais interessantes para as
 * menos (as que têm cor e ocupam mais espaço primeiro); os cinzentos ficam no fim.
 */
export function coresDaImagem(pixeis, { canais = 4, retrato = false } = {}) {
  const pontos = [];
  for (let i = 0; i + canais - 1 < pixeis.length; i += canais) {
    if (canais === 4 && pixeis[i + 3] < 128) continue;
    const lab = linearParaOklab([pixeis[i], pixeis[i + 1], pixeis[i + 2]].map((c) => paraLinear(c / 255)));
    if (retrato && pele(oklabParaOklch(lab))) continue;
    pontos.push(lab);
  }
  if (pontos.length < GRUPOS) return [];

  // Os centros iniciais: pontos espalhados pela luz (ordenados por L), sempre os mesmos para a mesma imagem
  const ordenados = [...pontos].sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  let centros = Array.from({ length: GRUPOS }, (_, i) => ordenados[Math.floor(((i + 0.5) / GRUPOS) * ordenados.length)]);
  let grupos = [];
  for (let volta = 0; volta < VOLTAS; volta++) {
    grupos = centros.map(() => ({ soma: [0, 0, 0], total: 0 }));
    for (const ponto of pontos) {
      let melhor = 0;
      let menor = Infinity;
      centros.forEach((centro, i) => {
        const d = (ponto[0] - centro[0]) ** 2 + (ponto[1] - centro[1]) ** 2 + (ponto[2] - centro[2]) ** 2;
        if (d < menor) {
          menor = d;
          melhor = i;
        }
      });
      const grupo = grupos[melhor];
      grupo.soma[0] += ponto[0];
      grupo.soma[1] += ponto[1];
      grupo.soma[2] += ponto[2];
      grupo.total++;
    }
    centros = grupos.map((grupo, i) => (grupo.total ? grupo.soma.map((v) => v / grupo.total) : centros[i]));
  }

  return grupos
    .map((grupo, i) => ({ oklch: oklabParaOklch(centros[i]), peso: grupo.total / pontos.length }))
    .filter((cor) => cor.peso > 0)
    .map(({ oklch: [L, C, h], peso }) => ({ L: arredondar(L), C: arredondar(C), h: Math.round(h), peso: arredondar(peso), hex: oklchParaHex([L, C, h]) }))
    .sort((a, b) => Number(cinzento([a.L, a.C])) - Number(cinzento([b.L, b.C])) || b.peso * (b.C + 0.02) - a.peso * (a.C + 0.02));
}

const arredondar = (n) => Math.round(n * 1000) / 1000;

/**
 * A cor base de uma fotografia, para a paleta: a primeira cor com cor a sério (croma de 0,04 ou mais) e que ocupa pelo
 * menos 5% da imagem. Sem nenhuma (uma sala toda branca e cinzenta), null: a paleta parte então do gosto da pessoa.
 * Devolve { matiz, croma }.
 */
export function corBase(cores) {
  const escolhida = cores.find((cor) => cor.C >= 0.04 && cor.peso >= 0.05);
  return escolhida ? { matiz: escolhida.h, croma: escolhida.C } : null;
}
