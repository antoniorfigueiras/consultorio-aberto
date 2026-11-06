'use client';

import { useEffect, useState } from 'react';
import { entrarComPasskey, temPasskeys } from './passkeysNoBrowser';

// No ecrã de entrada da app: «Entrar com Face ID ou impressão digital», para quem já ativou neste aparelho (ou noutro
// da mesma conta Apple ou Google). Só aparece nos browsers que o permitem.
export default function EntrarComPasskey() {
  const [disponivel, setDisponivel] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => setDisponivel(temPasskeys()), []);
  if (!disponivel) return null;

  async function entrar() {
    setOcupado(true);
    setMensagem(null);
    const resultado = await entrarComPasskey();
    if (resultado.ok) {
      window.location.href = '/meu/';
      return;
    }
    setMensagem(resultado.erro);
    setOcupado(false);
  }

  return (
    <div className="grupo entrar-passkey">
      <button type="button" className="botao botao--tinta botao--largo" disabled={ocupado} onClick={entrar}>
        Entrar com Face ID ou impressão digital
      </button>
      <p className="campo__ajuda">Para quem já ativou na app. Primeira vez? Entra com o código do email, aqui em baixo.</p>
      {mensagem && (
        <p className="aviso aviso--erro" role="status">
          {mensagem}
        </p>
      )}
    </div>
  );
}
