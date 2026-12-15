'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import AppPronta from './AppPronta';
import ConviteFaceId from './ConviteFaceId';
import DivulgarMeu from './DivulgarMeu';
import GoogleMapsMeu from './GoogleMapsMeu';
import HojeMeu from './HojeMeu';
import HorarioMeu from './HorarioMeu';
import MaisMeu from './MaisMeu';
import Recados, { useAvisar } from './Recados';
import SiteMeu from './SiteMeu';
import { MOLA, animar, vibrar } from './animar';
import { pedirMeu } from './pedirMeu';
import { useAgenda } from './usarAgenda';

// As cinco partes da app (14/12/2026, pesquisa/app/prototipo.html), na barra de baixo: o dia a dia (as vagas, as horas
// pedidas, as próximas horas e o aviso), o horário, o site, divulgar e o resto. A parte fica no endereço (#horario,
// #site…; o «Hoje» é /meu/), e um endereço com o id de uma secção (por exemplo, /meu/#t-seguranca, das notificações)
// abre a parte onde ela está. #vagas, o nome antigo do início, abre o «Hoje».
const ABAS = [
  { id: 'hoje', nome: 'Hoje' },
  { id: 'horario', nome: 'Horário' },
  { id: 'site', nome: 'O site' },
  { id: 'divulgar', nome: 'Divulgar' },
  { id: 'mais', nome: 'Mais' },
];
const NOMES_ANTIGOS = { vagas: 'hoje' };

// Os ícones da barra (100 × 100, só traço): a porta, o calendário, o telemóvel com o site, o megafone e os três pontos.
// O detalhe de cada um fica alperce na parte aberta.
const ICONES = {
  hoje: (
    <>
      <path d="M26 88V40a24 24 0 0 1 48 0v48M12 88h76" />
      <path className="m-barra__detalhe" d="M62 58v8" />
    </>
  ),
  horario: (
    <>
      <path d="M82 40v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6h52M18 42h50M34 16v14M66 16v14M50 56v.5M66 56v.5M34 72v.5M50 72v.5M66 72v.5" />
      <path className="m-barra__detalhe" d="M30 56h8" />
    </>
  ),
  site: (
    <>
      <rect x="22" y="10" width="56" height="80" rx="12" />
      <path d="M38 68V50a12 12 0 0 1 24 0v18z" />
      <path className="m-barra__detalhe" d="M42 79h16" />
    </>
  ),
  divulgar: (
    <>
      <path d="M14 44v14a4 4 0 0 0 4 4h10l28 16V24L28 40H18a4 4 0 0 0-4 4zM30 62l6 22" />
      <path className="m-barra__detalhe" d="M70 38c7 6 7 18 0 24M80 30c11 10 11 30 0 40" />
    </>
  ),
  mais: (
    <>
      <path d="M22 50h.5M50 50h.5" />
      <path className="m-barra__detalhe" d="M78 50h.5" />
    </>
  ),
};

/**
 * A app do profissional no telemóvel (PWA). Aqui fica o que as partes partilham: as vagas (guardadas pouco depois do
 * último toque), a rede, o diretório, o aviso, a agenda (componentes/app/usarAgenda.js), a instalação e a parte aberta.
 * Os recados (componentes/app/Recados.js) aparecem por cima da barra, em qualquer parte.
 */
export default function MeuConsultorio(props) {
  return (
    <Recados>
      <App {...props} />
    </Recados>
  );
}

function App({
  inicial,
  saudacao,
  hoje,
  nomeCurto,
  fotoDaPorta,
  vagasDesde: vagasDesdeInicial,
  vagasPorConfirmar,
  publicado,
  aprovacao = null,
  linkSite,
  linkAjuda,
  linkAjudaDoSite = '',
  endereco = '',
  partes = [],
  editor,
  partilha,
  anuncio,
  papel,
  documentos = [],
  estatisticas,
  agenda: agendaInicial,
  opcoesOnde,
  aviso: avisoInicial,
  textos = [],
  maximoTextos,
  chavePublica,
  seguranca,
  google,
  fraseNaPaginaPrincipal,
  convite,
  dominio,
  indicados = [],
}) {
  const avisar = useAvisar();
  const { clinica } = inicial;
  const oSite = clinica ? 'o site' : 'o teu site';
  const OSite = clinica ? 'O site' : 'O teu site';

  const [aba, setAba] = useState('hoje');
  // As partes já abertas: o site e a imagem das vagas só se carregam quando a parte deles se abre
  const [vistas, setVistas] = useState(() => new Set(['hoje']));
  const [vagas, setVagas] = useState(inicial.vagas);
  const [vagasDesde, setVagasDesde] = useState(vagasDesdeInicial);
  const [porConfirmar, setPorConfirmar] = useState(vagasPorConfirmar);
  const [aConfirmar, setAConfirmar] = useState(false);
  const [rede, setRede] = useState(inicial.rede);
  const [diretorio, setDiretorio] = useState(inicial.diretorio);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState(avisoInicial);
  const [avisoAberto, setAvisoAberto] = useState(false);
  const [instalar, setInstalar] = useState(null);
  const [instalada, setInstalada] = useState(true);
  // A rede abre mais tarde para todos: por agora, só a vê quem já fazia parte dela (e fica até sair da app, para se
  // poder voltar atrás num toque sem querer)
  const [mostrarRede] = useState(inicial.rede === 'sim');
  const agenda = useAgenda(agendaInicial, avisar);

  // ---------- As partes ----------

  // A parte aberta, para irPara saber sem esperar pelo desenho
  const abaAberta = useRef('hoje');
  const irPara = useCallback((id) => {
    if (!ABAS.some((cada) => cada.id === id)) return;
    // Na parte que já está aberta, volta ao cimo
    if (abaAberta.current === id) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    abaAberta.current = id;
    setAba(id);
    setVistas((antes) => (antes.has(id) ? antes : new Set(antes).add(id)));
    window.history.replaceState(window.history.state, '', id === 'hoje' ? window.location.pathname : `#${id}`);
  }, []);

  // A parte nova começa no topo do ecrã
  const primeira = useRef(true);
  useEffect(() => {
    abaAberta.current = aba;
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    window.scrollTo(0, 0);
  }, [aba]);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/meu/sw.js', { scope: '/meu/' }).catch(() => {});
    setInstalada(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true);
    const quandoPuder = (evento) => {
      evento.preventDefault();
      setInstalar(evento);
    };
    window.addEventListener('beforeinstallprompt', quandoPuder);
    // A parte do endereço: a própria (#mais) ou a de uma secção (#t-seguranca), que fica à vista
    const abrirDoEndereco = () => {
      const alvo = decodeURIComponent(window.location.hash.slice(1));
      if (!alvo) return;
      const parte = NOMES_ANTIGOS[alvo] ?? alvo;
      const abrir = (id) => {
        abaAberta.current = id;
        setAba(id);
        setVistas((antes) => (antes.has(id) ? antes : new Set(antes).add(id)));
      };
      if (ABAS.some((cada) => cada.id === parte)) return abrir(parte);
      const elemento = document.getElementById(alvo);
      const painel = elemento?.closest('[data-aba]');
      if (!painel) return undefined;
      abrir(painel.dataset.aba);
      return requestAnimationFrame(() => requestAnimationFrame(() => elemento.scrollIntoView({ block: 'start' })));
    };
    abrirDoEndereco();
    window.addEventListener('hashchange', abrirDoEndereco);
    return () => {
      window.removeEventListener('beforeinstallprompt', quandoPuder);
      window.removeEventListener('hashchange', abrirDoEndereco);
    };
  }, []);

  function tocarNaAba(evento, id) {
    vibrar(6);
    animar(
      evento.currentTarget.querySelector('svg'),
      [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-3px) scale(1.08)', offset: 0.4 }, { transform: 'translateY(0) scale(1)' }],
      { duration: 420, easing: MOLA },
    );
    irPara(id);
  }

  // As setas do teclado mudam de parte (como pedem as regras de acessibilidade das abas)
  function setas(evento) {
    const passo = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (!passo) return;
    evento.preventDefault();
    const atual = ABAS.findIndex((cada) => cada.id === aba);
    const seguinte = ABAS[(atual + passo + ABAS.length) % ABAS.length];
    irPara(seguinte.id);
    document.getElementById(`aba-${seguinte.id}`)?.focus();
  }

  const painel = (id) => ({
    role: 'tabpanel',
    id: `painel-${id}`,
    'aria-labelledby': `aba-${id}`,
    'data-aba': id,
    hidden: aba !== id,
    className: `m-painel m-painel--${id}`,
  });

  // ---------- As vagas ----------
  // Mudam logo no ecrã e guardam-se pouco depois do último toque (sim, poucas, não: um pedido só). Ao sair da app, o
  // que falta guardar vai na mesma (keepalive). Se não guardar, voltam ao que estava.

  const vagasGuardadas = useRef(inicial.vagas);
  const vagasPorGuardar = useRef(null);
  // A última escolhida no ecrã: um pedido que acaba depois de outro toque não volta o ecrã atrás
  const ultimaEscolhida = useRef(inicial.vagas);
  const esperaVagas = useRef(null);
  const filaVagas = useRef(Promise.resolve());

  const guardarVagas = useCallback(
    ({ sair = false } = {}) => {
      clearTimeout(esperaVagas.current);
      const nova = vagasPorGuardar.current;
      if (nova === null) return filaVagas.current;
      vagasPorGuardar.current = null;
      if (sair) {
        if (nova === vagasGuardadas.current) return filaVagas.current;
        // Sai já, mesmo com a página a fechar. Conta como guardada: ao voltar à app, voltar ao valor anterior também se
        // guarda. Um pedido que ainda ia a meio podia chegar depois deste: se a página continuar viva, repete-se no fim
        // da fila, para ficar a última escolha.
        pedirMeu({ vagas: nova }, { sair: true });
        vagasGuardadas.current = nova;
        filaVagas.current = filaVagas.current.then(async () => {
          if (ultimaEscolhida.current !== nova) return;
          const resultado = await pedirMeu({ vagas: nova }, { sair: true });
          if (resultado.ok) vagasGuardadas.current = resultado.vagas;
        });
        return filaVagas.current;
      }
      filaVagas.current = filaVagas.current.then(async () => {
        if (nova === vagasGuardadas.current) return;
        const resultado = await pedirMeu({ vagas: nova });
        // Só mexe no ecrã se entretanto não houve outro toque
        const semOutroToque = ultimaEscolhida.current === nova;
        if (resultado.ok) {
          vagasGuardadas.current = resultado.vagas;
          setVagasDesde(resultado.vagasAtualizadoEm || new Date().toISOString());
          setPorConfirmar(false);
          if (semOutroToque) setVagas(resultado.vagas);
          avisar(publicado ? `Guardado. ${OSite} já mostra isto.` : `Guardado. Vai aparecer quando ${oSite} for publicado.`);
        } else {
          if (semOutroToque) setVagas(vagasGuardadas.current);
          avisar(resultado.erro ?? 'Não foi possível guardar as vagas.', 'erro');
        }
      });
      return filaVagas.current;
    },
    [avisar, publicado, oSite, OSite],
  );

  function mudarVagas(nova) {
    setVagas(nova);
    ultimaEscolhida.current = nova;
    vagasPorGuardar.current = nova;
    clearTimeout(esperaVagas.current);
    esperaVagas.current = setTimeout(() => guardarVagas(), 700);
  }

  useEffect(() => {
    const aoEsconder = () => document.visibilityState === 'hidden' && guardarVagas({ sair: true });
    const aoSair = () => guardarVagas({ sair: true });
    document.addEventListener('visibilitychange', aoEsconder);
    window.addEventListener('pagehide', aoSair);
    return () => {
      document.removeEventListener('visibilitychange', aoEsconder);
      window.removeEventListener('pagehide', aoSair);
    };
  }, [guardarVagas]);

  // «Sim, continuam certas»: a data das vagas passa a hoje. Devolve se guardou (o cartão só sai assim)
  async function confirmarVagas() {
    setAConfirmar(true);
    await guardarVagas();
    const resultado = await pedirMeu({ vagas: vagasGuardadas.current });
    setAConfirmar(false);
    if (!resultado.ok) {
      avisar(resultado.erro ?? 'Não foi possível guardar.', 'erro');
      return false;
    }
    setVagasDesde(resultado.vagasAtualizadoEm || new Date().toISOString());
    avisar(clinica ? 'Obrigado. O site e o diretório continuam a mostrar as vagas da clínica.' : 'Obrigado. O site e o diretório continuam a mostrar as tuas vagas.');
    return true;
  }

  // ---------- A rede e o diretório ----------

  async function mudarRede(nova) {
    setOcupado(true);
    const resultado = await pedirMeu({ rede: nova });
    setOcupado(false);
    if (!resultado.ok) return avisar(resultado.erro ?? 'Não foi possível guardar.', 'erro');
    setRede(resultado.rede);
    return avisar(resultado.rede === 'sim' ? (clinica ? 'A clínica já faz parte da rede.' : 'Já fazes parte da rede.') : clinica ? 'A clínica saiu da rede.' : 'Saíste da rede.');
  }

  // O cartão do diretório apaga-se logo; se não guardar, volta
  async function mudarDiretorio(novo) {
    const antes = diretorio;
    setDiretorio(novo);
    setOcupado(true);
    const resultado = await pedirMeu({ diretorio: novo });
    setOcupado(false);
    if (!resultado.ok) {
      setDiretorio(antes);
      return avisar(resultado.erro ?? 'Não foi possível guardar.', 'erro');
    }
    setDiretorio(resultado.diretorio);
    if (resultado.diretorio === 'nao') return avisar(clinica ? 'A clínica saiu do diretório. O site fica igual.' : 'Saíste do diretório. O teu site fica igual.');
    return avisar(clinica ? 'A clínica já aparece no diretório.' : 'Já apareces no diretório.');
  }

  // ---------- O aviso no site (componentes/app/AvisoNoSite.js) ----------

  async function mudarAviso(novo) {
    const resultado = await pedirMeu({ aviso: novo });
    if (resultado.ok) setAviso(resultado.aviso ?? null);
    return resultado;
  }

  const abrirAviso = useCallback(() => {
    irPara('hoje');
    setAvisoAberto(true);
  }, [irPara]);

  // ---------- Instalar ----------

  // Devolve a escolha da pessoa ('accepted' ou 'dismissed'), para o cartão «Põe a app pronta»
  async function instalarApp() {
    instalar.prompt();
    const escolha = await instalar.userChoice.catch(() => null);
    setInstalar(null);
    if (escolha?.outcome === 'accepted') setInstalada(true);
    return escolha?.outcome;
  }

  // ---------- O que vem antes das horas, no «Hoje» ----------

  const topo = (
    <>
      {/* O site enviado para aprovar (app/meu/aprovar e lib/pagamentos/aprovacao.js) */}
      {aprovacao && (
        <div className={`m-aprovacao m-aprovacao--${aprovacao.estado}`}>
          <p>
            {aprovacao.estado === 'enviado'
              ? `${OSite} está pronto. Vê-o e aprova-o antes de pagar.`
              : aprovacao.estado === 'alteracoes'
                ? `Pediste alterações a ${oSite}. Avisamos-te quando estiverem feitas.`
                : `Aprovaste ${oSite}. Publicamos assim que o pagamento chegar.`}
          </p>
          <a className={`botao ${aprovacao.estado === 'enviado' ? 'botao--tinta' : 'botao--contorno'} botao--pequeno`} href="/meu/aprovar">
            {aprovacao.estado === 'enviado' ? 'Ver e aprovar' : 'Ver o site'}
          </a>
        </div>
      )}
      {/* Com o site no ar, os passos das boas-vindas (a chave, instalar e as notificações), numa linha que abre; antes,
          só o convite da chave */}
      {publicado ? (
        <AppPronta chavePublica={chavePublica} instalar={instalar} instalarApp={instalarApp} />
      ) : (
        seguranca && (
          <div className="m-bloco--componente">
            <ConviteFaceId temChaves={seguranca.passkeys?.length > 0} />
          </div>
        )
      )}
      {/* Na vez do cliente, os passos do Google Maps ficam aqui; depois, o estado do perfil fica em «Divulgar» */}
      {google?.inicial.estado === 'cliente' && (
        <div className="m-bloco--componente">
          <GoogleMapsMeu {...google} />
        </div>
      )}
    </>
  );

  return (
    <div className="m-app">
      <div {...painel('hoje')}>
        <HojeMeu
          saudacao={saudacao}
          hoje={hoje}
          nome={nomeCurto}
          clinica={clinica}
          vagas={vagas}
          aoMudarVagas={mudarVagas}
          publicado={publicado}
          rede={rede}
          fotoDaPorta={fotoDaPorta}
          porConfirmar={porConfirmar}
          vagasDesde={vagasDesde}
          aoConfirmarVagas={confirmarVagas}
          aoFecharConfirmar={() => setPorConfirmar(false)}
          aConfirmar={aConfirmar}
          agenda={agenda}
          linkSite={linkSite}
          aviso={aviso}
          aoMudarAviso={mudarAviso}
          avisoAberto={avisoAberto}
          aoAbrirAviso={setAvisoAberto}
          irPara={irPara}
          topo={topo}
        />
      </div>

      <div {...painel('horario')}>
        <HorarioMeu agenda={agenda} clinica={clinica} opcoesOnde={opcoesOnde} publicado={publicado} hoje={hoje} />
      </div>

      <div {...painel('site')}>
        <SiteMeu
          ativa={vistas.has('site')}
          clinica={clinica}
          publicado={publicado}
          endereco={endereco}
          linkSite={linkSite}
          linkAjudaDoSite={linkAjudaDoSite}
          estatisticas={estatisticas}
          partes={partes}
          editor={editor}
          textos={textos}
          maximoTextos={maximoTextos}
          mostrarRede={mostrarRede}
          rede={rede}
          aoMudarRede={mudarRede}
          ocupado={ocupado}
          indicados={indicados}
          comConvite={Boolean(convite)}
          dominio={dominio}
          vagas={vagas}
          irPara={irPara}
          aoAbrirAviso={abrirAviso}
        />
      </div>

      <div {...painel('divulgar')}>
        <DivulgarMeu
          ativa={vistas.has('divulgar')}
          clinica={clinica}
          publicado={publicado}
          vagas={vagas}
          diretorio={diretorio}
          aoMudarDiretorio={mudarDiretorio}
          ocupado={ocupado}
          partilha={partilha}
          anuncio={anuncio}
          papel={papel}
          google={google}
          convite={convite}
          fraseNaPaginaPrincipal={fraseNaPaginaPrincipal}
          irPara={irPara}
        />
      </div>

      <div {...painel('mais')}>
        <MaisMeu
          clinica={clinica}
          documentos={documentos}
          chavePublica={chavePublica}
          seguranca={seguranca}
          linkAjuda={linkAjuda}
          instalar={instalar}
          instalada={instalada}
          instalarApp={instalarApp}
        />
      </div>

      <nav className="m-barra" aria-label="As partes da app">
        <div className="m-barra__abas" role="tablist" aria-label="As partes da app">
          {ABAS.map((cada) => (
            <button
              key={cada.id}
              type="button"
              role="tab"
              id={`aba-${cada.id}`}
              aria-selected={aba === cada.id}
              aria-controls={`painel-${cada.id}`}
              tabIndex={aba === cada.id ? 0 : -1}
              onClick={(evento) => tocarNaAba(evento, cada.id)}
              onKeyDown={setas}
            >
              <svg viewBox="0 0 100 100" className={cada.id === 'mais' ? 'm-barra__pontos' : undefined} aria-hidden="true" focusable="false">
                {ICONES[cada.id]}
              </svg>
              {cada.nome}
              {/* As vagas por confirmar: um ponto no «Hoje», para se ver de qualquer parte */}
              {cada.id === 'hoje' && porConfirmar && vagas !== 'oculto' && <i className="m-barra__ponto" role="img" aria-label="(vagas por confirmar)" />}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
