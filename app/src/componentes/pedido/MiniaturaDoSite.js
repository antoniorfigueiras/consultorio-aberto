'use client';

import { useEffect, useRef, useState } from 'react';
import { atualizarQuadro } from '@/componentes/pedido/quadroDoSite';

// O site é desenhado à largura de um telemóvel e encolhido para a largura da miniatura
const LARGURA_DO_SITE = 390;
// A miniatura é só o primeiro ecrã: sem barras de deslizar
const ESTILO_DA_MINIATURA = '<style>html { overflow: hidden !important; scrollbar-width: none; } html::-webkit-scrollbar { display: none; }</style>';

/**
 * A miniatura de uma proposta (o passo das propostas do /comecar): o primeiro ecrã do site nessa família, com as
 * respostas e as fotografias de quem pede, como a secção "Experimenta" da página principal. Enquanto o site não chega,
 * fica o que vem em children (a amostra da proposta). Só para ver: não se mexe lá dentro, nem com o teclado.
 * html: o site, de /api/pre-visualizar-pedido; até chegar o novo, fica o anterior.
 */
export default function MiniaturaDoSite({ html, children }) {
  const caixa = useRef(null);
  const quadro = useRef(null);
  const [escala, setEscala] = useState(0);
  const [pronta, setPronta] = useState(false);

  useEffect(() => {
    const elemento = caixa.current;
    if (!elemento) return undefined;
    const medir = () => setEscala(elemento.clientWidth / LARGURA_DO_SITE);
    medir();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  // Na mesma família, o site muda lá dentro sem recarregar ("Outra cor" não pisca); noutra, carrega-se de novo
  useEffect(() => {
    const alvo = quadro.current;
    if (!alvo || !html) return;
    if (atualizarQuadro(alvo, html, { brilhar: false })) return;
    alvo.dataset.pronto = '';
    alvo.srcdoc = html.replace('</head>', `${ESTILO_DA_MINIATURA}\n</head>`);
  }, [html]);

  // O quadro vazio do início também "carrega": só conta quando já tem o site
  const carregou = () => {
    const alvo = quadro.current;
    if (!alvo?.contentDocument?.querySelector('link[rel="stylesheet"]')) return;
    alvo.dataset.pronto = 'sim';
    setPronta(true);
  };

  return (
    <div ref={caixa} className="miniatura" data-pronta={pronta ? 'sim' : undefined} style={{ '--m-escala': escala || 0.3 }} aria-hidden="true" inert>
      <div className="miniatura__espera">{children}</div>
      <iframe ref={quadro} title="" tabIndex={-1} sandbox="allow-same-origin" scrolling="no" onLoad={carregou} />
    </div>
  );
}
