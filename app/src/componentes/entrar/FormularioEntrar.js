'use client';

import { startAuthentication } from '@simplewebauthn/browser';
import { useState } from 'react';

const pedirJson = async (caminho, corpo) => {
  try {
    const resposta = await fetch(caminho, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo ?? {}) });
    return await resposta.json();
  } catch {
    return { ok: false, erro: 'Não foi possível entrar. Verifica a ligação.' };
  }
};

/**
 * A entrada no painel: a palavra-passe e, com os dois passos ativos (lib/acesso/doisPassos.js), o segundo passo, com o
 * que estiver ligado: a chave de acesso (a impressão digital, o rosto ou o PIN), o código da app autenticadora, o código
 * por email (a reserva) ou um código de recuperação.
 */
export default function FormularioEntrar() {
  const [erro, setErro] = useState('');
  const [aEntrar, setAEntrar] = useState(false);
  const [segundo, setSegundo] = useState(null);
  const [modo, setModo] = useState('');
  const [aviso, setAviso] = useState('');

  const abrirPainel = () => {
    window.location.href = '/painel/';
  };

  async function entrar(evento) {
    evento.preventDefault();
    setAEntrar(true);
    setErro('');
    const palavraPasse = new FormData(evento.currentTarget).get('palavraPasse');
    const resultado = await pedirJson('/api/sessao', { palavraPasse });
    if (resultado.ok && resultado.segundoPasso) {
      setSegundo(resultado.segundoPasso);
      setModo(resultado.segundoPasso.app ? 'app' : '');
      setAEntrar(false);
      return;
    }
    if (resultado.ok) return abrirPainel();
    setErro(resultado.erro ?? 'Não foi possível entrar.');
    setAEntrar(false);
  }

  async function confirmar(corpo) {
    setAEntrar(true);
    setErro('');
    const resultado = await pedirJson('/api/sessao/segundo-passo', corpo);
    if (resultado.ok) return abrirPainel();
    setErro(resultado.erro ?? 'Não foi possível entrar.');
    setAEntrar(false);
  }

  async function comChave() {
    setAEntrar(true);
    setErro('');
    const { ok, opcoes, erro: falha } = await pedirJson('/api/sessao/segundo-passo/opcoes');
    if (!ok) {
      setErro(falha ?? 'Não foi possível começar.');
      setAEntrar(false);
      return;
    }
    try {
      const resposta = await startAuthentication({ optionsJSON: opcoes });
      await confirmar({ tipo: 'chave', resposta });
    } catch {
      setErro('A chave não foi usada. Tenta outra vez, ou escolhe outra forma aqui em baixo.');
      setAEntrar(false);
    }
  }

  async function pedirEmail() {
    setAEntrar(true);
    setErro('');
    const resultado = await pedirJson('/api/sessao/segundo-passo/email');
    setAEntrar(false);
    if (!resultado.ok) return setErro(resultado.erro ?? 'O email não saiu.');
    setAviso(`Enviámos um código para ${resultado.para}. Vale 10 minutos.`);
    setModo('email');
  }

  const formularioDeCodigo = (tipo, rotulo, ajuda) => (
    <form
      className="segundo-passo__codigo"
      onSubmit={(evento) => {
        evento.preventDefault();
        confirmar({ tipo, codigo: new FormData(evento.currentTarget).get('codigo') });
      }}
    >
      <div className="campo">
        <label htmlFor={`codigo-${tipo}`}>{rotulo}</label>
        {ajuda && <p className="campo__ajuda">{ajuda}</p>}
        <input id={`codigo-${tipo}`} name="codigo" type="text" inputMode={tipo === 'recuperacao' ? 'text' : 'numeric'} autoComplete="one-time-code" required autoFocus />
      </div>
      <div className="acoes">
        <button className="botao botao--tinta" type="submit" disabled={aEntrar}>
          Entrar
        </button>
      </div>
    </form>
  );

  if (segundo) {
    return (
      <div className="grupo segundo-passo">
        <h2>Segundo passo</h2>
        <p className="campo__ajuda">A palavra-passe está certa. Confirma que és tu:</p>
        {segundo.chave && (
          <button type="button" className="botao botao--tinta botao--largo" disabled={aEntrar} onClick={comChave}>
            Usar a impressão digital, o rosto ou o PIN
          </button>
        )}
        {modo === 'app' && formularioDeCodigo('app', 'O código da app autenticadora', 'Os 6 algarismos que a app (Google Authenticator, Microsoft Authenticator) mostra agora.')}
        {modo === 'email' && formularioDeCodigo('email', 'O código do email', aviso)}
        {modo === 'recuperacao' && formularioDeCodigo('recuperacao', 'Um código de recuperação', 'Um dos 10 que guardaste, como abcd-efgh. Cada um serve uma vez.')}
        <p className="segundo-passo__outras">
          {segundo.app && modo !== 'app' && (
            <button type="button" className="agenda-texto" onClick={() => setModo('app')}>
              Usar o código da app
            </button>
          )}
          {segundo.email && (
            <button type="button" className="agenda-texto" disabled={aEntrar} onClick={pedirEmail}>
              {modo === 'email' ? 'Enviar outro código por email' : 'Enviar um código por email'}
            </button>
          )}
          {segundo.recuperacao && modo !== 'recuperacao' && (
            <button type="button" className="agenda-texto" onClick={() => setModo('recuperacao')}>
              Usar um código de recuperação
            </button>
          )}
        </p>
        {erro && (
          <p className="aviso aviso--erro" role="alert">
            {erro}
          </p>
        )}
      </div>
    );
  }

  return (
    <form className="grupo" onSubmit={entrar}>
      <div className="campo">
        <label htmlFor="palavra-passe">Palavra-passe</label>
        <input
          id="palavra-passe"
          name="palavraPasse"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? 'palavra-passe-erro' : undefined}
        />
        {erro && (
          <p className="campo__erro" id="palavra-passe-erro" role="alert">
            {erro}
          </p>
        )}
      </div>
      <div className="acoes">
        <button className="botao botao--tinta" type="submit" disabled={aEntrar}>
          {aEntrar ? 'A entrar…' : 'Entrar'}
        </button>
      </div>
    </form>
  );
}
