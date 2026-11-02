'use client';

import { useEffect, useId, useRef, useState } from 'react';

// Abaixo desta distância do topo do ecrã (px), a secção conta como a que se está a ver
const TOPO = 120;

/**
 * O botão "Secções" do cabeçalho, nas páginas compridas (a calculadora): abre a lista das secções da página, que são os
 * elementos com um id e data-seccao="<nome>". A lista lê-se ao abrir, porque há secções que só aparecem com certas
 * respostas (por exemplo, "E nos próximos anos?"). Marca a secção onde se está, e uma secção fechada (<details>) abre.
 * Sem JavaScript, as ligações continuam a ser âncoras normais.
 */
export default function IndiceDaPagina() {
  const [aberto, setAberto] = useState(false);
  const [seccoes, setSeccoes] = useState([]);
  const raiz = useRef(null);
  const botao = useRef(null);
  const lista = useId();

  function abrir() {
    const encontradas = [...document.querySelectorAll('[data-seccao][id]')].filter((elemento) => elemento.getClientRects().length);
    let atual = null;
    for (const elemento of encontradas) if (elemento.getBoundingClientRect().top <= TOPO) atual = elemento.id;
    setSeccoes(encontradas.map((elemento) => ({ id: elemento.id, nome: elemento.dataset.seccao, atual: elemento.id === atual })));
    setAberto(true);
  }

  // Fecha com um toque fora ou com o Esc (e o foco volta ao botão)
  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (evento) => {
      if (!raiz.current?.contains(evento.target)) setAberto(false);
    };
    const tecla = (evento) => {
      if (evento.key !== 'Escape') return;
      setAberto(false);
      botao.current?.focus();
    };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  // Desliza até à secção (sem animação para quem a desligou), abre-a se estiver fechada e passa-lhe o foco, para o
  // teclado e os leitores de ecrã continuarem dali
  function ir(evento, id) {
    const alvo = document.getElementById(id);
    setAberto(false);
    if (!alvo) return;
    evento.preventDefault();
    if (alvo.tagName === 'DETAILS') alvo.open = true;
    const semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    alvo.scrollIntoView({ behavior: semAnimacao ? 'auto' : 'smooth', block: 'start' });
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    alvo.focus({ preventScroll: true });
    history.replaceState(null, '', `#${id}`);
  }

  return (
    <div className="indice" ref={raiz}>
      <button ref={botao} type="button" className="indice__botao" aria-expanded={aberto} aria-controls={lista} onClick={() => (aberto ? setAberto(false) : abrir())}>
        {/* Três traços que passam a uma cruz quando a lista está aberta */}
        <span className="indice__icone" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="indice__texto">Secções</span>
      </button>
      <nav className="indice__lista" id={lista} aria-label="Secções da página" hidden={!aberto}>
        <ol>
          {seccoes.map((seccao, indice) => (
            <li key={seccao.id}>
              <a href={`#${seccao.id}`} aria-current={seccao.atual ? 'location' : undefined} onClick={(evento) => ir(evento, seccao.id)}>
                <span className="indice__numero" aria-hidden="true">
                  {String(indice + 1).padStart(2, '0')}
                </span>
                {seccao.nome}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
