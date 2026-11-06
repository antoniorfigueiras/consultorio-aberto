'use client';

import { useState } from 'react';
import { MAXIMO_PERGUNTAS, idDePergunta } from '@/lib/pedido/perguntas';

/**
 * As perguntas frequentes próprias do site, no painel e na app, dentro de "O teu trabalho". Aparecem antes das perguntas
 * da profissão. Vão para o servidor num campo escondido ("perguntas", em JSON), quando se guarda o formulário
 * (lib/pedido/perguntas.js, normalizarPerguntas). inicial: as perguntas do site (dados.perguntas).
 */
export default function EditarPerguntas({ inicial = [], erro }) {
  // As que vêm sem id ficam com um pela posição: igual no servidor e no browser, senão o HTML não bate certo
  const [perguntas, setPerguntas] = useState(() => inicial.map((item, i) => ({ id: item.id ?? `p${i}`, pergunta: '', resposta: '', ...item })));

  const mudar = (i, campo, valor) => setPerguntas((atuais) => atuais.map((item, j) => (j === i ? { ...item, [campo]: valor } : item)));
  const juntar = () => setPerguntas((atuais) => [...atuais, { id: idDePergunta(), pergunta: '', resposta: '' }]);
  const tirar = (i) => setPerguntas((atuais) => atuais.filter((_, j) => j !== i));
  const mover = (i, passo) =>
    setPerguntas((atuais) => {
      const lista = [...atuais];
      const [item] = lista.splice(i, 1);
      lista.splice(i + passo, 0, item);
      return lista;
    });

  return (
    <div className="servicos-editor">
      <h3 className="grupo__subtitulo">As tuas perguntas frequentes</h3>
      <p className="campo__ajuda">
        O que te perguntam muitas vezes antes de marcar. Aparecem no site antes das perguntas de sempre da tua profissão, até {MAXIMO_PERGUNTAS}.
      </p>
      <input type="hidden" name="perguntas" value={JSON.stringify(perguntas)} />
      {perguntas.map((item, i) => {
        const nome = item.pergunta || `Pergunta ${i + 1}`;
        return (
          <fieldset className="membro-editor" key={item.id}>
            <legend>{nome}</legend>
            <div className="membro-editor__campos">
              <div className="campo membro-editor__largo">
                <label htmlFor={`pergunta-${item.id}`}>Pergunta</label>
                <input
                  id={`pergunta-${item.id}`}
                  type="text"
                  maxLength={120}
                  placeholder="Atendes ao sábado?"
                  value={item.pergunta}
                  onChange={(evento) => mudar(i, 'pergunta', evento.target.value)}
                />
              </div>
              <div className="campo membro-editor__largo">
                <label htmlFor={`resposta-${item.id}`}>Resposta</label>
                <textarea id={`resposta-${item.id}`} rows={3} maxLength={600} value={item.resposta} onChange={(evento) => mudar(i, 'resposta', evento.target.value)} />
              </div>
            </div>
            <div className="acoes">
              {i > 0 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, -1)}>
                  Subir<span className="escondido"> {nome}</span>
                </button>
              )}
              {i < perguntas.length - 1 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, 1)}>
                  Descer<span className="escondido"> {nome}</span>
                </button>
              )}
              <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => tirar(i)}>
                Tirar<span className="escondido"> {nome}</span>
              </button>
            </div>
          </fieldset>
        );
      })}
      {perguntas.length < MAXIMO_PERGUNTAS && (
        <div>
          <button className="botao botao--contorno" type="button" onClick={juntar}>
            Juntar pergunta
          </button>
        </div>
      )}
      {erro && <p className="campo__erro">{erro}</p>}
    </div>
  );
}
