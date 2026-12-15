// O movimento da app (14/12/2026): animações curtas onde alguma coisa muda, e nenhuma para quem pediu menos movimento
// no sistema (prefers-reduced-motion). Corre só no browser.

export const MOLA = 'cubic-bezier(.34, 1.56, .64, 1)';
export const SUAVE = 'cubic-bezier(.2, .8, .2, 1)';
export const SAIR = 'cubic-bezier(.5, 0, .75, 0)';

export const movimentoReduzido = () => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** element.animate, ou null (sem animação): com menos movimento, ou num browser sem a Web Animations API */
export function animar(elemento, quadros, opcoes) {
  if (!elemento?.animate || movimentoReduzido()) return null;
  return elemento.animate(quadros, opcoes);
}

/** Espera pelo fim de uma animação (ou por nada, se não houve animação) */
export const acabou = (animacao) => (animacao ? animacao.finished.then(() => {}, () => {}) : Promise.resolve());

/** Um toque no telemóvel (só no Android: o iPhone não deixa) */
export function vibrar(ms = 8) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Sem vibração
  }
}

/** Abana um elemento (um «não» sem palavras: um campo por preencher, um passo que não muda) */
export const abanar = (elemento, forca = 6) =>
  animar(elemento, [{ transform: 'none' }, { transform: `translateX(-${forca}px)` }, { transform: `translateX(${forca - 1}px)` }, { transform: `translateX(-${Math.round(forca / 2)}px)` }, { transform: 'none' }], { duration: 360 });
