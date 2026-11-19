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
// O início da app em quatro partes, numa barra ao fundo do ecrã como as das apps (no computador, em cima): sempre à
// vista, com um toque do polegar. A primeira é o dia a dia (o site, as vagas, o aviso de férias e, para quem as usa,
// as horas livres); «O site» tem tudo o que muda o site; «Divulgar» e «Mais», o resto. A parte fica no endereço
// (#vagas, #site, #divulgar, #mais), e um endereço com o id de uma secção (por exemplo, /meu/#t-seguranca, das
// notificações) abre a parte onde ela está.
const ABAS = [
  { id: 'vagas', nome: 'Início' },
  { id: 'site', nome: 'O site' },
  { id: 'divulgar', nome: 'Divulgar' },
  { id: 'mais', nome: 'Mais' },
];

// Os ícones da barra (24 × 24, só traço): a casa, a janela do site, o megafone e os três pontos
const ICONES = {
  vagas: <path d="M4 11.2 12 4.6l8 6.6V19a1 1 0 0 1-1 1h-4.2v-5.4H9.2V20H5a1 1 0 0 1-1-1z" />,
  site: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2.6" />
      <path d="M3.5 9.4h17M6.6 7.2h.01M9 7.2h.01" />
    </>
  ),
  divulgar: <path d="M3.5 10.6v2.8a1 1 0 0 0 1 1h2.2l1.1 4.6h2.4l-.9-4.6 8.2 3.4V6.2l-8.6 3.4H4.5a1 1 0 0 0-1 1zM20.5 10.4v3.2" />,
  mais: (
    <>
      <circle cx="5.5" cy="12" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="18.5" cy="12" r="1.7" fill="currentColor" stroke="none" />
    </>
  ),
};

export default function MeuConsultorio({
  inicial,
  vagasPorConfirmar,
  publicado,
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
  partes = [],
  linkAjudaDoSite = '',
  endereco = '',
}) {
  const [estado, setEstado] = useState(inicial);
  const [porConfirmar, setPorConfirmar] = useState(vagasPorConfirmar);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [instalar, setInstalar] = useState(null);
  const [instalada, setInstalada] = useState(true);
  const [aba, setAba] = useState('vagas');
  const t = TEXTOS[estado.clinica ? 'clinica' : 'individual'];

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/meu/sw.js', { scope: '/meu/' }).catch(() => {});
    setInstalada(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true);
    const quandoPuder = (evento) => {
      evento.preventDefault();
      setInstalar(evento);
    };
    window.addEventListener('beforeinstallprompt', quandoPuder);
    // A aba do endereço: a própria (#mais) ou a de uma parte (#t-seguranca), que fica à vista
    const abrirDoEndereco = () => {
      const alvo = decodeURIComponent(window.location.hash.slice(1));
      if (!alvo) return;
      if (ABAS.some((cada) => cada.id === alvo)) return setAba(alvo);
      const elemento = document.getElementById(alvo);
      const painel = elemento?.closest('[data-aba]');
      if (!painel) return;
      setAba(painel.dataset.aba);
      requestAnimationFrame(() => elemento.scrollIntoView({ block: 'start' }));
    };
    abrirDoEndereco();
    window.addEventListener('hashchange', abrirDoEndereco);
    return () => {
      window.removeEventListener('beforeinstallprompt', quandoPuder);
      window.removeEventListener('hashchange', abrirDoEndereco);
    };
  }, []);

  function escolherAba(id) {
    setAba(id);
    setMensagem(null);
    window.history.replaceState(window.history.state, '', `#${id}`);
    // A parte nova começa no topo do ecrã
    window.scrollTo(0, 0);
  }

  // O que se guardou (as vagas, a rede, o diretório) aparece por cima da barra e sai sozinho; um erro fica até se mexer
  useEffect(() => {
    if (mensagem?.tipo !== 'ok') return undefined;
    const espera = setTimeout(() => setMensagem(null), 5000);
    return () => clearTimeout(espera);
  }, [mensagem]);

  // As setas do teclado mudam de aba (como pedem as regras de acessibilidade das abas)
  function setas(evento) {
    const atual = ABAS.findIndex((cada) => cada.id === aba);
    const passo = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (!passo) return;
    evento.preventDefault();
    const seguinte = ABAS[(atual + passo + ABAS.length) % ABAS.length];
    escolherAba(seguinte.id);
    document.getElementById(`aba-${seguinte.id}`)?.focus();
  }

  const painel = (id) => ({ role: 'tabpanel', id: `painel-${id}`, 'aria-labelledby': `aba-${id}`, 'data-aba': id, hidden: aba !== id, className: 'painel-meu' });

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

  const oSite = `${t.site.charAt(0).toUpperCase()}${t.site.slice(1)}`;
  // Quem marca por horas livres mexe nelas no dia a dia: ficam no início. Para os outros, «como te marcam consulta» é
  // uma escolha do site, e fica em «O site». (Conta a forma com que a app abriu: mudá-la não muda a secção de sítio.)
  const agendaNoInicio = agenda.forma === 'horas';
  const aAgenda = <AgendaMeu inicial={agenda} clinica={estado.clinica} opcoesOnde={opcoesOnde} semVagas={estado.vagas === 'nao'} publicado={publicado} linkSite={linkSite ?? ''} />;

  return (
    <div className="meu meu--inicio">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>

      <div className="nav-meu" id="abas-meu" role="tablist" aria-label="As partes da app">
        {ABAS.map((cada) => (
          <button
            key={cada.id}
            type="button"
            role="tab"
            id={`aba-${cada.id}`}
            aria-selected={aba === cada.id}
            aria-controls={`painel-${cada.id}`}
            tabIndex={aba === cada.id ? 0 : -1}
            onClick={() => escolherAba(cada.id)}
            onKeyDown={setas}
          >
            <svg className="nav-meu__icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              {ICONES[cada.id]}
            </svg>
            <span>{cada.nome}</span>
            {/* As vagas por confirmar: um ponto no início, para se ver de qualquer parte */}
            {cada.id === 'vagas' && porConfirmar && <span className="nav-meu__ponto" role="img" aria-label="(vagas por confirmar)" />}
          </button>
        ))}
      </div>

      <main className="contentor contentor--estreito">
        <div {...painel('vagas')}>
          <h1 className="titulo-pagina saudacao">Olá, {t.ola(estado.nome)}</h1>

          {/* O site, logo à vista: se está no ar, onde, e os dois caminhos (vê-lo e mudá-lo) */}
          <section className="site-cartao" aria-label={oSite}>
            <p className={`site-cartao__estado site-cartao__estado--${publicado ? 'no-ar' : 'espera'}`}>
              <span className="site-cartao__ponto" aria-hidden="true" />
              {publicado ? `${oSite} está no ar` : `${oSite} ainda não está no ar`}
            </p>
            {publicado && endereco && <p className="site-cartao__endereco">{endereco}</p>}
            <div className="site-cartao__acoes">
              {linkSite && (
                <a className="botao botao--luz botao--pequeno" href={linkSite} target="_blank" rel="noopener">
                  {t.ver}
                </a>
              )}
              <a
                className="botao botao--papel botao--pequeno"
                href="#site"
                onClick={(evento) => {
                  evento.preventDefault();
                  escolherAba('site');
                }}
              >
                {t.editar}
              </a>
            </div>
          </section>

          {/* O site enviado para aprovar, antes de publicado (app/meu/aprovar e lib/pagamentos/aprovacao.js) */}
          {aprovacao && (
            <div className={`nota-app aprovacao-app aprovacao-app--${aprovacao.estado}`}>
              <p>
                {aprovacao.estado === 'enviado'
                  ? `${oSite} está pronto. Vê-o e aprova-o antes de pagar.`
                  : aprovacao.estado === 'alteracoes'
                    ? `Pediste alterações a ${t.site}. Avisamos-te quando estiverem feitas.`
                    : `Aprovaste ${t.site}. Publicamos assim que o pagamento chegar.`}
              </p>
              <a className={`botao ${aprovacao.estado === 'enviado' ? 'botao--tinta' : 'botao--contorno'} botao--pequeno`} href="/meu/aprovar">
                {aprovacao.estado === 'enviado' ? 'Ver e aprovar' : 'Ver o site'}
              </a>
            </div>
          )}

          {/* Com o site no ar, os passos das boas-vindas (a chave, instalar e as notificações), numa linha que abre; antes,
              só o convite da chave */}
          {publicado ? <AppPronta chavePublica={chavePublica} instalar={instalar} instalarApp={instalarApp} /> : seguranca && <ConviteFaceId temChaves={seguranca.passkeys?.length > 0} />}

          {/* Na vez do cliente, os passos do Google Maps ficam aqui; depois, o estado do perfil fica em «Divulgar» */}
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
            {/* As quatro, curtas; a explicação só na escolhida */}
            <div className="opcoes-vagas opcoes-vagas--compactas" role="group" aria-labelledby="t-vagas">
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
                    {estado.vagas === opcao.valor && <span>{opcao.ajuda}</span>}
                  </span>
                </button>
              ))}
            </div>
            {estado.vagasAtualizadoEm && <p className="campo__ajuda vagas__mudado">Mudado a {dataPorExtenso(estado.vagasAtualizadoEm)}.</p>}
          </section>

          {agendaNoInicio && aAgenda}

          <AvisoNoSite inicial={aviso} publicado={publicado} clinica={estado.clinica} />
        </div>

        <div {...painel('site')}>
          {estatisticas && <EstatisticasSite resumo={estatisticas} compacto />}

          {/* Tudo o que o site mostra, parte a parte (app/meu/site/<parte>), com o que lá está agora */}
          <section className="grupo" aria-labelledby="t-editar">
            <h2 id="t-editar">{t.editar}</h2>
            <p className="campo__ajuda">Escolhe o que queres mudar. Cada parte guarda-se à parte, e o site atualiza-se sozinho.</p>
            <nav className="partes-do-site partes-do-site--lista" aria-label="As partes do site">
              <ul>
                {partes.map((parte) => (
                  <li key={parte.id}>
                    <a className="parte-do-site" href={`/meu/site/${parte.id}`}>
                      <span className="parte-do-site__titulo">{parte.titulo}</span>
                      <span className="parte-do-site__resumo">{parte.resumo}</span>
                      <span className="parte-do-site__seta" aria-hidden="true">
                        ›
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="campo__ajuda partes-do-site__nota">
              O nome, o título, a cédula, o registo na ERS e o NIF mudam-se connosco, para confirmarmos os dados. <a href={linkAjudaDoSite}>Envia-nos mensagem</a>.
            </p>
          </section>

          {!agendaNoInicio && aAgenda}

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

          {dominio && <DominioMeu {...dominio} />}
        </div>

        <div {...painel('divulgar')}>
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

          {fraseNaPaginaPrincipal && <PaginaPrincipalMeu frase={fraseNaPaginaPrincipal} />}

          {convite && <ConviteMeu {...convite} />}

          {partilha && estado.vagas !== 'oculto' && <ImagemParaPartilhar dados={partilha} vagas={estado.vagas} />}
        </div>

        <div {...painel('mais')}>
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
        </div>
      </main>

      {/* O que se guardou, por cima da barra: vê-se em qualquer parte */}
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo} meu__mensagem`} role="status">
          {mensagem.texto}
        </p>
      )}
    </div>
  );
}
