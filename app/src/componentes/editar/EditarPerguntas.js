'use client';

import { useState } from 'react';
import { MAXIMO_PERGUNTAS, idDePergunta, perguntasDaProfissao } from '@/lib/pedido/perguntas';

/**
 * As perguntas frequentes do site, no painel e na app, pela ordem em que o site as mostra: as próprias (que se escrevem
 * aqui) e as da profissão (que se podem tirar e mudar de lugar). Vão para o servidor em três campos escondidos, quando
 * se guarda o formulário (lib/pedido/perguntas.js): «perguntas» (as próprias, em JSON), «ordemDasPerguntas» (as chaves,
 * pela ordem) e «perguntasOcultas» (as da profissão tiradas).
 * inicial: dados.perguntas; daProfissao: as da profissão (profissoes.json); desmarcacao: a regra para desmarcar (a
 * pergunta de desmarcar só aparece com ela); ocultas e ordem: dados.perguntasOcultas e dados.ordemDasPerguntas.
 * semTitulo: na app, a página da parte já tem o título.
 */
export default function EditarPerguntas({ inicial = [], erro, daProfissao = [], desmarcacao = '', ocultas: ocultasIniciais = [], ordem: ordemInicial = [], semTitulo = false, clinica = false }) {
  const [itens, setItens] = useState(() => {
    // As que vêm sem id ficam com um pela posição: igual no servidor e no browser, senão o HTML não bate certo
    const proprias = inicial.map((item, i) => ({ chave: item.id ?? `p${i}`, propria: true, pergunta: '', resposta: '', ...item, id: item.id ?? `p${i}` }));
    const outras = perguntasDaProfissao(daProfissao, desmarcacao, { clinica }).filter((item) => !ocultasIniciais.includes(item.chave));
    const posicao = (chave) => (ordemInicial.includes(chave) ? ordemInicial.indexOf(chave) : ordemInicial.length);
    return [...proprias, ...outras]
      .map((item, i) => ({ item, i }))
      .sort((a, b) => posicao(a.item.chave) - posicao(b.item.chave) || a.i - b.i)
      .map(({ item }) => item);
  });
  const [tiradas, setTiradas] = useState(() => perguntasDaProfissao(daProfissao, desmarcacao, { clinica }).filter((item) => ocultasIniciais.includes(item.chave)));
  const proprias = itens.filter((item) => item.propria);

  const mudar = (chave, campo, valor) => setItens((atuais) => atuais.map((item) => (item.chave === chave ? { ...item, [campo]: valor } : item)));
  const juntar = () => {
    const id = idDePergunta();
    setItens((atuais) => [...atuais, { chave: id, id, propria: true, pergunta: '', resposta: '' }]);
  };
  // Uma pergunta própria apaga-se; uma da profissão vai para as tiradas, de onde pode voltar
  const tirar = (item) => {
    setItens((atuais) => atuais.filter((outro) => outro.chave !== item.chave));
    if (!item.propria) setTiradas((atuais) => [...atuais, item]);
  };
  const repor = (item) => {
    setTiradas((atuais) => atuais.filter((outro) => outro.chave !== item.chave));
    setItens((atuais) => [...atuais, item]);
  };
  const mover = (i, passo) =>
    setItens((atuais) => {
      const lista = [...atuais];
      const [item] = lista.splice(i, 1);
      lista.splice(i + passo, 0, item);
      return lista;
    });

  const botoes = (item, i, nome) => (
    <div className="acoes">
      {i > 0 && (
        <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, -1)}>
          Subir<span className="escondido"> {nome}</span>
        </button>
      )}
      {i < itens.length - 1 && (
        <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, 1)}>
          Descer<span className="escondido"> {nome}</span>
        </button>
      )}
      <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => tirar(item)}>
        Tirar<span className="escondido"> {nome}</span>
      </button>
    </div>
  );

  return (
    <div className="servicos-editor perguntas-editor">
      {!semTitulo && <h3 className="grupo__subtitulo">As perguntas frequentes</h3>}
      <p className="campo__ajuda">
        Pela ordem do site. As tuas escreves tu, até {MAXIMO_PERGUNTAS}; as de sempre da profissão podes tirar e mudar de lugar.
      </p>
      <input type="hidden" name="perguntas" value={JSON.stringify(proprias.map(({ id, pergunta, resposta }) => ({ id, pergunta, resposta })))} />
      <input type="hidden" name="ordemDasPerguntas" value={JSON.stringify(itens.map((item) => item.chave))} />
      <input type="hidden" name="perguntasOcultas" value={JSON.stringify(tiradas.map((item) => item.chave))} />
      {itens.map((item, i) => {
        const nome = item.pergunta || `Pergunta ${i + 1}`;
        if (!item.propria) {
          return (
            <section className="membro-editor pergunta-de-sempre" key={item.chave} aria-label={nome}>
              <p className="pergunta-de-sempre__etiqueta">De sempre, da profissão</p>
              <p className="pergunta-de-sempre__pergunta">{item.pergunta}</p>
              <p className="campo__ajuda">{item.resposta}</p>
              {botoes(item, i, nome)}
            </section>
          );
        }
        return (
          <fieldset className="membro-editor" key={item.chave}>
            <legend>{nome}</legend>
            <div className="membro-editor__campos">
              <div className="campo membro-editor__largo">
                <label htmlFor={`pergunta-${item.chave}`}>Pergunta</label>
                <input
                  id={`pergunta-${item.chave}`}
                  type="text"
                  maxLength={120}
                  placeholder="Atendes ao sábado?"
                  value={item.pergunta}
                  onChange={(evento) => mudar(item.chave, 'pergunta', evento.target.value)}
                />
              </div>
              <div className="campo membro-editor__largo">
                <label htmlFor={`resposta-${item.chave}`}>Resposta</label>
                <textarea id={`resposta-${item.chave}`} rows={3} maxLength={600} value={item.resposta} onChange={(evento) => mudar(item.chave, 'resposta', evento.target.value)} />
              </div>
            </div>
            {botoes(item, i, nome)}
          </fieldset>
        );
      })}
      {proprias.length < MAXIMO_PERGUNTAS && (
        <div>
          <button className="botao botao--contorno" type="button" onClick={juntar}>
            Juntar uma pergunta tua
          </button>
        </div>
      )}
      {tiradas.length > 0 && (
        <div className="perguntas-tiradas">
          <h4 className="perguntas-tiradas__titulo">Tiradas do site</h4>
          <ul>
            {tiradas.map((item) => (
              <li key={item.chave}>
                <span>{item.pergunta}</span>
                <button className="botao botao--texto botao--pequeno" type="button" onClick={() => repor(item)}>
                  Voltar a pôr<span className="escondido"> {item.pergunta}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {erro && <p className="campo__erro">{erro}</p>}
    </div>
  );
}
