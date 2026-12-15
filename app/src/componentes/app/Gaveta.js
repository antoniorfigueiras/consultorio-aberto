'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useEsconderRecado } from './Recados';

// O tempo da saída (a gaveta desce): o mesmo da animação em globals.css (.m-gaveta--sai)
const SAIDA = 300;
const reduzido = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// As gavetas abertas: o ecrã só volta a deslizar quando fecha a última
let abertas = 0;

/**
 * A gaveta da app (14/12/2026): o que se abre de baixo para cima, por cima do ecrã, para mudar uma coisa (as vagas por
 * confirmar, o aviso no site, uma parte do site…). Fecha-se no fundo escuro, com Esc ou a puxar a pega para baixo.
 * Fica fora da app (no body), para abrir mesmo a partir de outra parte, e a app por trás fica inerte enquanto está aberta.
 * titulo, texto: o cimo; acoes: os botões do fundo; children: o meio. rotulo: para quem lê o ecrã, quando não há título.
 */
export default function Gaveta({ aberta, aoFechar, titulo, texto, acoes, children, rotulo, classe = '' }) {
  const [montada, setMontada] = useState(false);
  const [aSair, setASair] = useState(false);
  const painel = useRef(null);
  const antes = useRef(null);
  const puxar = useRef(null);
  const id = useId();
  const esconderRecado = useEsconderRecado();

  // Abrir: guarda onde estava o foco, prende o ecrã e põe a app por trás inerte; fechar: a gaveta desce e tudo volta
  useEffect(() => {
    if (aberta) {
      setMontada(true);
      setASair(false);
      return undefined;
    }
    if (!montada) return undefined;
    setASair(true);
    const espera = setTimeout(() => setMontada(false), reduzido() ? 0 : SAIDA);
    return () => clearTimeout(espera);
    // Só quando abre ou fecha
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta]);

  useEffect(() => {
    if (!montada) return undefined;
    antes.current = document.activeElement;
    abertas += 1;
    document.documentElement.classList.add('m-com-gaveta');
    document.querySelector('.m-app')?.setAttribute('inert', '');
    esconderRecado();
    painel.current?.focus({ preventScroll: true });
    return () => {
      abertas -= 1;
      if (abertas === 0) {
        document.documentElement.classList.remove('m-com-gaveta');
        document.querySelector('.m-app')?.removeAttribute('inert');
      }
      // O foco volta ao botão que a abriu (se ainda estiver no ecrã)
      if (antes.current?.isConnected) antes.current.focus({ preventScroll: true });
    };
  }, [montada, esconderRecado]);

  if (!montada || typeof document === 'undefined') return null;

  // Esc fecha; o Tab dá a volta dentro da gaveta
  function teclas(evento) {
    if (evento.key === 'Escape') {
      evento.stopPropagation();
      aoFechar();
      return;
    }
    if (evento.key !== 'Tab') return;
    const focaveis = [...painel.current.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')].filter(
      (elemento) => elemento.offsetParent !== null,
    );
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis.at(-1);
    if (evento.shiftKey && (document.activeElement === primeiro || document.activeElement === painel.current)) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  // Puxar a pega para baixo: a gaveta segue o dedo e, passado um terço do caminho (ou depressa), fecha
  function comecarAPuxar(evento) {
    // O botão de fechar está na mesma faixa: um toque nele não puxa
    if (evento.button !== 0 || evento.target.closest('button')) return;
    puxar.current = { y: evento.clientY, t: evento.timeStamp, dy: 0 };
    evento.currentTarget.setPointerCapture?.(evento.pointerId);
    painel.current.style.transition = 'none';
  }
  function aPuxar(evento) {
    if (!puxar.current) return;
    puxar.current.dy = Math.max(0, evento.clientY - puxar.current.y);
    painel.current.style.transform = `translateY(${puxar.current.dy}px)`;
  }
  function largar(evento) {
    if (!puxar.current) return;
    const { dy, t } = puxar.current;
    puxar.current = null;
    const depressa = dy > 40 && evento.timeStamp - t < 220;
    painel.current.style.transition = '';
    if (dy > Math.min(160, painel.current.offsetHeight / 3) || depressa) {
      aoFechar();
      return;
    }
    painel.current.style.transform = '';
  }

  return createPortal(
    <div className={`m-gaveta${aSair ? ' m-gaveta--sai' : ''}${classe ? ` ${classe}` : ''}`}>
      <div className="m-gaveta__fundo" onClick={aoFechar} aria-hidden="true" />
      <section
        className="m-gaveta__painel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titulo ? `${id}-titulo` : undefined}
        aria-label={titulo ? undefined : rotulo}
        tabIndex={-1}
        ref={painel}
        onKeyDown={teclas}
      >
        <div className="m-gaveta__pega" onPointerDown={comecarAPuxar} onPointerMove={aPuxar} onPointerUp={largar} onPointerCancel={largar}>
          <i aria-hidden="true" />
          <button type="button" className="m-gaveta__fechar" onClick={aoFechar}>
            <span className="escondido">Fechar</span>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {titulo && (
          <h2 className="m-gaveta__titulo" id={`${id}-titulo`}>
            {titulo}
          </h2>
        )}
        {texto && <p className="m-gaveta__texto">{texto}</p>}
        {children && <div className="m-gaveta__corpo">{children}</div>}
        {acoes && <div className="m-gaveta__acoes">{acoes}</div>}
      </section>
    </div>,
    document.body,
  );
}
