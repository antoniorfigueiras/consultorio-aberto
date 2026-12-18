'use client';

import { useEffect, useRef, useState } from 'react';
import AmostraProposta from '../pedido/AmostraProposta';
import MiniaturaDoSite from '../pedido/MiniaturaDoSite';
import { APRESENTACAO, familiasPara, feitaPara, outraCor, outroPadrao, propostasPara } from '@/lib/sites/identidade/propostas';
import { conflitos, desviar } from '@/lib/sites/identidade/unicidade';
import { emCidade } from '@/lib/textos/cidades';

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
const FOTOGRAFIAS = [
  { valor: 'natural', nome: 'Ao natural' },
  { valor: 'duas-cores', nome: 'Em duas cores' },
];
const FOTOGRAFIAS_DA_EQUIPA = [
  { valor: 'natural', nome: 'Ao natural' },
  { valor: 'mesmo-tom', nome: 'A preto e branco' },
];
// A largura a que o site se desenha na pré-visualização (a de um telemóvel), encolhido para caber
const LARGURA_DA_PREVIA = 390;

// Duas identidades iguais (campo a campo: as guardadas trazem também a versão)
const CAMPOS = ['familia', 'semente', 'matiz', 'croma', 'estrategia', 'intensidade'];
const fotografiasDe = (identidade) => identidade?.variantes?.fotografias ?? 'natural';
const equipaDe = (identidade) => identidade?.variantes?.equipa ?? 'natural';
const mesma = (a, b) => Boolean(a && b) && CAMPOS.every((campo) => a[campo] === b[campo]) && a.variantes?.inicio === b.variantes?.inicio && fotografiasDe(a) === fotografiasDe(b) && equipaDe(a) === equipaDe(b);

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
 * O aspeto de um site do novo desenho (lib/sites/aspetoDoSite.js), no painel e na app: a família, as cores, o padrão e a
 * abertura, com a pré-visualização ao lado; "Guardar" publica-o, e as 3 versões anteriores ficam para voltar atrás.
 * inicial: a identidade que o site tem (sem ela, começa pela primeira proposta).
 * api: '/api/meu/aspeto' ou '/api/clientes/<id>/aspeto'. imagens: { retrato, sala }, as que o site tem (numa clínica,
 * retrato: se alguém da equipa tem fotografia).
 * formulario: o id do formulário dos outros campos (o editor do painel ou o da app). Um aspeto escolhido e por guardar
 * vai nele, num campo escondido, e guarda-se com o "Guardar" de lá; esse formulário avisa depois com o evento
 * EVENTO_ASPETO_GUARDADO, { identidade, anteriores }.
 * cidade e ocupadas: as identidades dos outros sites (lib/sites/aspetoDoSite.js, ocupadasParaOBrowser), para avisar quando
 * o aspeto escolhido se confunde com um deles e oferecer "Variar a cor" (sites/identidade/unicidade.js).
 * profissoes: as do site (identidade/propostas.js, profissoesDe): as famílias exclusivas de uma profissão (na
 * psicologia, a Lado, a Tarde, a Índice e a Sala) só aparecem a quem é dela, em primeiro, com «Feita para a psicologia».
 * Numa clínica, só as famílias que lhe servem (e a que o site já tem).
 */
export const EVENTO_ASPETO_GUARDADO = 'aspeto-guardado';
// A abertura escolhida (guardada ou não), para o aviso da fotografia (AvisoDaAbertura); e o pedido de outra abertura
const EVENTO_ABERTURA_ESCOLHIDA = 'abertura-escolhida';
const EVENTO_USAR_ABERTURA = 'usar-abertura';

export default function AspetoDoSite({ inicial = null, anteriores: anterioresIniciais = [], nome, semente, api, formulario, imagens = {}, app = false, clinica = false, publicado = false, cidade = '', ocupadas = [], profissoes = [], aoGuardar }) {
  const [guardada, setGuardada] = useState(inicial);
  // Sem aspeto guardado, a abertura que as fotografias permitem: o retrato primeiro; numa clínica, a sala e depois a equipa
  const inicioPorOmissao = clinica ? (imagens.sala ? 'sala' : imagens.retrato ? 'retrato' : 'tipografico') : imagens.retrato ? 'retrato' : imagens.sala ? 'sala' : 'tipografico';
  const [escolha, setEscolha] = useState(() => inicial ?? { ...propostasPara({ semente: semente || 'site', gosto: {} })[0], variantes: { inicio: inicioPorOmissao } });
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

  // As miniaturas: o primeiro ecrã do site em cada família (com as cores escolhidas) e em cada versão anterior, para a
  // diferença se ver antes de escolher (componentes/pedido/MiniaturaDoSite.js). Pedem-se pouco depois da última mudança
  // das cores ou da abertura; mudar só de família não as pede outra vez. Ficam só as dos cartões à vista.
  const [miniaturas, setMiniaturas] = useState({});
  const familias = familiasPara(profissoes, { clinica, atual: guardada?.familia });
  const semFamilia = JSON.stringify({ ...escolha, familia: null });
  const daMiniatura = (identidade) => JSON.stringify(identidade);
  useEffect(() => {
    const controlo = new AbortController();
    const espera = setTimeout(() => {
      const identidades = [...familias.map((familia) => ({ ...escolha, familia })), ...anteriores];
      const chaves = identidades.map(daMiniatura);
      identidades.forEach(async (identidade, i) => {
        try {
          const resposta = await fetch(api, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identidade }), signal: controlo.signal });
          if (!resposta.ok) return;
          const novo = await resposta.text();
          setMiniaturas((antes) => Object.fromEntries(chaves.map((chave) => [chave, chave === chaves[i] ? novo : antes[chave]]).filter(([, site]) => site)));
        } catch {}
      });
    }, 400);
    return () => {
      clearTimeout(espera);
      controlo.abort();
    };
    // familias muda com as profissões (uma lista nova a cada desenho, com as mesmas famílias): conta o que tem
  }, [semFamilia, anteriores, api, familias.join()]);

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

  // A abertura escolhida, para o aviso da fotografia; e o botão dele, "Usar na abertura", que a muda aqui (por guardar)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_ABERTURA_ESCOLHIDA, { detail: { inicio: escolha.variantes?.inicio } }));
  }, [escolha]);
  useEffect(() => {
    const aoPedir = (evento) => {
      setEscolha((atual) => ({ ...atual, variantes: { ...atual.variantes, inicio: evento.detail.inicio } }));
      setMensagem(null);
      document.getElementById('t-aspeto')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.addEventListener(EVENTO_USAR_ABERTURA, aoPedir);
    return () => window.removeEventListener(EVENTO_USAR_ABERTURA, aoPedir);
  }, []);

  // Guardado pelo formulário dos outros campos (com o aspeto escolhido)
  useEffect(() => {
    const quandoGuardado = (evento) => {
      setGuardada(evento.detail.identidade);
      setEscolha(evento.detail.identidade);
      setAnteriores(evento.detail.anteriores ?? []);
      setMensagem(null);
    };
    window.addEventListener(EVENTO_ASPETO_GUARDADO, quandoGuardado);
    return () => window.removeEventListener(EVENTO_ASPETO_GUARDADO, quandoGuardado);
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
        // Na gaveta da app (componentes/app/SiteMeu.js): a gaveta fecha
        aoGuardar?.(resultado);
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
  // Os sites com que este aspeto se confunde (o mesmo desenho, com uma cor muito parecida, na mesma cidade)
  const parecidos = conflitos(escolha, cidade, ocupadas);
  // Numa clínica, "O retrato" é "A equipa": as caras dos profissionais com fotografia (lib/sites/familias/comuns.js)
  const aberturas = ABERTURAS.map((opcao) => ({
    ...opcao,
    nome: clinica && opcao.valor === 'retrato' ? 'A equipa' : opcao.nome,
    desligada: (opcao.valor === 'retrato' && !imagens.retrato) || (opcao.valor === 'sala' && !imagens.sala),
  }));
  const ajudaDaAbertura = clinica
    ? !imagens.retrato && !imagens.sala
      ? 'Com fotografias da equipa ou da clínica, a abertura pode ter as vossas caras ou a sala.'
      : !imagens.retrato
        ? 'Com a fotografia de cada profissional (na equipa), a abertura pode ter as vossas caras.'
        : 'Com fotografias da clínica, a abertura pode ter a sala.'
    : !imagens.retrato && !imagens.sala
      ? 'Com fotografias, a abertura pode ter o retrato ou a sala.'
      : !imagens.retrato
        ? 'Com um retrato, a abertura pode tê-lo.'
        : 'Com fotografias do espaço, a abertura pode ter a sala.';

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
          {/* Cada família com a miniatura do site nela (fora do botão, que não pode levar um quadro, mas cobre o cartão todo) */}
          <ul className="aspeto__familias">
            {familias.map((familia) => (
              <li key={familia} className="aspeto__cartao">
                <MiniaturaDoSite html={miniaturas[daMiniatura({ ...escolha, familia })]}>
                  <AmostraProposta proposta={{ ...escolha, familia }} nome={nome} />
                </MiniaturaDoSite>
                <button type="button" className="aspeto__familia" aria-pressed={escolha.familia === familia} onClick={() => mudar({ familia })}>
                  <span className="proposta__titulo">
                    <strong>{APRESENTACAO[familia].titulo}</strong>
                    <span>{APRESENTACAO[familia].palavras.join(' · ')}</span>
                  </span>
                  {feitaPara(familia) && <span className="proposta__origem proposta__origem--profissao">{feitaPara(familia)}</span>}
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
          {parecidos.length > 0 && (
            <div className="aviso aviso--nota aviso-abertura" role="status">
              <p>
                {app
                  ? `Outro site ${cidade ? emCidade(cidade) : 'do Consultório Aberto'} já tem o desenho ${APRESENTACAO[escolha.familia].titulo} com uma cor muito parecida. Varia a cor, para o ${clinica ? 'vosso' : 'teu'} ser só ${clinica ? 'vosso' : 'teu'}.`
                  : `Parecido com ${parecidos.map((outro) => outro.nome).filter(Boolean).join(', ') || 'outro site'}${cidade ? `, ${emCidade(cidade)}` : ''}: o mesmo desenho, com uma cor muito parecida.`}
              </p>
              <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => mudar(desviar(escolha, cidade, ocupadas))}>
                Variar a cor
              </button>
            </div>
          )}

          <h3 className="grupo__subtitulo">A abertura</h3>
          <Escolhas rotulo="A abertura" opcoes={aberturas} valor={escolha.variantes?.inicio} aoEscolher={(inicio) => mudar({ variantes: { ...escolha.variantes, inicio } })} />
          {(!imagens.retrato || !imagens.sala) && (
            <p className="campo__ajuda">{ajudaDaAbertura}</p>
          )}

          <h3 className="grupo__subtitulo">As fotografias do espaço</h3>
          <Escolhas
            rotulo="As fotografias do espaço"
            opcoes={FOTOGRAFIAS.map((opcao) => ({ ...opcao, desligada: !imagens.sala && opcao.valor !== 'natural' }))}
            valor={fotografiasDe(escolha)}
            aoEscolher={(fotografias) => mudar({ variantes: { ...escolha.variantes, fotografias } })}
          />
          <p className="campo__ajuda">
            {imagens.sala
              ? `Em duas cores, as fotografias ${clinica ? 'da clínica' : 'do consultório'} ficam nas cores do site, como um postal. A fotografia da abertura e ${clinica ? 'as da equipa' : 'o retrato'} não mudam.`
              : `Com fotografias ${clinica ? 'da clínica' : 'do consultório'}, podes pô-las nas cores do site.`}
          </p>

          {clinica && (
            <>
              <h3 className="grupo__subtitulo">As fotografias da equipa</h3>
              <Escolhas
                rotulo="As fotografias da equipa"
                opcoes={FOTOGRAFIAS_DA_EQUIPA.map((opcao) => ({ ...opcao, desligada: !imagens.retrato && opcao.valor !== 'natural' }))}
                valor={equipaDe(escolha)}
                aoEscolher={(equipa) => mudar({ variantes: { ...escolha.variantes, equipa } })}
              />
              <p className="campo__ajuda">
                {imagens.retrato
                  ? 'Se as fotografias têm fundos ou luzes muito diferentes, a preto e branco ficam todas iguais.'
                  : 'Com a fotografia de cada profissional (na equipa), podes pô-las todas no mesmo tom.'}
              </p>
            </>
          )}

          {anteriores.length > 0 && (
            <>
              <h3 className="grupo__subtitulo">As versões anteriores</h3>
              <ul className="aspeto__anteriores">
                {anteriores.map((anterior, i) => (
                  <li key={i} className="aspeto__cartao">
                    <MiniaturaDoSite html={miniaturas[daMiniatura(anterior)]}>
                      <AmostraProposta proposta={anterior} nome={nome} />
                    </MiniaturaDoSite>
                    <button type="button" className="aspeto__familia" aria-pressed={mesma(anterior, escolha)} onClick={() => mudar(anterior)}>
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

/**
 * O aviso junto ao retrato (no painel e na app, só num consultório: numa clínica não há retrato): com a abertura que
 * não o usa (a sala ou o monograma), a fotografia não aparece no topo do site. "Usar na abertura" escolhe "O retrato"
 * em "O aspeto do site", por guardar como as outras escolhas. inicial: a abertura guardada.
 */
export function AvisoDaAbertura({ inicial = 'retrato' }) {
  const [inicio, setInicio] = useState(inicial);
  useEffect(() => {
    const aoEscolher = (evento) => setInicio(evento.detail.inicio);
    window.addEventListener(EVENTO_ABERTURA_ESCOLHIDA, aoEscolher);
    return () => window.removeEventListener(EVENTO_ABERTURA_ESCOLHIDA, aoEscolher);
  }, []);
  if (inicio === 'retrato') return null;
  const nome = ABERTURAS.find((opcao) => opcao.valor === inicio)?.nome ?? 'O monograma';
  return (
    <div className="aviso aviso--nota aviso-abertura">
      <p>
        Esta fotografia não aparece no topo do site: a abertura é «{nome}». Também a podes usar lá.
      </p>
      <button className="botao botao--contorno botao--pequeno" type="button" onClick={() => window.dispatchEvent(new CustomEvent(EVENTO_USAR_ABERTURA, { detail: { inicio: 'retrato' } }))}>
        Usar na abertura
      </button>
    </div>
  );
}
