'use client';

import { useEffect, useState } from 'react';
import AvisoNoSite from './AvisoNoSite';
import ColegasIndicados from './ColegasIndicados';
import ConviteMeu from './ConviteMeu';
import DominioMeu from './DominioMeu';
import EstatisticasSite from './EstatisticasSite';
import GoogleMapsMeu from './GoogleMapsMeu';
import AgendaMeu from './AgendaMeu';
import ImagemParaPartilhar from './ImagemParaPartilhar';
import NotificacoesNoTelemovel from '../comuns/NotificacoesNoTelemovel';
import AppPronta from './AppPronta';
import ConviteFaceId from './ConviteFaceId';
import SegurancaMeu from './SegurancaMeu';
import PaginaPrincipalMeu from './PaginaPrincipalMeu';
import { pedirMeu } from './pedirMeu';

// Os textos de quem trabalha sozinho e os de uma clínica. Numa clínica, quem usa a app gere-a: fala-se com essa pessoa (tu), mas
// o nome, o site e as vagas são da clínica, e o que a clínica diz aos pacientes vai no plural (como no site).
const TEXTOS = {
  individual: {
    ola: (nome) => nome.split(/\s+/)[0],
    intro: 'Muda aqui as tuas vagas e o teu site. Atualiza-se sozinho.',
    site: 'o teu site',
    editar: 'Editar o meu site',
    ver: 'Ver o meu site',
    tituloVagas: 'As tuas vagas',
    vagas: [
      { valor: 'sim', nome: 'Aceito novos pacientes', ajuda: 'O teu site mostra que tens vagas.' },
      { valor: 'poucas', nome: 'Poucas vagas', ajuda: 'O teu site mostra que tens poucas vagas.' },
      { valor: 'nao', nome: 'Sem vagas', ajuda: 'O teu site passa a oferecer a lista de espera e, se estiveres na rede, colegas com vagas.' },
      { valor: 'oculto', nome: 'Não mostrar', ajuda: 'O teu site não diz nada sobre as vagas, e a app deixa de te perguntar por elas.' },
    ],
    semTextos: 'Escreve textos curtos para os pacientes, sobre o que acompanhas. Cada um ganha uma página no teu site e ajuda-te a aparecer no Google.',
    comTextos: 'ajuda-te a aparecer no Google',
    osTextos: 'Os meus textos',
    rede: 'Quando estiveres sem vagas, o teu site indica colegas com vagas. Quando tiveres vagas, podes aparecer nos sites de colegas cheios. Ninguém paga nem recebe por isso.',
    diretorio:
      'No diretório do Consultório Aberto, os pacientes procuram por cidade e por área. Aparecem o teu nome, o título, a cidade, as áreas e as vagas, com a ligação para o teu site.',
  },
  clinica: {
    ola: (nome) => nome,
    intro: 'Muda aqui as vagas e o site da clínica. Atualiza-se sozinho.',
    site: 'o site',
    editar: 'Editar o site',
    ver: 'Ver o site',
    tituloVagas: 'As vagas da clínica',
    vagas: [
      { valor: 'sim', nome: 'Aceitamos novos pacientes', ajuda: 'O site mostra que a clínica tem vagas.' },
      { valor: 'poucas', nome: 'Poucas vagas', ajuda: 'O site mostra que a clínica tem poucas vagas.' },
      { valor: 'nao', nome: 'Sem vagas', ajuda: 'O site passa a oferecer a lista de espera e, se a clínica estiver na rede, colegas com vagas.' },
      { valor: 'oculto', nome: 'Não mostrar', ajuda: 'O site não diz nada sobre as vagas, e a app deixa de perguntar por elas.' },
    ],
    semTextos: 'Escreve textos curtos para os pacientes, sobre o que a clínica acompanha. Cada um ganha uma página no site e ajuda a clínica a aparecer no Google.',
    comTextos: 'ajuda a clínica a aparecer no Google',
    osTextos: 'Os textos',
    rede: 'Quando a clínica estiver sem vagas, o site indica colegas com vagas. Quando tiver vagas, pode aparecer nos sites de colegas cheios. Ninguém paga nem recebe por isso.',
    diretorio:
      'No diretório do Consultório Aberto, os pacientes procuram por cidade e por área. Aparecem o nome da clínica, o título, a cidade, as áreas e as vagas, com a ligação para o site.',
  },
};

const dataPorExtenso = (iso) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));

/**
 * A app do profissional no telemóvel (PWA): as estatísticas do site, as vagas, a agenda (componentes/app/AgendaMeu.js), o aviso, os textos…
 * pecas: o que se pode imprimir ou guardar em PDF (lib/documentos/imprimir.js). estatisticas: lib/numeros/estatisticas.js (null sem site publicado).
 * google: o perfil no Google Maps (null enquanto não é a vez do cliente). fraseNaPaginaPrincipal: só para os fundadores que autorizaram.
 * convite: o link de convite e o que ele já deu (null antes de o site ser publicado). dominio: o domínio do site e o
 * pedido do domínio tratado por nós (componentes/app/DominioMeu.js). indicados: os colegas que indica quando está sem vagas
 * (componentes/app/ColegasIndicados.js).
 */
export default function MeuConsultorio({
  inicial,
  vagasPorConfirmar,
  publicado,
  publicadoHaPouco = false,
  linkSite,
  linkAjuda,
  partilha,
  pecas,
  estatisticas,
  agenda,
  opcoesOnde,
  aviso,
  totalTextos,
  chavePublica,
  seguranca,
  google,
  fraseNaPaginaPrincipal,
  convite,
  dominio,
  indicados = [],
  aprovacao = null,
}) {
  const [estado, setEstado] = useState(inicial);
  const [porConfirmar, setPorConfirmar] = useState(vagasPorConfirmar);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [instalar, setInstalar] = useState(null);
  const [instalada, setInstalada] = useState(true);
  const t = TEXTOS[estado.clinica ? 'clinica' : 'individual'];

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
      setMensagem({ tipo: 'ok', texto: publicado ? `Guardado. ${t.site.charAt(0).toUpperCase()}${t.site.slice(1)} já mostra isto.` : `Guardado. Vai aparecer quando ${t.site} for publicado.` });
    } else {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
    }
    setOcupado(false);
  }

  // Devolve a escolha da pessoa ('accepted' ou 'dismissed'), para o cartão «Põe a app pronta»
  async function instalarApp() {
    instalar.prompt();
    const escolha = await instalar.userChoice.catch(() => null);
    setInstalar(null);
    if (escolha?.outcome === 'accepted') setInstalada(true);
    return escolha?.outcome;
  }

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Olá, {t.ola(estado.nome)}</h1>
        <p className="intro">{t.intro}</p>
        <div className="acoes meu__acoes">
          <a className="botao botao--tinta" href="/meu/site">
            {t.editar}
          </a>
          {linkSite && (
            <a className="botao botao--contorno" href={linkSite} target="_blank" rel="noopener">
              {t.ver}
            </a>
          )}
        </div>

        {/* O site enviado para aprovar, antes de publicado (app/meu/aprovar e lib/pagamentos/aprovacao.js) */}
        {aprovacao && (
          <div className={`nota-app aprovacao-app aprovacao-app--${aprovacao.estado}`}>
            <p>
              {aprovacao.estado === 'enviado'
                ? `${t.site.charAt(0).toUpperCase()}${t.site.slice(1)} está pronto. Vê-o e aprova-o antes de pagar.`
                : aprovacao.estado === 'alteracoes'
                  ? `Pediste alterações a ${t.site}. Avisamos-te quando estiverem feitas.`
                  : `Aprovaste ${t.site}. ${aprovacao.piloto ? 'Publicamos em breve.' : 'Publicamos assim que o pagamento chegar.'}`}
            </p>
            <a className={`botao ${aprovacao.estado === 'enviado' ? 'botao--tinta' : 'botao--contorno'} botao--pequeno`} href="/meu/aprovar">
              {aprovacao.estado === 'enviado' ? 'Ver e aprovar' : 'Ver o site'}
            </a>
          </div>
        )}

        {/* Com o site no ar, os passos das boas-vindas (a chave, instalar e as notificações); antes, só o convite da chave */}
        {publicado ? (
          <AppPronta
            titulo={publicadoHaPouco ? `${t.site.charAt(0).toUpperCase()}${t.site.slice(1)} está no ar` : undefined}
            chavePublica={chavePublica}
            instalar={instalar}
            instalarApp={instalarApp}
          />
        ) : (
          seguranca && <ConviteFaceId temChaves={seguranca.passkeys?.length > 0} />
        )}

        {estatisticas && <EstatisticasSite resumo={estatisticas} />}

        {/* Na vez do cliente, os passos ficam no topo; depois, o estado do perfil fica mais abaixo */}
        {google?.inicial.estado === 'cliente' && <GoogleMapsMeu {...google} />}

        <section className="grupo" aria-labelledby="t-vagas">
          <h2 id="t-vagas">{t.tituloVagas}</h2>
          {porConfirmar && (
            <div className="nota-app vagas-confirmar">
              <p>Há algum tempo que não mudas as vagas. Continuam certas? Os pacientes e o diretório confiam nelas.</p>
              <button type="button" className="botao botao--contorno botao--pequeno" disabled={ocupado} onClick={() => guardar({ vagas: estado.vagas })}>
                Sim, continuam certas
              </button>
            </div>
          )}
          <div className="opcoes-vagas" role="group" aria-labelledby="t-vagas">
            {t.vagas.map((opcao) => (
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

        <AgendaMeu inicial={agenda} clinica={estado.clinica} opcoesOnde={opcoesOnde} semVagas={estado.vagas === 'nao'} publicado={publicado} linkSite={linkSite ?? ''} />

        <AvisoNoSite inicial={aviso} publicado={publicado} clinica={estado.clinica} />

        <section className="grupo" aria-labelledby="t-textos">
          <h2 id="t-textos">Textos</h2>
          <p className="campo__ajuda">
            {totalTextos === 0
              ? t.semTextos
              : `Tens ${totalTextos === 1 ? '1 texto' : `${totalTextos} textos`} no site. Cada um ${t.comTextos}.`}
          </p>
          <div className="acoes">
            <a className="botao botao--contorno botao--pequeno" href="/meu/textos">
              {totalTextos === 0 ? 'Escrever o primeiro texto' : t.osTextos}
            </a>
          </div>
        </section>

        <section className="grupo" aria-labelledby="t-rede">
          <h2 id="t-rede">Rede de colegas</h2>
          <p className="campo__ajuda">{t.rede}</p>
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
          {estado.rede === 'sim' && <ColegasIndicados inicial={indicados} comConvite={Boolean(convite)} clinica={estado.clinica} />}
        </section>

        <section className="grupo" aria-labelledby="t-diretorio">
          <h2 id="t-diretorio">Diretório</h2>
          <p className="campo__ajuda">{t.diretorio}</p>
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

        {dominio && <DominioMeu {...dominio} />}

        {fraseNaPaginaPrincipal && <PaginaPrincipalMeu frase={fraseNaPaginaPrincipal} />}

        {convite && <ConviteMeu {...convite} />}

        {partilha && estado.vagas !== 'oculto' && <ImagemParaPartilhar dados={partilha} vagas={estado.vagas} />}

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

        {seguranca && <SegurancaMeu {...seguranca} clinica={estado.clinica} />}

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
