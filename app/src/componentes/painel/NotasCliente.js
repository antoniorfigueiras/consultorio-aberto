'use client';

import { useState } from 'react';

// As tuas notas sobre o cliente: conversas, o que ficou combinado, o que falta. Só tu as vês, e entram na pesquisa do painel.
export default function NotasCliente({ clienteId, inicial }) {
  const [notas, setNotas] = useState(inicial);
  const [guardadas, setGuardadas] = useState(inicial);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function guardar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(`/api/clientes/${clienteId}/notas`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ notas }),
      });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return;
      }
      const resultado = await resposta.json();
      if (resultado.ok) {
        setNotas(resultado.notas);
        setGuardadas(resultado.notas);
        setMensagem({ tipo: 'ok', texto: 'Notas guardadas.' });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
    }
    setOcupado(false);
  }

  return (
    <section className="grupo" aria-labelledby="t-notas">
      <h2 id="t-notas">Notas</h2>
      <form className="grupo__campos" onSubmit={guardar}>
        <div className="campo">
          <label htmlFor="notas-cliente">As tuas notas</label>
          <p className="campo__ajuda" id="notas-cliente-ajuda">
            Só tu as vês. Por exemplo, o que ficou combinado ou o que falta fazer. Entram na pesquisa do painel.
          </p>
          <textarea id="notas-cliente" rows={5} maxLength={5000} aria-describedby="notas-cliente-ajuda" value={notas} onChange={(evento) => setNotas(evento.target.value)} />
        </div>
        <div className="acoes">
          <button className="botao botao--contorno botao--pequeno" type="submit" disabled={ocupado || notas === guardadas}>
            Guardar as notas
          </button>
        </div>
      </form>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
