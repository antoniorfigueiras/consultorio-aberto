'use client';

import { useState } from 'react';

// Na app do fundador que autorizou aparecer na página principal: o que lá está e o botão para deixar de aparecer.
// Retirar a autorização tem de ser tão fácil como dá-la (RGPD, artigo 7.º).
export default function PaginaPrincipalMeu({ frase }) {
  const [retirado, setRetirado] = useState(false);
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function retirar() {
    if (!window.confirm('Deixar de aparecer na página principal do Consultório Aberto?')) return;
    setOcupado(true);
    setErro('');
    try {
      const resposta = await fetch('/api/meu/fundador', { method: 'DELETE' });
      if (resposta.status === 401) setErro('A tua sessão terminou. Abre outra vez o link que te enviámos.');
      else if ((await resposta.json()).ok) setRetirado(true);
      else setErro('Não foi possível guardar.');
    } catch {
      setErro('Sem ligação. Tenta outra vez.');
    }
    setOcupado(false);
  }

  return (
    <section className="grupo" aria-labelledby="t-pagina-principal">
      <h2 id="t-pagina-principal">Na página principal</h2>
      {retirado ? (
        <p className="aviso aviso--ok" role="status">
          Já não apareces na página principal. Se mudares de ideias, fala connosco.
        </p>
      ) : (
        <>
          <p className="campo__ajuda">
            Como fundador, o teu nome, a fotografia, esta frase e a ligação para o teu site aparecem na página principal do Consultório Aberto.
          </p>
          <blockquote className="aviso-atual">
            <p>{frase}</p>
          </blockquote>
          <div className="acoes">
            <button type="button" className="botao botao--contorno botao--pequeno" disabled={ocupado} onClick={retirar}>
              Deixar de aparecer
            </button>
          </div>
          {erro && (
            <p className="aviso aviso--erro" role="status">
              {erro}
            </p>
          )}
        </>
      )}
    </section>
  );
}
