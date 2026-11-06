'use client';

import { useEffect, useState } from 'react';

// As abas da página de um pedido no painel (app/painel/[id]): «Pedido» (o estado, a aprovação, o acesso do cliente, as
// notas e os pagamentos), «Dados» (os campos do site e a equipa), «Aspeto» (o desenho e as fotografias) e «Mais» (o
// domínio, o Google Maps, o fundador, os convites, os papéis e cancelar). Cada parte da página leva data-painel com a
// sua aba, e o CSS mostra só as da aba escolhida (globals.css, .pedido-abas): o formulário do editor continua inteiro, e
// o «Guardar» e o «Publicar» ficam à vista em todas. A aba fica no endereço (#dados), e o id de uma parte abre a aba dela.
const ABAS = [
  { id: 'pedido', nome: 'Pedido' },
  { id: 'dados', nome: 'Dados' },
  { id: 'aspeto', nome: 'Aspeto' },
  { id: 'mais', nome: 'Mais' },
];

export default function AbasDoPedido({ children }) {
  const [aba, setAba] = useState('pedido');

  useEffect(() => {
    const abrirDoEndereco = () => {
      const alvo = decodeURIComponent(window.location.hash.slice(1));
      if (!alvo) return;
      if (ABAS.some((cada) => cada.id === alvo)) return setAba(alvo);
      const parte = document.getElementById(alvo)?.closest('[data-painel]');
      if (!parte) return;
      setAba(parte.dataset.painel);
      requestAnimationFrame(() => document.getElementById(alvo)?.scrollIntoView({ block: 'start' }));
    };
    abrirDoEndereco();
    window.addEventListener('hashchange', abrirDoEndereco);
    return () => window.removeEventListener('hashchange', abrirDoEndereco);
  }, []);

  function escolher(id) {
    setAba(id);
    window.history.replaceState(window.history.state, '', `#${id}`);
    const abas = document.getElementById('abas-pedido');
    if (abas && abas.getBoundingClientRect().top < 0) abas.scrollIntoView({ block: 'start' });
  }

  function setas(evento) {
    const atual = ABAS.findIndex((cada) => cada.id === aba);
    const passo = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (!passo) return;
    evento.preventDefault();
    const seguinte = ABAS[(atual + passo + ABAS.length) % ABAS.length];
    escolher(seguinte.id);
    document.getElementById(`aba-pedido-${seguinte.id}`)?.focus();
  }

  return (
    <>
      <div className="abas-meu" id="abas-pedido" role="tablist" aria-label="As partes do pedido">
        {ABAS.map((cada) => (
          <button
            key={cada.id}
            type="button"
            role="tab"
            id={`aba-pedido-${cada.id}`}
            aria-selected={aba === cada.id}
            tabIndex={aba === cada.id ? 0 : -1}
            onClick={() => escolher(cada.id)}
            onKeyDown={setas}
          >
            {cada.nome}
          </button>
        ))}
      </div>
      <div className="pedido-abas" data-aba={aba}>
        {children}
      </div>
    </>
  );
}
