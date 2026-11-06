'use client';

import { useEffect, useRef, useState } from 'react';
import PagarEntrada from './PagarEntrada';

const LARGURA_DO_SITE = 390;
const dataPorExtenso = (iso) => (iso ? new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', timeZone: 'Europe/Lisbon' }).format(new Date(iso)) : '');

/**
 * A página de aprovação, na app (app/meu/aprovar/page.js e lib/pagamentos/aprovacao.js): o site num telemóvel (e em ecrã inteiro),
 * "Aprovar o site" (com a confirmação dos dados e das fotografias, o preço e como pagar) e "Pedir alterações".
 * inicial: { estado, aprovadoEm, ultimaAlteracao }; versao: a do site à vista (a aprovação confere-a no servidor);
 * falta: o que a lei pede e falta no site ("o registo na ERS e o NIF"); precos: { entrada, anuidade } (null no piloto);
 * pagamento: { iban, titular, mbway }, vazios enquanto não houver; online: com o serviço de pagamentos ligado
 * (lib/pagamentos/cobrancas.js), { referencia (a por pagar, se houver), pagoEm (se já pagou), telemovel (para o MB Way) }.
 */
export default function AprovarSite({ inicial, versao, nome, clinica, falta, precos, pagamento, online = null, seccoes, maximo, linkAjuda }) {
  const [estado, setEstado] = useState(inicial.estado);
  const [aprovadoEm, setAprovadoEm] = useState(inicial.aprovadoEm);
  const [ultimaAlteracao, setUltimaAlteracao] = useState(inicial.ultimaAlteracao);
  const [confirmo, setConfirmo] = useState(false);
  const [escolhidas, setEscolhidas] = useState([]);
  const [texto, setTexto] = useState('');
  const [mensagem, setMensagem] = useState(null);
  const [mudou, setMudou] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const ecra = useRef(null);
  const teu = clinica ? 'vosso' : 'teu';

  // O site é desenhado à largura de um telemóvel e encolhido para caber no ecrã do desenho
  useEffect(() => {
    const medir = () => ecra.current?.style.setProperty('--escala', String(Math.min(1, (ecra.current.clientWidth || LARGURA_DO_SITE) / LARGURA_DO_SITE)));
    medir();
    if (!('ResizeObserver' in window)) return undefined;
    const observador = new ResizeObserver(medir);
    observador.observe(ecra.current);
    return () => observador.disconnect();
  }, []);

  async function responder(corpo) {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/aprovacao', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
      const resultado = await resposta.json();
      if (resposta.status === 401) setMensagem({ tipo: 'erro', texto: 'A tua sessão terminou. Abre outra vez o link que te enviámos.' });
      else if (!resultado.ok) {
        setMudou(Boolean(resultado.mudou));
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível enviar.' });
      } else {
        setEstado(resultado.aprovacao.estado);
        setAprovadoEm(resultado.aprovacao.aprovadoEm ?? '');
        setUltimaAlteracao(resultado.aprovacao.alteracoes?.at(-1) ?? null);
        setMensagem({ tipo: 'ok', texto: corpo.acao === 'aprovar' ? 'Obrigado! Aprovaste o site.' : 'Recebemos o teu pedido. Avisamos-te quando as alterações estiverem feitas.' });
        setTexto('');
        setEscolhidas([]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  const nomesDasSeccoes = (lista = []) => lista.map((valor) => seccoes.find((seccao) => seccao.valor === valor)?.nome.replace(/ \(.*\)$/, '').toLowerCase()).filter(Boolean);
  const comoPagar = pagamento.iban || pagamento.mbway;

  const titulo = estado === 'aprovado' ? `Aprovaste o ${teu} site` : nome ? `${nome}, o teu site está pronto` : 'O vosso site está pronto';

  return (
    <div className="aprovar">
      <h1 className="titulo-pagina">{titulo}</h1>
      {estado === 'aprovado' ? (
        <p className="intro">
          A {dataPorExtenso(aprovadoEm)}. {precos ? 'Assim que o pagamento chegar, publicamos o site e avisamos-te.' : 'Publicamos o site em breve e avisamos-te.'}
        </p>
      ) : (
        <p className="intro">Vê-o como os pacientes o vão ver. Se gostares, aprova-o; se quiseres mudar alguma coisa, diz-nos. {precos ? 'Depois de o aprovares, pagas a entrada e publicamos.' : 'Depois de o aprovares, publicamos.'}</p>
      )}
      {mensagem && (
        <div className={`aviso aviso--${mensagem.tipo}`} role={mensagem.tipo === 'erro' ? 'alert' : 'status'}>
          <p>{mensagem.texto}</p>
          {mudou && (
            <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => window.location.reload()}>
              Ver a versão nova
            </button>
          )}
        </div>
      )}
      {estado === 'alteracoes' && ultimaAlteracao && (
        <div className="nota-app">
          <p>
            Pediste alterações a {dataPorExtenso(ultimaAlteracao.em)}
            {ultimaAlteracao.seccoes?.length ? ` (${nomesDasSeccoes(ultimaAlteracao.seccoes).join(', ')})` : ''}. Avisamos-te quando estiverem feitas. Se mudares de ideias,
            ainda podes aprovar esta versão.
          </p>
        </div>
      )}

      <div className="aprovar__site">
        <div className="aspeto__ecra aprovar__ecra" ref={ecra}>
          <iframe title={`O ${teu} site, no telemóvel`} src="/meu/aprovar/site" sandbox="allow-same-origin" />
        </div>
        <a className="botao botao--contorno" href="/meu/aprovar/site" target="_blank" rel="noopener">
          Abrir em ecrã inteiro
        </a>
      </div>

      {estado === 'aprovado' ? (
        precos && (
          <section className="grupo" aria-labelledby="t-pagar">
            {online ? (
              <PagarEntrada precos={precos} pagamento={pagamento} online={online} />
            ) : (
              <>
                <h2 id="t-pagar">Como pagar</h2>
                <Pagamento precos={precos} pagamento={pagamento} comoPagar={comoPagar} />
              </>
            )}
          </section>
        )
      ) : (
        <>
          <section className="grupo" aria-labelledby="t-aprovar">
            <h2 id="t-aprovar">Aprovar o site</h2>
            {falta ? (
              <div className="aviso aviso--nota">
                <p>Antes de aprovares, falta {falta} no site: a lei pede que esteja lá. Envia-nos e tratamos disso.</p>
                <a className="botao botao--contorno botao--pequeno" href={linkAjuda} target="_blank" rel="noopener">
                  Enviar mensagem
                </a>
              </div>
            ) : (
              <>
                {precos ? (
                  online ? (
                    <div className="aprovar__pagamento">
                      <p>
                        <strong>{precos.entrada} € de entrada</strong>, e depois {precos.anuidade} € por ano para manter o site no ar.
                      </p>
                      <p className="campo__ajuda">Depois de aprovares, pagas a entrada aqui mesmo: por referência Multibanco, MB Way{pagamento.iban ? ' ou transferência' : ''}.</p>
                    </div>
                  ) : (
                    <Pagamento precos={precos} pagamento={pagamento} comoPagar={comoPagar} depois />
                  )
                ) : (
                  <p>No piloto, o site é grátis.</p>
                )}
                <label className="escolha aprovar__confirmar">
                  <input type="checkbox" checked={confirmo} onChange={(evento) => setConfirmo(evento.target.checked)} />
                  <span>Confirmo que os dados e os textos estão certos e que posso usar estas fotografias (sem pacientes, documentos nem ecrãs).</span>
                </label>
                <div className="acoes">
                  <button type="button" className="botao botao--tinta" disabled={ocupado || !confirmo} onClick={() => responder({ acao: 'aprovar', versao, confirmo })}>
                    Aprovar o site
                  </button>
                </div>
              </>
            )}
          </section>

          <section className="grupo" aria-labelledby="t-alteracoes">
            <h2 id="t-alteracoes">Pedir alterações</h2>
            <p className="campo__ajuda">
              Muita coisa mudas tu, na hora, em <a href="/meu/site">O meu site</a>: os textos, as fotografias e o aspeto. Para o resto, diz-nos aqui.
            </p>
            <fieldset className="campo campo--escolhas">
              <legend>O que queres mudar?</legend>
              <div className="escolhas">
                {seccoes.map((seccao) => (
                  <label key={seccao.valor} className="escolha">
                    <input
                      type="checkbox"
                      checked={escolhidas.includes(seccao.valor)}
                      onChange={(evento) => setEscolhidas((atuais) => (evento.target.checked ? [...atuais, seccao.valor] : atuais.filter((valor) => valor !== seccao.valor)))}
                    />
                    {seccao.nome}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="campo">
              <label htmlFor="aprovar-texto">Conta-nos o que mudar</label>
              <p className="campo__ajuda" id="aprovar-texto-ajuda">
                Não escrevas nada sobre pacientes. Até {maximo} caracteres.
              </p>
              <textarea id="aprovar-texto" rows={4} maxLength={maximo} value={texto} aria-describedby="aprovar-texto-ajuda" onChange={(evento) => setTexto(evento.target.value)} />
            </div>
            <div className="acoes">
              <button type="button" className="botao botao--contorno" disabled={ocupado || (!escolhidas.length && !texto.trim())} onClick={() => responder({ acao: 'alteracoes', seccoes: escolhidas, texto })}>
                Pedir alterações
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

// O preço e como pagar. depois: antes de aprovar ("Depois de aprovares, …")
function Pagamento({ precos, pagamento, comoPagar, depois = false }) {
  return (
    <div className="aprovar__pagamento">
      <p>
        <strong>{precos.entrada} € de entrada</strong>, e depois {precos.anuidade} € por ano para manter o site no ar.
      </p>
      {comoPagar ? (
        <>
          <p>{depois ? 'Depois de aprovares, pagas a entrada por:' : 'Paga a entrada por:'}</p>
          <ul>
            {pagamento.iban && (
              <li>
                Transferência para o IBAN <strong className="aprovar__iban">{pagamento.iban}</strong>
                {pagamento.titular ? ` (${pagamento.titular})` : ''}
              </li>
            )}
            {pagamento.mbway && (
              <li>
                MB Way para o <strong>{pagamento.mbway}</strong>
              </li>
            )}
          </ul>
          <p className="campo__ajuda">Escreve o nome do site na descrição. Publicamos assim que o pagamento chegar.</p>
        </>
      ) : (
        <p className="campo__ajuda">{depois ? 'Depois de aprovares, enviamos-te por email como pagar a entrada.' : 'Enviamos-te por email como pagar a entrada.'} Publicamos assim que o pagamento chegar.</p>
      )}
    </div>
  );
}
