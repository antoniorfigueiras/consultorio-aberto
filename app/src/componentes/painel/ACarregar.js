'use client';

import { useLinkStatus } from 'next/link';

// Dentro de uma ligação do menu do painel: enquanto a página escolhida chega do servidor, uma barra a pulsar por baixo
export default function ACarregar() {
  const { pending } = useLinkStatus();
  return pending ? <span className="menu-painel__a-carregar" aria-hidden="true" /> : null;
}
