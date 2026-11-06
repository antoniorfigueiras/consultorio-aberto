'use client';

import { useEffect, useState } from 'react';
import { arrumarDominio, erroDoDominio, sugestoesDeDominio } from '@/lib/presenca/dominio';

// O que se diz de cada estado da verificação (/api/dominios/livre)
const MENSAGENS = {
  livre: (dominio) => `${dominio} está livre.`,
  ocupado: (dominio) => `${dominio} já está registado. Experimenta outro.`,
  desconhecido: () => 'Não conseguimos confirmar agora. Podes pedir na mesma: confirmamos antes de registar.',
};

/**
 * Escolher um domínio próprio (lib/presenca/dominio.js): escreve-se, ou toca-se numa sugestão feita do nome, e vê-se logo se está
 * livre. valor e aoMudar: o domínio escrito (arrumado). aoVerificar recebe o estado ('livre', 'ocupado',
 * 'desconhecido' ou 'invalido'), para quem usa o componente saber se pode pedir.
 */
export default function EscolherDominio({ id, nome, valor, aoMudar, aoVerificar }) {
  const [estado, setEstado] = useState('');
  const [livres, setLivres] = useState([]);
  const dominio = arrumarDominio(valor);
  const erro = dominio ? erroDoDominio(dominio) : '';

  // As sugestões do nome que estão livres (perguntam-se uma vez, ao abrir)
  useEffect(() => {
    let atual = true;
    Promise.all(
      sugestoesDeDominio(nome).map((sugestao) =>
        fetch(`/api/dominios/livre?dominio=${encodeURIComponent(sugestao)}`)
          .then((resposta) => (resposta.ok ? resposta.json() : null))
          .catch(() => null),
      ),
    ).then((respostas) => {
      if (atual) setLivres(respostas.filter((resposta) => resposta?.estado === 'livre').map((resposta) => resposta.dominio));
    });
    return () => {
      atual = false;
    };
  }, [nome]);

  // O escrito, verificado pouco depois da última tecla
  useEffect(() => {
    setEstado('');
    if (!dominio || erro) {
      aoVerificar?.(dominio ? 'invalido' : '');
      return undefined;
    }
    const controlo = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const resposta = await fetch(`/api/dominios/livre?dominio=${encodeURIComponent(dominio)}`, { signal: controlo.signal });
        const resultado = resposta.ok ? await resposta.json() : { estado: 'desconhecido' };
        setEstado(resultado.estado);
        aoVerificar?.(resultado.estado);
      } catch {}
    }, 500);
    setEstado('a-verificar');
    return () => {
      clearTimeout(espera);
      controlo.abort();
    };
  }, [dominio, erro]);

  const mensagem = erro || (MENSAGENS[estado]?.(dominio) ?? (estado === 'a-verificar' ? 'A verificar…' : ''));
  return (
    <div className="escolher-dominio">
      <input
        id={id}
        type="text"
        inputMode="url"
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        maxLength={70}
        placeholder={sugestoesDeDominio(nome)[0] ?? 'joanasilva.pt'}
        value={valor}
        onChange={(evento) => aoMudar(arrumarDominio(evento.target.value))}
        aria-describedby={`${id}-estado`}
        aria-invalid={erro || estado === 'ocupado' ? 'true' : undefined}
        data-certo={estado === 'livre' ? '' : undefined}
      />
      <p className={`escolher-dominio__estado escolher-dominio__estado--${erro ? 'invalido' : estado || 'vazio'}`} id={`${id}-estado`} aria-live="polite">
        {mensagem}
      </p>
      {livres.length > 0 && (
        <div className="fichas fichas--sugestoes" role="group" aria-label="Sugestões livres">
          {livres.map((sugestao) => (
            <button key={sugestao} type="button" className="ficha" aria-pressed={sugestao === dominio} onClick={() => aoMudar(sugestao)}>
              {sugestao}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
