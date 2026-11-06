'use client';

import { useState } from 'react';
import { MAXIMO_SERVICOS, idDeServico } from '@/lib/pedido/servicos';

/**
 * As consultas e os preços do site, no painel e na app, dentro de "As tuas consultas": a consulta principal (a primeira,
 * que dá a duração e o preço ao diretório e aos cartões) e, se houver, outros serviços. Cada um com nome, duração,
 * preço, onde e o que inclui. Vai para o servidor num campo escondido ("servicos", em JSON), quando se guarda o
 * formulário (lib/pedido/servicos.js, normalizarServicos). inicial: os serviços do site (servicosDe).
 */
// semTitulo: na app, a página da parte já tem o título (app/meu/site/[parte]); palavras: «sessão» em vez de «consulta», na
// fisioterapia e na terapia da fala (lib/pedido/partesDoSite.js)
export default function EditarServicos({ inicial = [], erro, clinica = false, semTitulo = false, palavras = (texto) => texto }) {
  // Os que vêm sem id (a consulta por omissão, lib/pedido/servicos.js) ficam com um pela posição: igual no servidor e no browser,
  // senão o HTML não bate certo. Só os juntados aqui recebem um ao acaso.
  const [servicos, setServicos] = useState(() => inicial.map((servico, i) => ({ id: servico.id ?? `s${i}`, nome: '', duracao: '', preco: '', modo: '', nota: '', ...servico })));

  const mudar = (i, campo, valor) => setServicos((atuais) => atuais.map((servico, j) => (j === i ? { ...servico, [campo]: valor } : servico)));
  const juntar = () => setServicos((atuais) => [...atuais, { id: idDeServico(), nome: '', duracao: '', preco: '', modo: '', nota: '' }]);
  const tirar = (i) => setServicos((atuais) => atuais.filter((_, j) => j !== i));
  const mover = (i, passo) =>
    setServicos((atuais) => {
      const lista = [...atuais];
      const [servico] = lista.splice(i, 1);
      lista.splice(i + passo, 0, servico);
      return lista;
    });

  const ondePorExemplo = clinica ? 'Na clínica e online' : 'No consultório e online';

  return (
    <div className="servicos-editor">
      {!semTitulo && <h3 className="grupo__subtitulo">{palavras('Consultas e preços')}</h3>}
      <p className="campo__ajuda">
        {palavras(
          `A primeira é a consulta principal: a duração e o preço dela aparecem também no diretório. Podes juntar outros serviços, como a primeira consulta, uma avaliação ou uma reunião com a família, até ${MAXIMO_SERVICOS}.`,
        )}
      </p>
      <input type="hidden" name="servicos" value={JSON.stringify(servicos)} />
      {servicos.map((servico, i) => {
        const nome = servico.nome || (i === 0 ? palavras('A consulta principal') : `Serviço ${i + 1}`);
        return (
          <fieldset className="membro-editor" key={servico.id}>
            <legend>{i === 0 ? `${nome} (a principal)` : nome}</legend>
            <div className="membro-editor__campos">
              <div className="campo membro-editor__largo">
                <label htmlFor={`servico-${servico.id}-nome`}>Nome</label>
                <input id={`servico-${servico.id}-nome`} type="text" maxLength={60} placeholder="Por exemplo, Primeira consulta" value={servico.nome} onChange={(evento) => mudar(i, 'nome', evento.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor={`servico-${servico.id}-duracao`}>Duração</label>
                <input id={`servico-${servico.id}-duracao`} type="text" maxLength={30} placeholder="50 minutos" value={servico.duracao} onChange={(evento) => mudar(i, 'duracao', evento.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor={`servico-${servico.id}-preco`}>Preço</label>
                <input id={`servico-${servico.id}-preco`} type="text" maxLength={30} placeholder="55 €" value={servico.preco} onChange={(evento) => mudar(i, 'preco', evento.target.value)} />
              </div>
              <div className="campo membro-editor__largo">
                <label htmlFor={`servico-${servico.id}-modo`}>Onde (opcional)</label>
                <input id={`servico-${servico.id}-modo`} type="text" maxLength={60} placeholder={ondePorExemplo} value={servico.modo} onChange={(evento) => mudar(i, 'modo', evento.target.value)} />
              </div>
              <div className="campo membro-editor__largo">
                <label htmlFor={`servico-${servico.id}-nota`}>O que inclui (opcional)</label>
                <textarea id={`servico-${servico.id}-nota`} rows={2} maxLength={160} value={servico.nota} onChange={(evento) => mudar(i, 'nota', evento.target.value)} />
              </div>
            </div>
            <div className="acoes">
              {i > 0 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, -1)}>
                  Subir<span className="escondido"> {nome}</span>
                </button>
              )}
              {i < servicos.length - 1 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, 1)}>
                  Descer<span className="escondido"> {nome}</span>
                </button>
              )}
              {servicos.length > 1 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => tirar(i)}>
                  Tirar<span className="escondido"> {nome}</span>
                </button>
              )}
            </div>
          </fieldset>
        );
      })}
      {servicos.length < MAXIMO_SERVICOS && (
        <div>
          <button className="botao botao--contorno" type="button" onClick={juntar}>
            Juntar serviço
          </button>
        </div>
      )}
      {erro && <p className="campo__erro">{erro}</p>}
    </div>
  );
}
