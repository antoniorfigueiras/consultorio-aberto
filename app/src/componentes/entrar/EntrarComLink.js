'use client';

import { useState } from 'react';

// Aceita o link inteiro (mesmo com o texto da mensagem à volta) ou só o código que vem depois de ?t=
function codigoDoLink(texto) {
  const doLink = texto.match(/\/meu\/entrar\?t=([A-Za-z0-9_-]+)/);
  if (doLink) return doLink[1];
  return /^[A-Za-z0-9_-]{20,}$/.test(texto) ? texto : '';
}

// No iPhone, os links do WhatsApp abrem sempre no Safari, e a app instalada pode não ficar com a sessão do Safari.
// Colar o link aqui faz a entrada dentro da própria app.
export default function EntrarComLink() {
  const [erro, setErro] = useState('');

  function entrar(evento) {
    evento.preventDefault();
    const codigo = codigoDoLink(String(new FormData(evento.currentTarget).get('link') ?? '').trim());
    if (!codigo) {
      setErro('Isto não parece o link que te enviámos. Copia-o outra vez da mensagem.');
      return;
    }
    // Colado aqui, é a própria pessoa: entra logo, sem a página «Entrar» (que serve para os programas que abrem os links
    // não os gastarem; lib/acesso/acesso.js)
    const formulario = document.createElement('form');
    formulario.method = 'post';
    formulario.action = '/api/meu/entrar';
    const campo = document.createElement('input');
    campo.type = 'hidden';
    campo.name = 't';
    campo.value = codigo;
    formulario.append(campo);
    document.body.append(formulario);
    formulario.submit();
  }

  return (
    <form className="grupo" onSubmit={entrar} noValidate>
      <div className="campo">
        <label htmlFor="link-acesso">Ou cola aqui o link</label>
        <p className="campo__ajuda" id="link-acesso-ajuda">
          Se instalaste a app no iPhone, ela não abre os links do WhatsApp. Na mensagem, carrega no link sem soltar, escolhe Copiar e cola-o aqui.
        </p>
        <input
          id="link-acesso"
          name="link"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? 'link-acesso-ajuda link-acesso-erro' : 'link-acesso-ajuda'}
        />
        {erro && (
          <p className="campo__erro" id="link-acesso-erro" role="alert">
            {erro}
          </p>
        )}
      </div>
      <div className="acoes">
        <button className="botao botao--tinta" type="submit">
          Entrar
        </button>
      </div>
    </form>
  );
}
