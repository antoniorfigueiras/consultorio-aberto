'use client';

import { useEffect, useState } from 'react';
import { aparelhoAtivado, ativarPasskey, temPasskeys } from '../entrar/passkeysNoBrowser';

const GUARDADO = 'consultorio-aberto:face-id-depois';

// No topo da app, a quem ainda não tem nenhuma chave: «Da próxima vez, entra com Face ID ou impressão digital». Com
// «Agora não», não volta a aparecer neste aparelho (fica na secção «Segurança», mais abaixo).
export default function ConviteFaceId({ temChaves }) {
  const [mostrar, setMostrar] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    let depois = false;
    try {
      depois = localStorage.getItem(GUARDADO) === 'sim';
    } catch {}
    setMostrar(!temChaves && !depois && !aparelhoAtivado() && temPasskeys());
  }, [temChaves]);
  if (!mostrar) return null;

  async function ativar() {
    setOcupado(true);
    const resultado = await ativarPasskey();
    setOcupado(false);
    if (resultado.ok) {
      setMensagem({ tipo: 'ok', texto: 'Ativado. Da próxima vez, toca em «Entrar com Face ID ou impressão digital».' });
      setTimeout(() => setMostrar(false), 4000);
    } else {
      setMensagem({ tipo: 'erro', texto: resultado.erro });
    }
  }

  function agoraNao() {
    try {
      localStorage.setItem(GUARDADO, 'sim');
    } catch {}
    setMostrar(false);
  }

  return (
    <section className="grupo convite-face-id" aria-labelledby="t-face-id">
      <h2 id="t-face-id">Da próxima vez, entra sem link</h2>
      <p className="campo__ajuda">
        Com a impressão digital, o rosto ou o PIN do telemóvel (no iPhone, o Face ID ou o Touch ID). Sem links nem códigos: o telemóvel pede o dedo ou a
        cara, e já está.
      </p>
      <div className="acoes">
        <button type="button" className="botao botao--tinta" disabled={ocupado} onClick={ativar}>
          Ativar
        </button>
        <button type="button" className="botao botao--contorno" disabled={ocupado} onClick={agoraNao}>
          Agora não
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
