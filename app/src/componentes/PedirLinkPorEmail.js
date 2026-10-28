'use client';

import { useState } from 'react';

// No ecrã de entrada da app: quem perdeu o link pede um novo, para o email que nos deu (app/api/meu/link)
export default function PedirLinkPorEmail() {
  const [email, setEmail] = useState('');
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/link', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const resultado = await resposta.json().catch(() => ({}));
      setMensagem(
        resultado.ok
          ? {
              tipo: 'ok',
              texto: 'Se este for o email que nos deste, enviámos-te um link para entrares. Vê também a pasta de spam. O link funciona durante 30 minutos.',
            }
          : { tipo: 'erro', texto: resultado.erro ?? 'Não foi possível enviar. Tenta outra vez.' },
      );
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  return (
    <form className="grupo" onSubmit={pedir} aria-labelledby="t-pedir-link">
      <h2 id="t-pedir-link">Não tens o link?</h2>
      <div className="campo">
        <label htmlFor="pedir-link-email">O teu email</label>
        <p className="campo__ajuda" id="pedir-link-email-ajuda">
          O email que nos deste quando pediste o site. Enviamos-te para lá um link para entrares.
        </p>
        <input
          id="pedir-link-email"
          type="email"
          autoComplete="email"
          required
          maxLength={200}
          aria-describedby="pedir-link-email-ajuda"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
        />
      </div>
      <div className="acoes">
        <button className="botao botao--contorno" type="submit" disabled={ocupado}>
          Enviar-me um link
        </button>
      </div>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </form>
  );
}
