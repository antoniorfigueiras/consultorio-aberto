'use client';

import { paletaDe } from '@/lib/sites/identidade/paleta';
import { APRESENTACAO } from '@/lib/sites/identidade/propostas';

/**
 * A amostra de uma identidade (uma proposta do /comecar, ou o aspeto no painel e na app): o nome na letra da família,
 * sobre o fundo dela, com o acento num botão e as cores dos blocos (as da paleta gerada, identidade/paleta.js). Só para
 * ver: a escolha faz-se com os botões ao lado.
 */
export default function AmostraProposta({ proposta, nome }) {
  const { cores } = paletaDe(proposta);
  return (
    <div
      className="proposta__amostra"
      aria-hidden="true"
      style={{ '--p-fundo': cores.fundo, '--p-texto': cores.texto, '--p-acento': cores.acento, '--p-sobre-acento': cores.sobreAcento, '--p-letra': APRESENTACAO[proposta.familia].letra }}
    >
      <span className="proposta__nome">{nome}</span>
      <span className="proposta__linha">
        <span className="proposta__botao">Marcar consulta</span>
        <span className="proposta__cores">
          {[cores.acento, cores.bloco2, cores.bloco3].map((cor, i) => (
            <span key={i} style={{ background: cor }} />
          ))}
        </span>
      </span>
    </div>
  );
}
