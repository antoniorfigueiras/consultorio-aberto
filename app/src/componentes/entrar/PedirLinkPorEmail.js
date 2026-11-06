'use client';

import { useState } from 'react';

// No ecrã de entrada da app: entrar com um código por email (app/api/meu/link e app/api/meu/codigo). O email leva um
// código de 6 algarismos, que se escreve aqui mesmo (prático na app instalada no iPhone, que não abre os links), e um
// link para quem preferir. Os dois valem meia hora e servem uma vez.
export default function PedirLinkPorEmail() {
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
      const resultado = await resposta.json().catch(() => ({}));
      if (resultado.ok) {
        setEnviado(true);
        setMensagem({ tipo: 'ok', texto: 'Se este for o email que nos deste, enviámos-te um código de 6 algarismos (e um link). Vê também a pasta de spam. Vale 30 minutos.' });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível enviar. Tenta outra vez.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  async function entrar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/codigo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, codigo }) });
      const resultado = await resposta.json().catch(() => ({}));
      if (resultado.ok) {
        window.location.href = '/meu/';
        return;
      }
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível entrar. Tenta outra vez.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  return (
    <div className="grupo">
      <h2 id="t-pedir-link">Entrar com um código por email</h2>
      <form onSubmit={pedir} aria-labelledby="t-pedir-link">
        <div className="campo">
          <label htmlFor="pedir-link-email">O teu email</label>
          <p className="campo__ajuda" id="pedir-link-email-ajuda">
            O email que nos deste quando pediste o site.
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
            {enviado ? 'Enviar outro código' : 'Enviar-me um código'}
          </button>
        </div>
      </form>
      {enviado && (
        <form className="entrar-codigo" onSubmit={entrar}>
          <div className="campo">
            <label htmlFor="codigo-entrada">O código do email</label>
            <input
              id="codigo-entrada"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000 000"
              maxLength={7}
              value={codigo}
              onChange={(evento) => setCodigo(evento.target.value)}
            />
          </div>
          <div className="acoes">
            <button className="botao botao--tinta" type="submit" disabled={ocupado || codigo.replace(/\D/g, '').length !== 6}>
              Entrar
            </button>
          </div>
        </form>
      )}
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </div>
  );
}
