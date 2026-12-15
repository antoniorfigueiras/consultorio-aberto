'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { MAXIMO_AVISO, avisoVisivel } from '@/lib/agenda/disponibilidade';
import Gaveta from './Gaveta';
import { useAvisar } from './Recados';
import { MOLA, abanar, animar, vibrar } from './animar';
import { diaEMes, somarDias } from './agendaDaApp';

// Textos prontos: ficam com as datas escolhidas, e podem ser mudados à vontade. Numa clínica, no plural, como no site.
const MODELOS = {
  individual: [
    { id: 'ferias', nome: 'Férias', texto: (ate) => `Estou de férias até ${diaEMes(ate)}. Respondo às mensagens a partir de ${diaEMes(somarDias(ate, 1))}.` },
    { id: 'ausencia', nome: 'Ausência', texto: (ate) => `Estou ausente até ${diaEMes(ate)}. Volto a dar consultas a partir de ${diaEMes(somarDias(ate, 1))}.` },
  ],
  clinica: [
    { id: 'ferias', nome: 'Férias', texto: (ate) => `Estamos de férias até ${diaEMes(ate)}. Respondemos às mensagens a partir de ${diaEMes(somarDias(ate, 1))}.` },
    { id: 'ausencia', nome: 'Ausência', texto: (ate) => `Estamos ausentes até ${diaEMes(ate)}. Voltamos a dar consultas a partir de ${diaEMes(somarDias(ate, 1))}.` },
  ],
};

// Quando aparece, por baixo da faixa
function Quando({ aviso, hoje, publicado }) {
  if (!publicado) {
    return (
      <p>
        <b>
          De {diaEMes(aviso.de)} a {diaEMes(aviso.ate)}
        </b>
        , quando o site estiver no ar.
      </p>
    );
  }
  if (avisoVisivel(aviso)) {
    return (
      <p>
        <b>No site agora</b>, até {diaEMes(aviso.ate)}.
      </p>
    );
  }
  if (aviso.de > hoje) {
    return (
      <p>
        <b>Aparece a {diaEMes(aviso.de)}</b>, até {diaEMes(aviso.ate)}.
      </p>
    );
  }
  return (
    <p>
      <b>Já acabou.</b>
    </p>
  );
}

/**
 * «Vais estar fora?», no fim do «Hoje»: um aviso no cimo do site, com datas, que aparece e desaparece sozinho (as férias,
 * uma ausência). Sem aviso, um cartão com «Pôr um aviso»; com ele, a faixa como o site a mostra. Muda-se numa gaveta.
 * aviso e aberto vêm de cima (componentes/app/MeuConsultorio.js): a faixa no site, na aba «O site», abre a mesma gaveta.
 * aoMudar(aviso ou null) guarda e devolve { ok, erro }.
 */
export default function AvisoNoSite({ aviso, aoMudar, aberto, aoAbrir, publicado, clinica, hoje }) {
  const avisar = useAvisar();
  const id = useId();
  const formulario = useRef(null);
  const cartaz = useRef(null);
  const area = useRef(null);
  const vazio = { texto: '', de: hoje, ate: '' };
  const [rascunho, setRascunho] = useState(aviso ?? vazio);
  const [modelo, setModelo] = useState(null);
  const [erro, setErro] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  // Cada vez que a gaveta abre, começa do aviso guardado
  const [abertoAntes, setAbertoAntes] = useState(aberto);
  if (aberto !== abertoAntes) {
    setAbertoAntes(aberto);
    if (aberto) {
      setRascunho(aviso ?? vazio);
      setModelo(null);
      setErro(null);
    }
  }

  // O cartaz entra com uma mola quando o aviso muda (ao abrir a app, já lá está)
  const chave = aviso ? `${aviso.de}|${aviso.ate}|${aviso.texto}` : '';
  const chaveAntes = useRef(chave);
  useEffect(() => {
    if (chaveAntes.current === chave) return;
    chaveAntes.current = chave;
    if (chave) animar(cartaz.current, [{ opacity: 0, transform: 'translateY(10px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: MOLA });
  }, [chave]);

  const mudar = (mudanca) => setRascunho((atual) => ({ ...atual, ...mudanca }));

  // Os modelos precisam do último dia: «Estou de férias até…», e do dia a seguir, para as respostas
  function usarModelo(escolha) {
    if (!rascunho.ate) {
      setErro('Escolhe primeiro o último dia.');
      abanar(document.getElementById(`${id}-ate`));
      return;
    }
    setErro(null);
    setModelo(escolha.id);
    mudar({ texto: escolha.texto(rascunho.ate) });
    animar(area.current, [{ backgroundColor: '#FDF0E2' }, { backgroundColor: '#FFFFFF' }], { duration: 900 });
    vibrar(6);
  }

  async function guardar(novo) {
    setOcupado(true);
    setErro(null);
    const resultado = await aoMudar(novo);
    setOcupado(false);
    if (!resultado.ok) {
      setErro(resultado.erro ?? 'Não foi possível guardar.');
      abanar(formulario.current);
      return;
    }
    aoAbrir(false);
    vibrar(novo ? 14 : 10);
    if (!novo) avisar('Aviso tirado do site.');
    else if (publicado) avisar('Guardado. O aviso aparece no site nos dias que escolheste.');
    else avisar(`Guardado. Vai aparecer quando ${clinica ? 'o site' : 'o teu site'} for publicado.`);
  }

  const enviar = (evento) => {
    evento.preventDefault();
    guardar({ texto: rascunho.texto, de: rascunho.de, ate: rascunho.ate });
  };

  return (
    <section className="m-fora" aria-labelledby="t-fora">
      <h2 className="m-titulo-seccao" id="t-fora">
        Vais estar fora?
      </h2>
      {aviso ? (
        <div className="m-fora__cartaz" ref={cartaz}>
          <p className="m-fora__legenda">{clinica ? 'Assim, no cimo do site' : 'Assim, no cimo do teu site'}</p>
          <p className="m-fora__faixa">{aviso.texto}</p>
          <div className="m-fora__pe">
            <Quando aviso={aviso} hoje={hoje} publicado={publicado} />
            <button type="button" className="m-texto-botao" onClick={() => aoAbrir(true)}>
              Mudar
            </button>
          </div>
        </div>
      ) : (
        <div className="m-fora__vazio">
          <p>Um aviso no cimo do site, nos dias que escolheres. Desaparece sozinho.</p>
          <button type="button" className="botao botao--tinta botao--pequeno" onClick={() => aoAbrir(true)}>
            Pôr um aviso
          </button>
        </div>
      )}

      <Gaveta
        aberta={aberto}
        aoFechar={() => aoAbrir(false)}
        titulo="Aviso no site"
        texto="Para as férias ou uma ausência. Aparece no cimo do site nos dias que escolheres, e desaparece sozinho. Nesses dias, as horas livres saem do site."
        acoes={
          <>
            <button type="submit" form={`${id}-form`} className="botao botao--tinta" disabled={ocupado}>
              {aviso ? 'Guardar o aviso' : 'Pôr o aviso no site'}
            </button>
            {aviso && (
              <button type="button" className="botao botao--contorno" disabled={ocupado} onClick={() => guardar(null)}>
                Tirar o aviso
              </button>
            )}
          </>
        }
      >
        <form id={`${id}-form`} className="m-formulario" ref={formulario} onSubmit={enviar} noValidate>
          <div className="m-dois-campos">
            <div className="campo">
              <label htmlFor={`${id}-de`}>Primeiro dia</label>
              <input id={`${id}-de`} type="date" min={hoje} value={rascunho.de} onChange={(evento) => mudar({ de: evento.target.value })} />
            </div>
            <div className="campo">
              <label htmlFor={`${id}-ate`}>Último dia</label>
              <input id={`${id}-ate`} type="date" min={rascunho.de || hoje} value={rascunho.ate} onChange={(evento) => mudar({ ate: evento.target.value })} />
            </div>
          </div>
          <div className="campo">
            <span className="m-rotulo" id={`${id}-modelos`}>
              Começar por um modelo
            </span>
            <div className="m-chips" role="group" aria-labelledby={`${id}-modelos`}>
              {MODELOS[clinica ? 'clinica' : 'individual'].map((escolha) => (
                <button key={escolha.id} type="button" className="m-chip" aria-pressed={modelo === escolha.id} onClick={() => usarModelo(escolha)}>
                  {escolha.nome}
                </button>
              ))}
            </div>
          </div>
          <div className="campo">
            <label htmlFor={`${id}-texto`}>Texto do aviso</label>
            <textarea
              id={`${id}-texto`}
              ref={area}
              rows={3}
              maxLength={MAXIMO_AVISO}
              aria-describedby={`${id}-conta`}
              value={rascunho.texto}
              onChange={(evento) => {
                setModelo(null);
                mudar({ texto: evento.target.value });
              }}
            />
            <p className="m-contador" id={`${id}-conta`}>
              {rascunho.texto.length}/{MAXIMO_AVISO}
            </p>
          </div>
          {erro && (
            <p className="m-erro" role="alert">
              {erro}
            </p>
          )}
        </form>
      </Gaveta>
    </section>
  );
}
