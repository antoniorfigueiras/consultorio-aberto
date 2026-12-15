'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const Contexto = createContext({ avisar: () => {}, esconder: () => {} });

/** Para os componentes da app: avisar('Guardado.') ou avisar('Não foi possível guardar.', 'erro') */
export const useAvisar = () => useContext(Contexto).avisar;
export const useEsconderRecado = () => useContext(Contexto).esconder;

/** Copia um texto e diz se correu bem: copiar(link, avisar, 'Link copiado.') */
export async function copiar(texto, avisar, feito) {
  try {
    await navigator.clipboard.writeText(texto);
    avisar(feito);
  } catch {
    avisar('Não foi possível copiar. Seleciona o texto e copia à mão.', 'erro');
  }
}

/**
 * O recado da app (14/12/2026): uma frase curta por cima da barra de baixo, depois de guardar ou copiar, que sai sozinha.
 * Um erro fica mais tempo. Abrir uma gaveta tira o que estiver à vista (componentes/app/Gaveta.js).
 */
export default function Recados({ children }) {
  // O texto fica depois de o recado sair, para não desaparecer a meio da animação
  const [recado, setRecado] = useState({ texto: '', tipo: 'ok', visivel: false });
  const espera = useRef(null);

  const esconder = useCallback(() => {
    clearTimeout(espera.current);
    setRecado((atual) => (atual.visivel ? { ...atual, visivel: false } : atual));
  }, []);

  const avisar = useCallback((texto, tipo = 'ok') => {
    clearTimeout(espera.current);
    setRecado({ texto, tipo, visivel: true });
    espera.current = setTimeout(() => setRecado((atual) => ({ ...atual, visivel: false })), tipo === 'erro' ? 6500 : 3400);
  }, []);

  useEffect(() => () => clearTimeout(espera.current), []);
  const valor = useMemo(() => ({ avisar, esconder }), [avisar, esconder]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <p className={`m-recado${recado.visivel ? ' m-recado--ve' : ''}${recado.tipo === 'erro' ? ' m-recado--erro' : ''}`} role="status" aria-live="polite">
        {recado.texto}
      </p>
    </Contexto.Provider>
  );
}
