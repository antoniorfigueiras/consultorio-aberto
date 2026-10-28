'use client';

import { useEffect, useState } from 'react';
import AvisoNoSite from './AvisoNoSite';
import ConviteMeu from './ConviteMeu';
import EstatisticasSite from './EstatisticasSite';
import GoogleMapsMeu from './GoogleMapsMeu';
import HorariosLivres from './HorariosLivres';
import ImagemParaPartilhar from './ImagemParaPartilhar';
import NotificacoesNoTelemovel from './NotificacoesNoTelemovel';
import PaginaPrincipalMeu from './PaginaPrincipalMeu';
import { pedirMeu } from './pedirMeu';

const OPCOES_VAGAS = [
  { valor: 'sim', nome: 'Aceito novos pacientes', ajuda: 'O teu site mostra que tens vagas.' },
  { valor: 'poucas', nome: 'Poucas vagas', ajuda: 'O teu site mostra que tens poucas vagas.' },
  { valor: 'nao', nome: 'Sem vagas', ajuda: 'O teu site passa a oferecer a lista de espera e, se estiveres na rede, colegas com vagas.' },
];

const dataPorExtenso = (iso) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/**
 * A app do profissional no telemóvel (PWA): as estatísticas do site, as vagas, os horários livres, o aviso, os textos…
 * pecas: o que se pode imprimir ou guardar em PDF (lib/imprimir.js). estatisticas: lib/estatisticas.js (null sem site publicado).
 * google: o perfil no Google Maps (null enquanto não é a vez do cliente). fraseNaPaginaPrincipal: só para os fundadores que autorizaram.
 * convite: o link de convite e o que ele já deu (null antes de o site ser publicado).
 */
export default function MeuConsultorio({
  inicial,
  vagasPorConfirmar,
  publicado,
  linkSite,
  linkAjuda,
  partilha,
  pecas,
  estatisticas,
  horariosLivres,
  opcoesOnde,
  aviso,
  totalTextos,
  chavePublica,
  google,
  fraseNaPaginaPrincipal,
  convite,
}) {
  const [estado, setEstado] = useState(inicial);
  const [porConfirmar, setPorConfirmar] = useState(vagasPorConfirmar);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [instalar, setInstalar] = useState(null);
  const [instalada, setInstalada] = useState(true);
  const primeiroNome = estado.nome.split(/\s+/)[0];

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/meu/sw.js', { scope: '/meu/' }).catch(() => {});
    setInstalada(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true);
    const quandoPuder = (evento) => {
      evento.preventDefault();
      setInstalar(evento);
    };
    window.addEventListener('beforeinstallprompt', quandoPuder);
    return () => window.removeEventListener('beforeinstallprompt', quandoPuder);
  }, []);

  async function guardar(mudanca) {
    setOcupado(true);
    setMensagem(null);
    const resultado = await pedirMeu(mudanca);
    if (resultado.ok) {
      setEstado((atual) => ({
        ...atual,
        vagas: resultado.vagas,
        rede: resultado.rede,
        diretorio: resultado.diretorio,
        vagasAtualizadoEm: resultado.vagasAtualizadoEm,
      }));
      if (mudanca.vagas) setPorConfirmar(false);
      setMensagem({ tipo: 'ok', texto: publicado ? 'Guardado. O teu site já mostra isto.' : 'Guardado. Vai aparecer quando o teu site for publicado.' });
    } else {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
    }
    setOcupado(false);
  }

  async function instalarApp() {
    instalar.prompt();
    await instalar.userChoice.catch(() => {});
    setInstalar(null);
  }

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Olá, {primeiroNome}</h1>
        <p className="intro">Muda aqui as tuas vagas e o teu site. Atualiza-se sozinho.</p>
        <div className="acoes meu__acoes">
          <a className="botao botao--tinta" href="/meu/site">
            Editar o meu site
          </a>
          {linkSite && (
            <a className="botao botao--contorno" href={linkSite} target="_blank" rel="noopener">
              Ver o meu site
            </a>
          )}
        </div>

        {estatisticas && <EstatisticasSite resumo={estatisticas} />}

        {/* Na vez do cliente, os passos ficam no topo; depois, o estado do perfil fica mais abaixo */}
        {google?.inicial.estado === 'cliente' && <GoogleMapsMeu {...google} />}

        <section className="grupo" aria-labelledby="t-vagas">
          <h2 id="t-vagas">As tuas vagas</h2>
          {porConfirmar && (
            <div className="nota-app vagas-confirmar">
              <p>Há algum tempo que não mudas as vagas. Continuam certas? Os pacientes e o diretório confiam nelas.</p>
              <button type="button" className="botao botao--contorno botao--pequeno" disabled={ocupado} onClick={() => guardar({ vagas: estado.vagas })}>
                Sim, continuam certas
              </button>
            </div>
          )}
          <div className="opcoes-vagas" role="group" aria-labelledby="t-vagas">
            {OPCOES_VAGAS.map((opcao) => (
              <button
                key={opcao.valor}
                type="button"
                className={`opcao-vagas opcao-vagas--${opcao.valor}`}
                aria-pressed={estado.vagas === opcao.valor}
                disabled={ocupado}
                onClick={() => estado.vagas !== opcao.valor && guardar({ vagas: opcao.valor })}
              >
                <span className="opcao-vagas__ponto" aria-hidden="true" />
                <span className="opcao-vagas__texto">
                  <strong>{opcao.nome}</strong>
                  <span>{opcao.ajuda}</span>
                </span>
              </button>
            ))}
          </div>
          {estado.vagasAtualizadoEm && <p className="campo__ajuda">Mudado a {dataPorExtenso(estado.vagasAtualizadoEm)}.</p>}
          {mensagem && (
            <p className={`aviso aviso--${mensagem.tipo}`} role="status">
              {mensagem.texto}
            </p>
          )}
        </section>

        <HorariosLivres inicial={horariosLivres} opcoesOnde={opcoesOnde} semVagas={estado.vagas === 'nao'} publicado={publicado} />

        <AvisoNoSite inicial={aviso} publicado={publicado} />

        <section className="grupo" aria-labelledby="t-textos">
          <h2 id="t-textos">Textos</h2>
          <p className="campo__ajuda">
            {totalTextos === 0
              ? 'Escreve textos curtos para os pacientes, sobre o que acompanhas. Cada um ganha uma página no teu site e ajuda-te a aparecer no Google.'
              : `Tens ${totalTextos === 1 ? '1 texto' : `${totalTextos} textos`} no site. Cada um ajuda-te a aparecer no Google.`}
          </p>
          <div className="acoes">
            <a className="botao botao--contorno botao--pequeno" href="/meu/textos">
              {totalTextos === 0 ? 'Escrever o primeiro texto' : 'Os meus textos'}
            </a>
          </div>
        </section>

        <section className="grupo" aria-labelledby="t-rede">
          <h2 id="t-rede">Rede de colegas</h2>
          <p className="campo__ajuda">
            Quando estiveres sem vagas, o teu site sugere colegas com vagas. Quando tiveres vagas, podes aparecer nos sites de colegas cheios. Ninguém paga nem
            recebe por isso.
          </p>
          <label className="interruptor">
            <input
              type="checkbox"
              role="switch"
              checked={estado.rede === 'sim'}
              disabled={ocupado}
              onChange={(evento) => guardar({ rede: evento.target.checked ? 'sim' : 'nao' })}
            />
            <span className="interruptor__trilho" aria-hidden="true" />
            <span>Fazer parte da rede</span>
          </label>
        </section>

        <section className="grupo" aria-labelledby="t-diretorio">
          <h2 id="t-diretorio">Diretório</h2>
          <p className="campo__ajuda">
            No diretório do Consultório Aberto, os pacientes procuram psicólogos por cidade e por área. Aparecem o teu nome, o título, a cidade, as áreas e as
            vagas, com a ligação para o teu site.
          </p>
          <label className="interruptor">
            <input
              type="checkbox"
              role="switch"
              checked={estado.diretorio !== 'nao'}
              disabled={ocupado}
              onChange={(evento) => guardar({ diretorio: evento.target.checked ? 'sim' : 'nao' })}
            />
            <span className="interruptor__trilho" aria-hidden="true" />
            <span>Aparecer no diretório</span>
          </label>
        </section>

        {google && google.inicial.estado !== 'cliente' && <GoogleMapsMeu {...google} />}

        {fraseNaPaginaPrincipal && <PaginaPrincipalMeu frase={fraseNaPaginaPrincipal} />}

        {convite && <ConviteMeu {...convite} />}

        {partilha && <ImagemParaPartilhar dados={partilha} vagas={estado.vagas} />}

        <section className="grupo" aria-labelledby="t-imprimir">
          <h2 id="t-imprimir">Imprimir</h2>
          <p className="campo__ajuda">Já preenchidos com os teus dados. Abre, revê e imprime, ou guarda em PDF.</p>
          <ul className="lista-imprimir">
            {pecas.map(({ peca, titulo }) => (
              <li key={peca}>
                <a href={`/meu/imprimir/${peca}`} target="_blank" rel="noopener">
                  {titulo}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <NotificacoesNoTelemovel chavePublica={chavePublica} app="meu" />

        <div className="acoes">
          <a className="botao botao--contorno" href={linkAjuda}>
            Pedir ajuda
          </a>
          {instalar && (
            <button type="button" className="botao botao--luz" onClick={instalarApp}>
              Instalar no telemóvel
            </button>
          )}
        </div>
        {!instalar && !instalada && (
          <p className="campo__ajuda meu__dica">Para teres isto como app no iPhone: carrega em Partilhar e depois em Adicionar ao ecrã principal.</p>
        )}
      </main>
    </div>
  );
}
