'use client';

import { useState } from 'react';

export default function FormularioEntrar() {
  const [erro, setErro] = useState('');
  const [aEntrar, setAEntrar] = useState(false);

  async function entrar(evento) {
    evento.preventDefault();
    setAEntrar(true);
    setErro('');
    const palavraPasse = new FormData(evento.currentTarget).get('palavraPasse');
    try {
      const resposta = await fetch('/api/sessao', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ palavraPasse }),
      });
      const resultado = await resposta.json();
      if (resultado.ok) {
        window.location.href = '/painel/';
        return;
      }
      setErro(resultado.erro ?? 'Não foi possível entrar.');
    } catch {
      setErro('Não foi possível entrar. Verifica a ligação.');
    }
    setAEntrar(false);
  }

  return (
    <form className="grupo" onSubmit={entrar}>
      <div className="campo">
        <label htmlFor="palavra-passe">Palavra-passe</label>
        <input
          id="palavra-passe"
          name="palavraPasse"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? 'palavra-passe-erro' : undefined}
        />
        {erro && (
          <p className="campo__erro" id="palavra-passe-erro" role="alert">
            {erro}
          </p>
        )}
      </div>
      <div className="acoes">
        <button className="botao botao--tinta" type="submit" disabled={aEntrar}>
          {aEntrar ? 'A entrar…' : 'Entrar'}
        </button>
      </div>
    </form>
  );
}
