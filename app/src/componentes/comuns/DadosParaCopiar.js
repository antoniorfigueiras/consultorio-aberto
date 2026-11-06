'use client';

import { useState } from 'react';

// Acima disto, o botão vai para baixo do texto, em vez de o apertar numa coluna estreita
const LONGO = 120;

// Uma lista de dados com um botão para copiar cada um (por exemplo, para preencher o perfil no Google Maps).
// dados: [{ chave, nome, valor, ajuda? }]
export default function DadosParaCopiar({ dados }) {
  const [copiado, setCopiado] = useState(null);

  async function copiar(item) {
    try {
      await navigator.clipboard.writeText(item.valor);
      setCopiado({ chave: item.chave, texto: `${item.nome}: copiado.` });
    } catch {
      setCopiado({ chave: item.chave, texto: 'Não foi possível copiar. Seleciona o texto e copia à mão.', erro: true });
    }
  }

  return (
    <>
      <dl className="dados-copiar">
        {dados.map((item) => (
          <div key={item.chave}>
            <dt>{item.nome}</dt>
            <dd className={item.valor.length > LONGO ? 'dados-copiar__longo' : undefined}>
              <span className="dados-copiar__valor">{item.valor}</span>
              <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => copiar(item)}>
                Copiar<span className="escondido"> {item.nome.toLowerCase()}</span>
              </button>
            </dd>
            {item.ajuda && <p className="campo__ajuda">{item.ajuda}</p>}
          </div>
        ))}
      </dl>
      <p className={copiado?.erro ? 'aviso aviso--erro' : 'campo__ajuda dados-copiar__estado'} role="status">
        {copiado?.texto ?? ''}
      </p>
    </>
  );
}
