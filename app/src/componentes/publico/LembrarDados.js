'use client';

import { useEffect, useState } from 'react';

const CHAVE = 'consultorio-aberto:documentos';

/**
 * Na ferramenta grátis do consentimento: o browser lembra o que se escreveu no formulário (só neste aparelho, em
 * localStorage; nada vai para o servidor), para quem volta para fazer o outro documento não escrever tudo outra vez.
 * Os campos que já vêm preenchidos (o preço da calculadora, ?preco=) ficam como estão. Mostra uma frase com "Esquecer".
 */
export default function LembrarDados({ formulario }) {
  const [lembrados, setLembrados] = useState(false);

  useEffect(() => {
    const elemento = document.getElementById(formulario);
    if (!elemento) return undefined;
    let guardados = null;
    try {
      guardados = JSON.parse(localStorage.getItem(CHAVE) ?? 'null');
    } catch {}
    if (guardados && typeof guardados === 'object') {
      for (const [nome, valor] of Object.entries(guardados)) {
        const campos = elemento.querySelectorAll(`[name="${CSS.escape(nome)}"]`);
        for (const campo of campos) {
          if (campo.type === 'radio') campo.checked = campo.value === valor;
          else if (!campo.value || campo.tagName === 'SELECT') campo.value = String(valor).slice(0, 300);
        }
      }
      // A folha ao lado (PreVisualizacaoDocumento) lê o formulário a cada mudança
      elemento.dispatchEvent(new Event('input', { bubbles: true }));
      setLembrados(true);
    }
    const guardar = () => {
      try {
        localStorage.setItem(CHAVE, JSON.stringify(Object.fromEntries(new FormData(elemento))));
        setLembrados(true);
      } catch {}
    };
    elemento.addEventListener('input', guardar);
    elemento.addEventListener('change', guardar);
    return () => {
      elemento.removeEventListener('input', guardar);
      elemento.removeEventListener('change', guardar);
    };
  }, [formulario]);

  if (!lembrados) return null;

  const esquecer = () => {
    try {
      localStorage.removeItem(CHAVE);
    } catch {}
    document.getElementById(formulario)?.reset();
    document.getElementById(formulario)?.dispatchEvent(new Event('input', { bubbles: true }));
    try {
      localStorage.removeItem(CHAVE);
    } catch {}
    setLembrados(false);
  };

  return (
    <p className="campo__ajuda lembrar-dados">
      Este browser lembra os teus dados, para não os escreveres outra vez. Ficam só neste aparelho.{' '}
      <button type="button" className="botao--texto lembrar-dados__esquecer" onClick={esquecer}>
        Esquecer
      </button>
    </p>
  );
}
