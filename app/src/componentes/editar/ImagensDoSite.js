'use client';

import { useState } from 'react';
import AcertarFoco from './AcertarFoco';
import { reduzirFotografia } from '@/lib/imagens/reduzirFotografia';

const MAXIMO_GALERIA = 4;
const FORMATOS = 'image/jpeg,image/png,image/webp';

/**
 * O logótipo e as fotografias do consultório, no painel e na app "O meu consultório".
 * api: /api/meu/imagens ou /api/clientes/<id>/imagens (lib/imagens/imagens.js). Muda logo, sem precisar de guardar.
 * aoMudar: recebe o cliente atualizado (no painel, para o resto do editor ficar certo).
 * apiDoFoco: só no painel (/api/clientes/<id>/foco), para marcar o ponto mais importante de cada fotografia (AcertarFoco).
 */
export default function ImagensDoSite({ api, apiDoFoco = '', inicial, aoMudar, clinica = false }) {
  const [logotipo, setLogotipo] = useState(inicial.logotipo ?? '');
  const [galeria, setGaleria] = useState(inicial.galeria ?? []);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const espaco = clinica ? 'da clínica' : 'do consultório';

  async function pedir(opcoes, sucesso) {
    setOcupado(true);
    setMensagem(null);
    let resultado;
    try {
      const resposta = await fetch(api, opcoes);
      resultado = resposta.status === 401 ? { ok: false, erro: 'A sessão terminou. Entra outra vez.' } : await resposta.json();
    } catch {
      resultado = { ok: false, erro: 'Sem ligação. Tenta outra vez.' };
    }
    if (resultado.ok) {
      setLogotipo(resultado.cliente.dados.logotipo ?? '');
      setGaleria(resultado.cliente.dados.galeria ?? []);
      setMensagem({ tipo: 'ok', texto: sucesso });
      aoMudar?.(resultado.cliente);
    } else {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível mudar a imagem.' });
    }
    setOcupado(false);
  }

  function juntar(tipo) {
    return async (evento) => {
      const ficheiro = evento.target.files?.[0];
      evento.target.value = '';
      if (!ficheiro) return;
      const corpo = new FormData();
      corpo.append('tipo', tipo);
      // As fotografias reduzidas no telemóvel, sem a localização (lib/imagens/reduzirFotografia.js); o logótipo vai como está
      corpo.append('ficheiro', tipo === 'logotipo' ? ficheiro : await reduzirFotografia(ficheiro));
      pedir({ method: 'POST', body: corpo }, tipo === 'logotipo' ? 'Logótipo guardado.' : 'Fotografia guardada.');
    };
  }

  const json = (metodo, corpo) => ({ method: metodo, headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });

  return (
    <>
      <section className="grupo" aria-labelledby="grupo-logotipo">
        <h2 id="grupo-logotipo">Logótipo</h2>
        <div className="grupo__campos">
          {logotipo ? (
            <img className="logotipo-atual" src={`/api/fotografias/${logotipo}`} alt="O logótipo" />
          ) : (
            <p className="campo__ajuda">Sem logótipo. O cabeçalho do site mostra o nome.</p>
          )}
          <div className="campo">
            <p className="campo__ajuda">Opcional. De preferência em PNG com fundo transparente. Fica no lugar do nome, no cabeçalho.</p>
            {/* O campo do ficheiro fica escondido (mas chega-se com o teclado); o botão é o rótulo */}
            <input id={`${api}-logotipo`} className="ficheiro-escondido" type="file" accept={FORMATOS} onChange={juntar('logotipo')} disabled={ocupado} />
            <label className="botao botao--contorno botao-ficheiro" htmlFor={`${api}-logotipo`}>
              {logotipo ? 'Trocar o logótipo' : 'Juntar um logótipo'}
            </label>
          </div>
          {logotipo && (
            <div>
              <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => pedir(json('DELETE', { tipo: 'logotipo' }), 'Logótipo tirado.')} disabled={ocupado}>
                Tirar o logótipo
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="grupo" aria-labelledby="grupo-galeria">
        <h2 id="grupo-galeria">Fotografias {espaco}</h2>
        <div className="grupo__campos">
          <p className="campo__ajuda">
            Até {MAXIMO_GALERIA}: o espaço, com boa luz e sem pessoas. Aparecem numa secção própria do site. Com a abertura «A sala», a primeira fica em
            grande no topo.
          </p>
          {galeria.length > 0 && (
            <ul className={`galeria-editor${apiDoFoco ? ' galeria-editor--foco' : ''}`}>
              {galeria.map((nome, i) => (
                <li key={nome}>
                  {apiDoFoco ? (
                    <AcertarFoco api={apiDoFoco} nome={nome} descricao={`Fotografia ${i + 1} ${espaco}`} />
                  ) : (
                    <img src={`/api/fotografias/${nome}`} alt={`Fotografia ${i + 1} ${espaco}`} />
                  )}
                  <div className="acoes">
                    {i > 0 && (
                      <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => pedir(json('PATCH', { nome }), 'Fica em primeiro.')} disabled={ocupado}>
                        Pôr em primeiro
                      </button>
                    )}
                    <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => pedir(json('DELETE', { tipo: 'galeria', nome }), 'Fotografia tirada.')} disabled={ocupado}>
                      Tirar<span className="escondido"> a fotografia {i + 1}</span>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {galeria.length < MAXIMO_GALERIA && (
            <div className="campo">
              <p className="campo__ajuda">Em JPG, PNG ou WEBP, até 10 MB. Muda logo, sem precisares de guardar.</p>
              <input id={`${api}-galeria`} className="ficheiro-escondido" type="file" accept={FORMATOS} onChange={juntar('galeria')} disabled={ocupado} />
              <label className="botao botao--contorno botao-ficheiro" htmlFor={`${api}-galeria`}>
                Juntar uma fotografia {espaco}
              </label>
            </div>
          )}
          {mensagem && (
            <p className={`aviso aviso--${mensagem.tipo}`} role="status">
              {mensagem.texto}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
