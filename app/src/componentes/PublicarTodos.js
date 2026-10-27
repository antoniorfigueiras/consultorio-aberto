'use client';

import { useState } from 'react';

// Volta a gerar todos os sites publicados com os modelos de agora
export default function PublicarTodos() {
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function publicar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/publicar-todos', { method: 'POST' });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return;
      }
      const { publicados, falhas } = await resposta.json();
      const feitos = publicados === 1 ? '1 site publicado.' : `${publicados} sites publicados.`;
      setMensagem(
        falhas.length
          ? { tipo: 'erro', texto: `${feitos} Não foi possível publicar: ${falhas.join(', ')}.` }
          : { tipo: 'ok', texto: feitos },
      );
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="grupo" aria-labelledby="t-publicar-todos">
      <h2 id="t-publicar-todos">Sites publicados</h2>
      <p className="campo__ajuda">
        Depois de atualizares a app no servidor ou de restaurares uma cópia de segurança, volta a gerar todos os sites, com os modelos de agora.
      </p>
      <div className="acoes">
        <button className="botao botao--contorno botao--pequeno" type="button" onClick={publicar} disabled={ocupado}>
          {ocupado ? 'A publicar…' : 'Voltar a publicar todos os sites'}
        </button>
      </div>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
