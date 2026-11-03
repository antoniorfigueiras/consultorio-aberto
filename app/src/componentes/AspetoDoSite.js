'use client';

import { useEffect, useRef, useState } from 'react';
import AmostraProposta from './AmostraProposta';
import { APRESENTACAO, FAMILIAS_DAS_PROPOSTAS, outraCor, outroPadrao, propostasPara } from '@/lib/sites/identidade/propostas';

const ESTRATEGIAS = [
  { valor: 'analoga', nome: 'Tons vizinhos' },
  { valor: 'complementar', nome: 'Com contraste' },
  { valor: 'neutra', nome: 'Quase neutro' },
];
const INTENSIDADES = [
  { valor: 'suave', nome: 'Suaves' },
  { valor: 'viva', nome: 'Vivas' },
];
const ABERTURAS = [
  { valor: 'retrato', nome: 'O retrato' },
  { valor: 'sala', nome: 'A sala' },
  { valor: 'tipografico', nome: 'O monograma' },
];
// A largura a que o site se desenha na pré-visualização (a de um telemóvel), encolhido para caber
const LARGURA_DA_PREVIA = 390;

// Duas identidades iguais (campo a campo: as guardadas trazem também a versão)
const CAMPOS = ['familia', 'semente', 'matiz', 'croma', 'estrategia', 'intensidade'];
const mesma = (a, b) => Boolean(a && b) && CAMPOS.every((campo) => a[campo] === b[campo]) && a.variantes?.inicio === b.variantes?.inicio;

function Escolhas({ rotulo, opcoes, valor, aoEscolher }) {
  return (
    <div className="fichas" role="group" aria-label={rotulo}>
      {opcoes.map((opcao) => (
        <button key={opcao.valor} type="button" className="ficha" aria-pressed={opcao.valor === valor} disabled={opcao.desligada} onClick={() => aoEscolher(opcao.valor)}>
          {opcao.nome}
        </button>
      ))}
    </div>
  );
}

/**
 * O aspeto de um site do novo desenho (lib/aspetoDoSite.js), no painel e na app: a família, as cores, o padrão e a
 * abertura, com a pré-visualização ao lado; "Guardar" publica-o, e as 3 versões anteriores ficam para voltar atrás.
 * inicial: a identidade que o site tem (sem ela, começa pela primeira proposta).
 * api: '/api/meu/aspeto' ou '/api/clientes/<id>/aspeto'. imagens: { retrato, sala }, as que o site tem.
 * formulario: o id do formulário dos outros campos (o editor do painel ou o da app). Um aspeto escolhido e por guardar
 * vai nele, num campo escondido, e guarda-se com o "Guardar" de lá; esse formulário avisa depois com o evento
 * EVENTO_ASPETO_GUARDADO, { identidade, anteriores }.
 */
export const EVENTO_ASPETO_GUARDADO = 'aspeto-guardado';

export default function AspetoDoSite({ inicial = null, anteriores: anterioresIniciais = [], nome, semente, api, formulario, imagens = {}, app = false, clinica = false, publicado = false }) {
  const [guardada, setGuardada] = useState(inicial);
  const [escolha, setEscolha] = useState(() => inicial ?? { ...propostasPara({ semente: semente || 'site', gosto: {} })[0], variantes: { inicio: imagens.retrato ? 'retrato' : imagens.sala ? 'sala' : 'tipografico' } });
  const [anteriores, setAnteriores] = useState(anterioresIniciais);
  const [padroes, setPadroes] = useState(0);
  const [html, setHtml] = useState('');
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const caixa = useRef(null);

  // A pré-visualização, pedida pouco depois da última mudança
  useEffect(() => {
    const controlo = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const resposta = await fetch(api, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identidade: escolha }), signal: controlo.signal });
        if (resposta.ok) setHtml(await resposta.text());
      } catch {}
    }, 300);
    return () => {
      clearTimeout(espera);
      controlo.abort();
    };
  }, [escolha, api]);

  // O site desenha-se à largura de um telemóvel e encolhe para caber na caixa
  useEffect(() => {
    const elemento = caixa.current;
    if (!elemento || typeof ResizeObserver === 'undefined') return undefined;
    // Menos as bordas do "telemóvel" (2 × 6 px)
    const medir = () => elemento.style.setProperty('--escala', String(Math.min(1, (elemento.clientWidth - 12) / LARGURA_DA_PREVIA) || 1));
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  // Guardado pelo formulário dos outros campos (com o aspeto escolhido)
  useEffect(() => {
    const aoGuardar = (evento) => {
      setGuardada(evento.detail.identidade);
      setEscolha(evento.detail.identidade);
      setAnteriores(evento.detail.anteriores ?? []);
      setMensagem(null);
    };
    window.addEventListener(EVENTO_ASPETO_GUARDADO, aoGuardar);
    return () => window.removeEventListener(EVENTO_ASPETO_GUARDADO, aoGuardar);
  }, []);

  const mudar = (campos) => {
    setEscolha((atual) => ({ ...atual, ...campos }));
    setMensagem(null);
  };

  async function guardar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(api, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identidade: escolha }) });
      if (resposta.status === 401) {
        window.location.href = app ? '/meu/' : '/painel/entrar';
        return;
      }
      const resultado = await resposta.json();
      if (resultado.ok) {
        setGuardada(resultado.identidade);
        setEscolha(resultado.identidade);
        setAnteriores(resultado.anteriores ?? []);
        setMensagem({ tipo: 'ok', texto: publicado ? 'Guardado. O site já tem o aspeto novo.' : 'Guardado.' });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  const apresentacao = APRESENTACAO[escolha.familia];
  const mudou = !mesma(escolha, guardada);
  const aberturas = ABERTURAS.map((opcao) => ({ ...opcao, desligada: (opcao.valor === 'retrato' && !imagens.retrato) || (opcao.valor === 'sala' && !imagens.sala) }));

  return (
    <section className="grupo aspeto" aria-labelledby="t-aspeto">
      <h2 id="t-aspeto">{app ? `O aspeto do ${clinica ? 'vosso' : 'teu'} site` : 'O aspeto do site'}</h2>
      <p className="campo__ajuda">
        {guardada
          ? 'Experimenta à vontade: o site só muda quando guardares. As últimas versões ficam guardadas, para voltares atrás.'
          : 'Escolhe o aspeto e guarda: o site passa logo para ele.'}
      </p>

      <div className="aspeto__grelha">
        <div className="aspeto__escolhas">
          <h3 className="grupo__subtitulo">A família</h3>
          <ul className="aspeto__familias">
            {FAMILIAS_DAS_PROPOSTAS.map((familia) => (
              <li key={familia}>
                <button type="button" className="aspeto__familia" aria-pressed={escolha.familia === familia} onClick={() => mudar({ familia })}>
                  <AmostraProposta proposta={{ ...escolha, familia }} nome={nome} />
                  <span className="proposta__titulo">
                    <strong>{APRESENTACAO[familia].titulo}</strong>
                    <span>{APRESENTACAO[familia].palavras.join(' · ')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <h3 className="grupo__subtitulo">As cores</h3>
          <Escolhas rotulo="As cores" opcoes={ESTRATEGIAS} valor={escolha.estrategia} aoEscolher={(estrategia) => mudar({ estrategia })} />
          <Escolhas rotulo="Suaves ou vivas" opcoes={INTENSIDADES} valor={escolha.intensidade} aoEscolher={(intensidade) => mudar({ intensidade })} />
          <div className="acoes">
            <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => mudar({ matiz: outraCor(escolha).matiz })}>
              Outra cor
            </button>
            {apresentacao.padrao && (
              <button
                type="button"
                className="botao botao--contorno botao--pequeno"
                onClick={() => {
                  setPadroes(padroes + 1);
                  mudar({ semente: outroPadrao(escolha, padroes + 1).semente });
                }}
              >
                Outro padrão
              </button>
            )}
          </div>

          <h3 className="grupo__subtitulo">A abertura</h3>
          <Escolhas rotulo="A abertura" opcoes={aberturas} valor={escolha.variantes?.inicio} aoEscolher={(inicio) => mudar({ variantes: { inicio } })} />
          {(!imagens.retrato || !imagens.sala) && (
            <p className="campo__ajuda">{!imagens.retrato && !imagens.sala ? 'Com fotografias, a abertura pode ter o retrato ou a sala.' : !imagens.retrato ? 'Com um retrato, a abertura pode tê-lo.' : 'Com fotografias do espaço, a abertura pode ter a sala.'}</p>
          )}

          {anteriores.length > 0 && (
            <>
              <h3 className="grupo__subtitulo">As versões anteriores</h3>
              <ul className="aspeto__anteriores">
                {anteriores.map((anterior, i) => (
                  <li key={i}>
                    <button type="button" className="aspeto__familia" aria-pressed={mesma(anterior, escolha)} onClick={() => mudar(anterior)}>
                      <AmostraProposta proposta={anterior} nome={nome} />
                      <span className="proposta__titulo">
                        <strong>{APRESENTACAO[anterior.familia]?.titulo}</strong>
                        <span>{i === 0 ? 'A anterior' : `Há ${i + 1} versões`}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="aspeto__previa" ref={caixa}>
          <div className="aspeto__ecra">
            <iframe title="Pré-visualização do aspeto" srcDoc={html} sandbox="allow-same-origin" />
          </div>
        </div>
      </div>

      {mudou && formulario && <input type="hidden" name="identidade" form={formulario} value={JSON.stringify(escolha)} />}
      <div className="acoes">
        <button type="button" className="botao botao--tinta" disabled={ocupado || !mudou} onClick={guardar}>
          {ocupado ? 'A guardar…' : 'Guardar este aspeto'}
        </button>
        {guardada && mudou && (
          <button type="button" className="botao botao--texto" disabled={ocupado} onClick={() => mudar(guardada)}>
            Voltar ao que está no site
          </button>
        )}
      </div>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
