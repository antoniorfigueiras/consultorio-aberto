'use client';

import { useState } from 'react';
import NotificacoesNoTelemovel from '../comuns/NotificacoesNoTelemovel';
import Gaveta from './Gaveta';
import SegurancaMeu from './SegurancaMeu';
import { SETA } from './SiteMeu';

// Para quem é cada papel (lib/documentos/imprimir.js)
const PARA_QUEM = {
  consentimento: () => 'Para o paciente assinar',
  contrato: () => 'Para o paciente assinar',
  'privacidade-pacientes': () => 'Para dar ao paciente',
  'registo-tratamentos': (clinica) => (clinica ? 'Para a clínica guardar' : 'Para guardares tu'),
};

const ICONE_AJUDA = (
  <svg className="m-linha__icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 20.5l1-4.4A8.5 8.5 0 1 1 20.5 12z" />
  </svg>
);

const ICONE_INSTALAR = (
  <svg className="m-linha__icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="M12 7.5v6.5m-3-3 3 3 3-3" />
  </svg>
);

/**
 * «Mais», na app (pesquisa/app/prototipo.html): os papéis para os pacientes (em folhas A4 pequenas, que abrem prontos a
 * imprimir), as notificações, a segurança e a ajuda. instalar: o pedido do browser para instalar a app (Android), ou
 * null; instalada: já está no ecrã principal. No iPhone, «Instalar» explica os dois toques.
 */
export default function MaisMeu({ clinica, documentos, chavePublica, seguranca, linkAjuda, instalar, instalada, instalarApp }) {
  const [comoInstalar, setComoInstalar] = useState(false);

  return (
    <>
      <header className="m-topo">
        <h1 className="m-topo__titulo" id="t-mais">
          Mais
        </h1>
      </header>

      <section className="m-bloco" aria-labelledby="t-documentos">
        <h2 className="m-bloco__titulo" id="t-documentos">
          Papéis para os pacientes
        </h2>
        <p className="m-bloco__texto">
          {clinica ? 'Já preenchidos com os dados da clínica.' : 'Já preenchidos com os teus dados.'} Abre, revê e imprime, ou guarda em PDF.
        </p>
        <div className="m-folhas">
          {documentos.map(({ peca, titulo }) => (
            <a key={peca} className="m-folha-a4" href={`/meu/imprimir/${peca}`} target="_blank" rel="noopener">
              <span className="m-folha-a4__papel" aria-hidden="true">
                <b>{titulo}</b>
                {Array.from({ length: 8 }, (_, linha) => (
                  <i key={linha} />
                ))}
                <i className="m-folha-a4__assina" />
              </span>
              <strong>{titulo}</strong>
              <small>{PARA_QUEM[peca]?.(clinica)}</small>
            </a>
          ))}
        </div>
      </section>

      <div className="m-bloco m-bloco--componente">
        <NotificacoesNoTelemovel chavePublica={chavePublica} app="meu" />
      </div>

      {seguranca && (
        <div className="m-bloco m-bloco--componente">
          <SegurancaMeu {...seguranca} clinica={clinica} />
        </div>
      )}

      <section className="m-bloco" aria-labelledby="t-ajuda">
        <h2 className="m-bloco__titulo" id="t-ajuda">
          Ajuda
        </h2>
        <div className="m-lista">
          <a className="m-linha" href={linkAjuda}>
            {ICONE_AJUDA}
            <span className="m-linha__texto">
              <strong>Pedir ajuda</strong>
              <small>Respondemos no próprio dia útil.</small>
            </span>
            {SETA}
          </a>
          {!instalada && (
            <button type="button" className="m-linha" onClick={() => (instalar ? instalarApp() : setComoInstalar(true))}>
              {ICONE_INSTALAR}
              <span className="m-linha__texto">
                <strong>Instalar no telemóvel</strong>
                <small>Para abrires a app como as outras.</small>
              </span>
              {SETA}
            </button>
          )}
        </div>
      </section>

      <p className="m-assinatura">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" width="168" height="24" />
      </p>

      <Gaveta
        aberta={comoInstalar}
        aoFechar={() => setComoInstalar(false)}
        titulo="Instalar no telemóvel"
        texto="Fica no ecrã principal, como as outras apps, e abre sem o browser à volta."
        acoes={
          <button type="button" className="botao botao--tinta" onClick={() => setComoInstalar(false)}>
            Já está
          </button>
        }
      >
        <ol className="m-passos-instalar">
          <li>
            <strong>No iPhone, no Safari:</strong> toca em Partilhar (o quadrado com a seta para cima) e depois em «Adicionar ao ecrã principal».
          </li>
          <li>
            <strong>No Android, no Chrome:</strong> toca nos três pontos, em cima, e depois em «Instalar app» ou «Adicionar ao ecrã principal».
          </li>
        </ol>
      </Gaveta>
    </>
  );
}
