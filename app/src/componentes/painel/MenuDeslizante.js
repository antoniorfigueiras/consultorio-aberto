'use client';

import { useLayoutEffect, useRef, useState } from 'react';

const semMovimento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * A linha do menu do painel quando não cabe (no telemóvel, ou numa janela estreita): desliza com o dedo, com a roda do
 * rato, arrastando com o rato ou com as setas dos lados, que só aparecem quando há mais para esse lado. A página de
 * agora fica à vista. Quem usa o teclado chega a cada ligação com o Tab, e o browser trá-la para a vista.
 */
export default function MenuDeslizante({ children }) {
  const linha = useRef(null);
  const arrasto = useRef(null);
  const [mais, setMais] = useState({ esquerda: false, direita: false });

  const medir = () => {
    const caixa = linha.current;
    if (caixa) setMais({ esquerda: caixa.scrollLeft > 2, direita: caixa.scrollLeft + caixa.clientWidth < caixa.scrollWidth - 2 });
  };

  // Antes de pintar: ao mudar de página sem recarregar, o menu já aparece com a página nova à vista, sem saltar
  useLayoutEffect(() => {
    const caixa = linha.current;
    const atual = caixa.querySelector('[aria-current="page"]');
    if (atual) caixa.scrollLeft = Math.max(0, atual.offsetLeft + atual.offsetWidth / 2 - caixa.clientWidth / 2);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(caixa);
    // A roda do rato desliza o menu para o lado enquanto há para onde; nas pontas, deixa a página descer
    const roda = (evento) => {
      if (Math.abs(evento.deltaX) > Math.abs(evento.deltaY)) return;
      const antes = caixa.scrollLeft;
      caixa.scrollLeft += evento.deltaY;
      if (caixa.scrollLeft !== antes) evento.preventDefault();
    };
    caixa.addEventListener('wheel', roda, { passive: false });
    return () => {
      observador.disconnect();
      caixa.removeEventListener('wheel', roda);
    };
  }, []);

  const deslizar = (sentido) => linha.current.scrollBy({ left: sentido * linha.current.clientWidth * 0.7, behavior: semMovimento() ? 'auto' : 'smooth' });

  // Arrastar com o rato (o dedo já desliza sozinho). Depois de arrastar, largar em cima de uma ligação não a abre.
  const premir = (evento) => {
    if (evento.pointerType === 'mouse' && evento.button === 0) arrasto.current = { x: evento.clientX, inicio: linha.current.scrollLeft, mexeu: false };
  };
  const mover = (evento) => {
    const atual = arrasto.current;
    if (!atual) return;
    const distancia = evento.clientX - atual.x;
    if (!atual.mexeu && Math.abs(distancia) > 5) atual.mexeu = true;
    if (atual.mexeu) linha.current.scrollLeft = atual.inicio - distancia;
  };
  const largar = () => {
    // O clique chega logo a seguir: só depois se esquece o arrasto
    setTimeout(() => (arrasto.current = null), 0);
  };
  const clicar = (evento) => {
    if (arrasto.current?.mexeu) {
      evento.preventDefault();
      evento.stopPropagation();
    }
  };

  return (
    <div className={mais.esquerda || mais.direita ? 'menu-painel__caixa menu-painel__caixa--desliza' : 'menu-painel__caixa'}>
      {mais.esquerda && (
        <button type="button" className="menu-painel__seta menu-painel__seta--esquerda" tabIndex={-1} aria-hidden="true" onClick={() => deslizar(-1)}>
          ‹
        </button>
      )}
      <div
        ref={linha}
        className="menu-painel__linha"
        onScroll={medir}
        onPointerDown={premir}
        onPointerMove={mover}
        onPointerUp={largar}
        onPointerLeave={largar}
        onClickCapture={clicar}
        onDragStart={(evento) => evento.preventDefault()}
      >
        {children}
      </div>
      {mais.direita && (
        <button type="button" className="menu-painel__seta menu-painel__seta--direita" tabIndex={-1} aria-hidden="true" onClick={() => deslizar(1)}>
          ›
        </button>
      )}
    </div>
  );
}
