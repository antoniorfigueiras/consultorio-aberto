'use client';

import { useState } from 'react';
import AcertarFoco from './AcertarFoco';
import { idNovo } from '@/lib/pedido/equipa';
import { PROFISSOES } from '@/lib/pedido/profissao';
import { reduzirFotografia } from '@/lib/imagens/reduzirFotografia';

const FORMATOS = 'image/jpeg,image/png,image/webp';

/**
 * A equipa de uma clínica, no painel e na app: cada profissional com nome, profissão, título, cédula, áreas e uma frase.
 * profissao: a da clínica, para os profissionais novos (numa clínica multidisciplinar, cada um escolhe a sua).
 * Vai para o servidor num campo escondido ("equipa", em JSON), quando se guarda o formulário (lib/pedido/equipa.js).
 * A fotografia de cada um muda logo, pela rota das imagens (api), mas só depois de o profissional estar guardado.
 * apiDoFoco: só no painel (/api/clientes/<id>/foco), para marcar o ponto mais importante de cada fotografia (AcertarFoco).
 */
export default function EditarEquipa({ inicial = [], api, apiDoFoco = '', erro, profissionaisIncluidos, anuidadeExtra, profissao = 'psicologia' }) {
  const [membros, setMembros] = useState(() => inicial.map((membro) => ({ ...membro, areas: (membro.areas ?? []).join(', ') })));
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const guardados = new Set(inicial.map((membro) => membro.id));

  const mudar = (i, campo, valor) => setMembros((atuais) => atuais.map((membro, j) => (j === i ? { ...membro, [campo]: valor } : membro)));
  const juntar = () => setMembros((atuais) => [...atuais, { id: idNovo(), nome: '', profissao, titulo: '', cedula: '', areas: '', sobre: '', fotografia: '' }]);
  const tirar = (i) => setMembros((atuais) => atuais.filter((_, j) => j !== i));
  const mover = (i, passo) =>
    setMembros((atuais) => {
      const lista = [...atuais];
      const [membro] = lista.splice(i, 1);
      lista.splice(i + passo, 0, membro);
      return lista;
    });

  async function mudarFotografia(i, evento) {
    const ficheiro = evento.target.files?.[0];
    evento.target.value = '';
    if (!ficheiro) return;
    const corpo = new FormData();
    corpo.append('tipo', 'equipa');
    corpo.append('membro', membros[i].id);
    corpo.append('ficheiro', await reduzirFotografia(ficheiro));
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(api, { method: 'POST', body: corpo });
      const resultado = await resposta.json();
      if (resultado.ok) {
        const guardado = resultado.cliente.dados.equipa.find((membro) => membro.id === membros[i].id);
        mudar(i, 'fotografia', guardado?.fotografia ?? '');
        setMensagem({ tipo: 'ok', texto: 'Fotografia guardada.' });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar a fotografia.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  // O que vai no formulário: sem as fotografias, que o servidor guarda pelo id
  const valor = JSON.stringify(membros.map(({ fotografia, ...membro }) => ({ ...membro, areas: membro.areas.split(',') })));

  return (
    <section className="grupo" aria-labelledby="grupo-equipa">
      <h2 id="grupo-equipa">A equipa</h2>
      <div className="grupo__campos">
        <p className="campo__ajuda">
          Cada profissional aparece no site com a cédula, como a lei pede. Carrega em Guardar para as mudanças irem para o site. O preço inclui até{' '}
          {profissionaisIncluidos} profissionais; cada um a mais soma {anuidadeExtra} € à anuidade.
        </p>
        <input type="hidden" name="equipa" value={valor} />
        {membros.map((membro, i) => (
          <fieldset className="membro-editor" key={membro.id}>
            <legend>{membro.nome || `Profissional ${i + 1}`}</legend>
            <div className="membro-editor__campos">
              <div className="campo">
                <label htmlFor={`equipa-${membro.id}-nome`}>Nome</label>
                <input id={`equipa-${membro.id}-nome`} type="text" maxLength={80} value={membro.nome} onChange={(evento) => mudar(i, 'nome', evento.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor={`equipa-${membro.id}-profissao`}>Profissão</label>
                <select id={`equipa-${membro.id}-profissao`} value={membro.profissao || profissao} onChange={(evento) => mudar(i, 'profissao', evento.target.value)}>
                  {Object.entries(PROFISSOES).map(([valor, { nome }]) => (
                    <option key={valor} value={valor}>
                      {nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="campo">
                <label htmlFor={`equipa-${membro.id}-titulo`}>Título</label>
                <input id={`equipa-${membro.id}-titulo`} type="text" maxLength={80} value={membro.titulo} onChange={(evento) => mudar(i, 'titulo', evento.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor={`equipa-${membro.id}-cedula`}>Cédula profissional n.º</label>
                <input id={`equipa-${membro.id}-cedula`} type="text" maxLength={20} value={membro.cedula} onChange={(evento) => mudar(i, 'cedula', evento.target.value)} />
              </div>
              <div className="campo">
                <label htmlFor={`equipa-${membro.id}-areas`}>Áreas</label>
                <input
                  id={`equipa-${membro.id}-areas`}
                  type="text"
                  placeholder="Separadas por vírgulas, até 6"
                  value={membro.areas}
                  onChange={(evento) => mudar(i, 'areas', evento.target.value)}
                />
              </div>
              <div className="campo membro-editor__largo">
                <label htmlFor={`equipa-${membro.id}-sobre`}>Uma frase sobre o profissional</label>
                <textarea id={`equipa-${membro.id}-sobre`} rows={2} maxLength={400} value={membro.sobre} onChange={(evento) => mudar(i, 'sobre', evento.target.value)} />
              </div>
            </div>
            <div className="membro-editor__foto">
              {membro.fotografia && apiDoFoco ? (
                <AcertarFoco key={membro.fotografia} api={apiDoFoco} nome={membro.fotografia} descricao={`Fotografia de ${membro.nome}`} />
              ) : membro.fotografia ? (
                <img src={`/api/fotografias/${membro.fotografia}`} alt={`Fotografia de ${membro.nome}`} />
              ) : (
                <p className="campo__ajuda">Sem fotografia: o site mostra as iniciais.</p>
              )}
              {guardados.has(membro.id) ? (
                <div className="campo">
                  <label htmlFor={`equipa-${membro.id}-fotografia`}>{membro.fotografia ? 'Trocar a fotografia' : 'Juntar uma fotografia'}</label>
                  <input id={`equipa-${membro.id}-fotografia`} type="file" accept={FORMATOS} onChange={(evento) => mudarFotografia(i, evento)} disabled={ocupado} />
                </div>
              ) : (
                <p className="campo__ajuda">Guarda primeiro, para juntar a fotografia.</p>
              )}
            </div>
            <div className="acoes">
              {i > 0 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, -1)}>
                  Subir<span className="escondido"> {membro.nome}</span>
                </button>
              )}
              {i < membros.length - 1 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => mover(i, 1)}>
                  Descer<span className="escondido"> {membro.nome}</span>
                </button>
              )}
              {membros.length > 1 && (
                <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => tirar(i)}>
                  Tirar<span className="escondido"> {membro.nome}</span>
                </button>
              )}
            </div>
          </fieldset>
        ))}
        <div>
          <button className="botao botao--contorno" type="button" onClick={juntar}>
            Juntar profissional
          </button>
        </div>
        {erro && <p className="campo__erro">{erro}</p>}
        {mensagem && (
          <p className={`aviso aviso--${mensagem.tipo}`} role="status">
            {mensagem.texto}
          </p>
        )}
      </div>
    </section>
  );
}
