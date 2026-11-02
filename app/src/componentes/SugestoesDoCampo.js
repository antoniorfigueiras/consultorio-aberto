'use client';

import { useEffect, useState } from 'react';

/**
 * Sugestões por baixo de um campo de texto, nas fichas do /comecar (pequenas, duas a duas): um toque escreve-a no campo,
 * e a que está escrita fica cheia. Substitui a lista do browser (datalist), que não se pode desenhar. O campo continua
 * livre para escrever outra coisa. campo: o id do campo.
 */
export default function SugestoesDoCampo({ campo, opcoes, rotulo }) {
  const [escrito, setEscrito] = useState('');

  useEffect(() => {
    const elemento = document.getElementById(campo);
    if (!elemento) return undefined;
    const ler = () => setEscrito(elemento.value.trim());
    ler();
    // Também quando outro código mexe no formulário (o que o browser lembra, ou Esquecer)
    const formulario = elemento.form;
    elemento.addEventListener('input', ler);
    formulario?.addEventListener('input', ler);
    return () => {
      elemento.removeEventListener('input', ler);
      formulario?.removeEventListener('input', ler);
    };
  }, [campo]);

  const escolher = (opcao) => {
    const elemento = document.getElementById(campo);
    elemento.value = opcao;
    // Como se tivesse sido escrito: a folha ao lado, o browser e a verificação ao vivo ficam a saber
    elemento.dispatchEvent(new Event('input', { bubbles: true }));
    elemento.dispatchEvent(new Event('change', { bubbles: true }));
  };

  return (
    <div className="fichas fichas--sugestoes" role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => {
        const ativa = escrito === opcao;
        return (
          <button key={opcao} type="button" className="ficha ficha--pequena" aria-pressed={ativa} onClick={() => escolher(opcao)}>
            {opcao}
          </button>
        );
      })}
    </div>
  );
}
