'use client';

import { useEffect, useRef, useState } from 'react';
import { FORMATOS, desenharImagemDasVagas } from '@/lib/imagens/imagemDasVagas';
import { vibrar } from './animar';

/**
 * A imagem das vagas, em «Divulgar»: para o Instagram ou o WhatsApp, com as vagas de agora, desenhada no telemóvel com o
 * desenho do site (lib/imagens/imagemDasVagas.js: a família, as cores, o monograma e as letras dele). Faz-se sozinha
 * quando a aba abre e quando as vagas mudam; escolhe-se a publicação ou a story. Leva a cédula e o registo na ERS (é
 * publicidade em saúde). ativa: a aba já se abriu. dados: null sem o site publicado.
 */
export default function ImagemParaPartilhar({ dados, vagas, ativa, clinica, irPara }) {
  const [formato, setFormato] = useState('publicacao');
  const [imagem, setImagem] = useState(null);
  const [aCriar, setACriar] = useState(false);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  // As imagens já feitas, por formato e vagas: trocar de formato é logo. Saem todas quando os dados mudam
  const feitas = useRef({ dados: null, imagens: new Map() });
  const chave = `${formato}|${vagas}`;
  const pronta = imagem?.chave === chave ? imagem : null;

  useEffect(() => {
    if (!ativa || !dados || vagas === 'oculto') return undefined;
    if (feitas.current.dados !== dados) {
      feitas.current.imagens.forEach((cada) => URL.revokeObjectURL(cada.url));
      feitas.current = { dados, imagens: new Map() };
    }
    const guardada = feitas.current.imagens.get(chave);
    setErro('');
    if (guardada) {
      setImagem(guardada);
      return undefined;
    }
    let cancelado = false;
    const deQuem = feitas.current;
    setACriar(true);
    desenharImagemDasVagas(formato, { ...dados, vagas })
      .then((blob) => {
        const nova = { chave, ficheiro: new File([blob], `vagas-${formato}.png`, { type: 'image/png' }), url: URL.createObjectURL(blob) };
        if (feitas.current !== deQuem) return URL.revokeObjectURL(nova.url);
        deQuem.imagens.set(chave, nova);
        if (!cancelado) setImagem(nova);
        return undefined;
      })
      .catch(() => {
        if (!cancelado) setErro('Não foi possível criar a imagem.');
      })
      .finally(() => {
        if (!cancelado) setACriar(false);
      });
    return () => {
      cancelado = true;
    };
  }, [ativa, dados, vagas, formato, chave, tentativa]);

  useEffect(() => {
    const guardadas = feitas.current;
    return () => guardadas.imagens.forEach((cada) => URL.revokeObjectURL(cada.url));
  }, []);

  // A partilha tem de ser logo a seguir a um toque: por isso a imagem já está feita
  async function partilhar() {
    vibrar(10);
    if (navigator.canShare?.({ files: [pronta.ficheiro] })) {
      await navigator.share({ files: [pronta.ficheiro] }).catch(() => {});
      return;
    }
    const ligacao = document.createElement('a');
    ligacao.href = pronta.url;
    ligacao.download = pronta.ficheiro.name;
    ligacao.click();
  }

  if (!dados) {
    return (
      <section className="m-bloco" aria-labelledby="t-imagem">
        <h2 className="m-bloco__titulo" id="t-imagem">
          A imagem das vagas
        </h2>
        <p className="m-nota">Fica pronta quando o site estiver no ar: uma imagem com as vagas de cada semana, para o Instagram e o WhatsApp.</p>
      </section>
    );
  }

  return (
    <section className="m-bloco" aria-labelledby="t-partilhar">
      <h2 className="m-bloco__titulo" id="t-partilhar">
        A imagem das vagas
      </h2>
      {vagas === 'oculto' ? (
        <>
          <p className="m-nota">O site não está a mostrar as vagas, por isso não há imagem delas.</p>
          <button type="button" className="botao botao--contorno m-largo" onClick={() => irPara('hoje')}>
            Mostrar as vagas
          </button>
        </>
      ) : (
        <>
          <p className="m-bloco__texto">
            {`Para o Instagram e o WhatsApp, com o desenho e as cores ${clinica ? 'do site' : 'do teu site'}. Muda sozinha quando mudas as vagas, e leva a cédula e o registo na ERS, como a lei pede na publicidade em saúde.`}
          </p>
          <div className="m-formato" role="group" aria-label="O formato da imagem">
            {Object.entries(FORMATOS).map(([valor, { nome }]) => (
              <button
                key={valor}
                type="button"
                aria-pressed={formato === valor}
                onClick={() => {
                  vibrar(6);
                  setFormato(valor);
                }}
              >
                {nome}
              </button>
            ))}
          </div>
          <div className={`m-iv m-iv--${formato}`} aria-busy={aCriar}>
            {pronta ? <img key={pronta.url} src={pronta.url} alt={clinica ? 'A imagem com as vagas da clínica' : 'A imagem com as tuas vagas'} /> : <span className="m-iv__espera" aria-hidden="true" />}
          </div>
          {erro ? (
            <p className="m-erro" role="alert">
              {erro}{' '}
              <button type="button" className="m-texto-botao" onClick={() => setTentativa((n) => n + 1)}>
                Tentar outra vez
              </button>
            </p>
          ) : (
            <button type="button" className="botao botao--tinta m-largo" disabled={!pronta} onClick={partilhar}>
              Partilhar ou guardar
            </button>
          )}
        </>
      )}
    </section>
  );
}
