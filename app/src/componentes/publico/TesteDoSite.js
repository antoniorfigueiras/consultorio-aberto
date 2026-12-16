'use client';

import { useEffect, useRef, useState } from 'react';
import { GRUPOS, PERGUNTAS, RESPOSTAS, listaEmTexto, respostasValidas, resultadoDoTeste, tituloDoResultado } from '@/lib/publico/testeDoSite';

// As dez perguntas de «O teu site está em ordem?» (/site-em-ordem) e o resultado, por baixo. Com JavaScript, as respostas
// não saem do browser; sem ele, o formulário volta à mesma página com as respostas no endereço, e o servidor mostra o
// resultado. iniciais: as respostas do endereço; origem: a campanha (?de=); antesDeAbrir: os botões levam à lista.
export default function TesteDoSite({ iniciais = {}, origem = '', antesDeAbrir = false, endereco, preco }) {
  const [respostas, setRespostas] = useState(iniciais);
  const [visto, setVisto] = useState(Boolean(resultadoDoTeste(iniciais)));
  const [mensagem, setMensagem] = useState('');
  const titulo = useRef(null);
  const irParaOResultado = useRef(false);
  const resultado = visto ? resultadoDoTeste(respostas) : null;
  const respondidas = Object.keys(respostas).length;

  useEffect(() => {
    if (!irParaOResultado.current) return;
    irParaOResultado.current = false;
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.closest('section')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });

  const mudar = (evento) => {
    setRespostas(respostasValidas(Object.fromEntries(new FormData(evento.currentTarget))));
    setMensagem('');
  };

  const verResultado = (evento) => {
    evento.preventDefault();
    setRespostas(respostasValidas(Object.fromEntries(new FormData(evento.currentTarget))));
    setVisto(true);
    irParaOResultado.current = true;
  };

  const copiar = async () => {
    const lista = listaEmTexto(resultado, endereco);
    try {
      await navigator.clipboard.writeText(lista);
      setMensagem('Lista copiada.');
    } catch {
      setMensagem('Não consegui copiar. Seleciona a lista e copia-a à mão.');
    }
  };

  return (
    <>
      <form id="perguntas" method="get" action="/site-em-ordem#resultado" onChange={mudar} onSubmit={verResultado}>
        {origem && <input type="hidden" name="de" value={origem} />}
        {GRUPOS.map((grupo) => (
          <section key={grupo.id} className="grupo" id={grupo.id} data-seccao={grupo.titulo} aria-labelledby={`t-${grupo.id}`}>
            <h2 id={`t-${grupo.id}`}>{grupo.titulo}</h2>
            <div className="teste-site__perguntas">
              {grupo.perguntas.map(({ id, pergunta, ajuda }) => (
                <fieldset key={id} className="teste-site__pergunta" aria-describedby={ajuda ? `ajuda-${id}` : undefined}>
                  <legend>{pergunta}</legend>
                  {ajuda && (
                    <p className="campo__ajuda" id={`ajuda-${id}`}>
                      {ajuda}
                    </p>
                  )}
                  <div className="teste-site__respostas">
                    {RESPOSTAS.map(({ valor, nome }) => (
                      <label key={valor} className="modo">
                        <input type="radio" name={id} value={valor} required defaultChecked={iniciais[id] === valor} />
                        {nome}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          </section>
        ))}
        <div className="teste-site__enviar">
          <button className="botao botao--tinta" type="submit">
            Ver o que falta
          </button>
          <p className="campo__ajuda" aria-live="polite">
            {respondidas === PERGUNTAS.length ? 'As dez estão respondidas.' : `${respondidas} de ${PERGUNTAS.length} respondidas`}
          </p>
        </div>
      </form>

      {resultado && (
        <section className="grupo teste-site__resultado" id="resultado" aria-labelledby="t-resultado">
          <h2 id="t-resultado" ref={titulo} tabIndex={-1}>
            {tituloDoResultado(resultado)}
          </h2>
          {resultado.falta.length + resultado.confirmar.length === 0 ? (
            <p>Tem o que as regras pedem e o que quem te procura precisa. Volta a ver isto quando mudares de morada, de preço ou de horário.</p>
          ) : (
            <>
              {resultado.falta.length > 0 && (
                <ul className="teste-site__lista">
                  {resultado.falta.map((item) => (
                    <li key={item.id}>
                      <strong>{item.falta}</strong>
                      <span>{item.fazer}</span>
                      {item.fonte && <small>{item.fonte}</small>}
                    </li>
                  ))}
                </ul>
              )}
              {resultado.confirmar.length > 0 && (
                <>
                  <h3 className="grupo__subtitulo">Por confirmar</h3>
                  <ul className="teste-site__lista teste-site__lista--confirmar">
                    {resultado.confirmar.map((item) => (
                      <li key={item.id}>
                        <strong>{item.falta}</strong>
                        <span>{item.confirmar}</span>
                        {item.fonte && <small>{item.fonte}</small>}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="acoes">
                <button type="button" className="botao botao--contorno" onClick={copiar}>
                  Copiar a lista
                </button>
                <p className="campo__ajuda" role="status">
                  {mensagem || 'Para guardares, ou para enviares a quem te fez o site.'}
                </p>
              </div>
            </>
          )}
        </section>
      )}

      {resultado && resultado.falta.length + resultado.confirmar.length > 0 && (
        <section className="grupo" id="passar" aria-labelledby="t-passar">
          <h2 id="t-passar">Ou passamos o teu site para cá</h2>
          <p>
            Dizes-nos o endereço e passamos os textos, as fotografias e o domínio para um site novo, com tudo o que está nesta lista. O antigo fica no ar até aprovares o
            novo, e só pagas depois de o veres.
          </p>
          {antesDeAbrir && (
            <p className="campo__ajuda">
              Abrimos no início de 2027. Quem está na lista paga {preco}&nbsp;€, com o primeiro ano.
            </p>
          )}
          <div className="acoes">
            <a className="botao botao--luz" href={antesDeAbrir ? '/#lista' : '/comecar'}>
              {antesDeAbrir ? 'Avisa-me no lançamento' : 'Começar o meu site'}
            </a>
            <a className="botao botao--contorno" href="/#experimenta">
              Ver como ficava
            </a>
          </div>
        </section>
      )}
    </>
  );
}
