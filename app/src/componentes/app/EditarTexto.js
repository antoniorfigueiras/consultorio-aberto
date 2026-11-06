'use client';

import { useState } from 'react';
import { AJUDA_FORMATO, MAXIMO_CORPO, MAXIMO_TITULO } from '@/lib/textos/textos';

/**
 * Escrever ou mudar um texto do site. inicial: o texto, ou null para um novo.
 * pastaNoSite: onde ficam os textos no site publicado (vazio se o site ainda não estiver publicado).
 */
export default function EditarTexto({ inicial, publicado, pastaNoSite }) {
  const [texto, setTexto] = useState(inicial);
  const [titulo, setTitulo] = useState(inicial?.titulo ?? '');
  const [corpo, setCorpo] = useState(inicial?.corpo ?? '');
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(url, opcoes) {
    try {
      const resposta = await fetch(url, opcoes);
      if (resposta.status === 401) return { ok: false, erro: 'A tua sessão terminou. Abre outra vez o link que te enviámos.' };
      return await resposta.json();
    } catch {
      return { ok: false, erro: 'Sem ligação. Tenta outra vez.' };
    }
  }

  async function guardar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    const resultado = await pedir(texto ? `/api/meu/textos/${texto.id}` : '/api/meu/textos', {
      method: texto ? 'PUT' : 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ titulo, corpo }),
    });
    setOcupado(false);
    if (!resultado.ok) {
      setErros(resultado.erros ?? {});
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      return;
    }
    setErros({});
    // Um texto novo passa a ter endereço próprio na app: recarregar a página já o abre para mudar
    if (!texto) window.history.replaceState(null, '', `/meu/textos/${resultado.texto.id}`);
    setTexto(resultado.texto);
    setMensagem({ tipo: 'ok', texto: publicado ? 'Guardado. Já está no teu site.' : 'Guardado. Vai aparecer quando o teu site for publicado.' });
  }

  async function apagar() {
    if (!window.confirm(`Apagar o texto «${texto.titulo}»? Sai também do site.`)) return;
    setOcupado(true);
    const resultado = await pedir(`/api/meu/textos/${texto.id}`, { method: 'DELETE' });
    if (resultado.ok) {
      window.location.href = '/meu/textos';
      return;
    }
    setOcupado(false);
    setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível apagar.' });
  }

  return (
    <form onSubmit={guardar} noValidate>
      <section className="grupo" aria-label="Texto">
        <div className="grupo__campos">
          <div className="campo">
            <label htmlFor="texto-titulo">Título</label>
            <p className="campo__ajuda" id="texto-titulo-ajuda">
              Uma pergunta ou uma ideia, como os pacientes a escreveriam no Google. Por exemplo, «Ansiedade: quando vale a pena pedir ajuda».
            </p>
            <input
              id="texto-titulo"
              type="text"
              maxLength={MAXIMO_TITULO}
              value={titulo}
              onChange={(evento) => setTitulo(evento.target.value)}
              aria-invalid={erros.titulo ? true : undefined}
              aria-describedby={`texto-titulo-ajuda${erros.titulo ? ' texto-titulo-erro' : ''}`}
            />
            {erros.titulo && (
              <p className="campo__erro" id="texto-titulo-erro">
                {erros.titulo}
              </p>
            )}
          </div>
          <div className="campo">
            <label htmlFor="texto-corpo">Texto</label>
            <p className="campo__ajuda" id="texto-corpo-ajuda">
              {AJUDA_FORMATO} Escreve para os pacientes, tratando-os por você.
            </p>
            <textarea
              id="texto-corpo"
              className="texto-corpo"
              maxLength={MAXIMO_CORPO}
              value={corpo}
              onChange={(evento) => setCorpo(evento.target.value)}
              aria-invalid={erros.corpo ? true : undefined}
              aria-describedby={`texto-corpo-ajuda${erros.corpo ? ' texto-corpo-erro' : ''}`}
            />
            {erros.corpo && (
              <p className="campo__erro" id="texto-corpo-erro">
                {erros.corpo}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="barra-acoes">
        {mensagem && (
          <p className={`aviso aviso--${mensagem.tipo}`} role="status">
            {mensagem.texto}
          </p>
        )}
        <div className="acoes">
          <button className="botao botao--tinta" type="submit" disabled={ocupado}>
            {ocupado ? 'A guardar…' : texto ? 'Guardar' : 'Publicar o texto'}
          </button>
          {texto && pastaNoSite && (
            <a className="botao botao--contorno" href={`${pastaNoSite}${texto.slug}.html`} target="_blank" rel="noopener">
              Ver no site
            </a>
          )}
          {texto && (
            <button className="botao botao--texto" type="button" onClick={apagar} disabled={ocupado}>
              Apagar
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
