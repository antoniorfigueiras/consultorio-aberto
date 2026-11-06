'use client';

import { useEffect, useState } from 'react';

/**
 * Sugestões por baixo de um campo de texto, nas fichas do /comecar (pequenas, duas a duas): um toque escreve-a no campo,
 * e a que está escrita fica cheia. Substitui a lista do browser (datalist), que não se pode desenhar. O campo continua
 * livre para escrever outra coisa. campo: o id do campo.
 * grupo e opcoesPorGrupo: as sugestões mudam com outro campo do formulário (o id de grupo), por exemplo a profissão;
 * sem sugestões para o valor dele, ficam as opcoes.
 */
export default function SugestoesDoCampo({ campo, opcoes, rotulo, grupo = '', opcoesPorGrupo = {} }) {
  const [escrito, setEscrito] = useState('');
  const [doGrupo, setDoGrupo] = useState('');

  useEffect(() => {
    const elemento = document.getElementById(campo);
    if (!elemento) return undefined;
    const ler = () => {
      setEscrito(elemento.value.trim());
      if (grupo) setDoGrupo(document.getElementById(grupo)?.value ?? '');
    };
    ler();
    // Também quando outro código mexe no formulário (o que o browser lembra, ou Esquecer)
    const formulario = elemento.form;
    elemento.addEventListener('input', ler);
    formulario?.addEventListener('input', ler);
    formulario?.addEventListener('change', ler);
    return () => {
      elemento.removeEventListener('input', ler);
      formulario?.removeEventListener('input', ler);
      formulario?.removeEventListener('change', ler);
    };
  }, [campo, grupo]);

  const escolher = (opcao) => {
    const elemento = document.getElementById(campo);
    elemento.value = opcao;
    // Como se tivesse sido escrito: a folha ao lado, o browser e a verificação ao vivo ficam a saber
    elemento.dispatchEvent(new Event('input', { bubbles: true }));
    elemento.dispatchEvent(new Event('change', { bubbles: true }));
  };

  return (
    <div className="fichas fichas--sugestoes" role="group" aria-label={rotulo}>
      {(opcoesPorGrupo[doGrupo] ?? opcoes).map((opcao) => {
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
