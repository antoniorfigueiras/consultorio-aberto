'use client';

import { useState } from 'react';
import { MAXIMO_AVISO, agoraEmLisboa, avisoVisivel, diaPorExtenso, somarDias } from '@/lib/agenda/disponibilidade';
import { pedirMeu } from './pedirMeu';

const diaEMes = (dia) => diaPorExtenso(dia, { day: 'numeric', month: 'long' });

// Textos prontos: ficam com as datas escolhidas, e podem ser mudados à vontade. Numa clínica, no plural, como no site.
const MODELOS_CLINICA = [
  { nome: 'Férias', texto: (ate) => `Estamos de férias até ${diaEMes(ate)}. Respondemos às mensagens a partir de ${diaEMes(somarDias(ate, 1))}.` },
  { nome: 'Ausência', texto: (ate) => `Estamos ausentes até ${diaEMes(ate)}. Voltamos a dar consultas a partir de ${diaEMes(somarDias(ate, 1))}.` },
];
const MODELOS = [
  { nome: 'Férias', texto: (ate) => `Estou de férias até ${diaEMes(ate)}. Respondo às mensagens a partir de ${diaEMes(somarDias(ate, 1))}.` },
  { nome: 'Ausência', texto: (ate) => `Estou ausente até ${diaEMes(ate)}. Volto a dar consultas a partir de ${diaEMes(somarDias(ate, 1))}.` },
];

// Um aviso no topo do site, com datas: aparece e desaparece sozinho. Na app, é uma linha que abre ao tocar (usa-se
// poucas vezes por ano); com um aviso guardado, começa aberta, para se ver o que o site mostra.
export default function AvisoNoSite({ inicial, publicado, clinica = false }) {
  const hoje = agoraEmLisboa().dia;
  const [aviso, setAviso] = useState(inicial);
  const [aberto, setAberto] = useState(Boolean(inicial));
  const [rascunho, setRascunho] = useState(inicial ?? { texto: '', de: hoje, ate: '' });
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function guardar(mudanca, textoOk) {
    setOcupado(true);
    setMensagem(null);
    const resultado = await pedirMeu({ aviso: mudanca });
    setOcupado(false);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      return;
    }
    setAviso(resultado.aviso);
    if (!resultado.aviso) setRascunho({ texto: '', de: hoje, ate: '' });
    setMensagem({ tipo: 'ok', texto: textoOk });
  }

  function usarModelo(modelo) {
    if (!rascunho.ate) {
      setMensagem({ tipo: 'erro', texto: 'Escolhe primeiro o último dia.' });
      return;
    }
    setMensagem(null);
    setRascunho({ ...rascunho, texto: modelo.texto(rascunho.ate) });
  }

  const enviar = (evento) => {
    evento.preventDefault();
    guardar(rascunho, publicado ? 'Guardado. O aviso aparece no site nos dias que escolheste.' : `Guardado. Vai aparecer quando ${clinica ? 'o site' : 'o teu site'} for publicado.`);
  };

  return (
    <details className="grupo grupo--dobravel" open={aberto} onToggle={(evento) => setAberto(evento.currentTarget.open)}>
      <summary>
        <span className="dobravel__titulo">
          <h2 id="t-aviso">Aviso no site</h2>
          <span>Para as férias ou uma ausência</span>
        </span>
      </summary>
      <p className="campo__ajuda">Aparece no topo do site nos dias que escolheres, e desaparece sozinho.</p>

      {aviso && (
        <div className="aviso-atual">
          <p>{aviso.texto}</p>
          <p>
            {avisoVisivel(aviso) ? 'No site agora' : aviso.de > hoje ? `Aparece a ${diaEMes(aviso.de)}` : 'Já acabou'}, até {diaEMes(aviso.ate)}.
          </p>
        </div>
      )}

      <form className="grupo__campos" onSubmit={enviar} noValidate>
        <div className="formulario-linha">
          <div className="campo">
            <label htmlFor="aviso-de">Primeiro dia</label>
            <input id="aviso-de" type="date" min={hoje} value={rascunho.de} onChange={(evento) => setRascunho({ ...rascunho, de: evento.target.value })} />
          </div>
          <div className="campo">
            <label htmlFor="aviso-ate">Último dia</label>
            <input
              id="aviso-ate"
              type="date"
              min={rascunho.de || hoje}
              value={rascunho.ate}
              onChange={(evento) => setRascunho({ ...rascunho, ate: evento.target.value })}
            />
          </div>
        </div>
        <div className="campo">
          <label htmlFor="aviso-texto">Texto do aviso</label>
          <p className="campo__ajuda" id="aviso-texto-ajuda">
            Até {MAXIMO_AVISO} caracteres. Podes começar por um destes:
          </p>
          <div className="fichas">
            {(clinica ? MODELOS_CLINICA : MODELOS).map((modelo) => (
              <button key={modelo.nome} type="button" className="ficha ficha--pequena" onClick={() => usarModelo(modelo)}>
                {modelo.nome}
              </button>
            ))}
          </div>
          <textarea
            id="aviso-texto"
            rows={3}
            maxLength={MAXIMO_AVISO}
            aria-describedby="aviso-texto-ajuda"
            value={rascunho.texto}
            onChange={(evento) => setRascunho({ ...rascunho, texto: evento.target.value })}
          />
        </div>
        <div className="acoes">
          <button className="botao botao--tinta" type="submit" disabled={ocupado}>
            {aviso ? 'Guardar o aviso' : 'Pôr o aviso no site'}
          </button>
          {aviso && (
            <button className="botao botao--contorno" type="button" disabled={ocupado} onClick={() => guardar(null, 'Aviso tirado do site.')}>
              Tirar o aviso
            </button>
          )}
        </div>
      </form>

      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </details>
  );
}
