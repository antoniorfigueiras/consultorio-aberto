'use client';

import { useEffect, useState } from 'react';

// As duas apps com notificações: o painel (para ti) e "O meu consultório" (para os clientes)
const APPS = {
  painel: {
    escopo: '/painel/',
    trabalhador: '/painel/sw.js',
    api: '/api/notificacoes',
    entrar: '/painel/entrar',
    titulo: 'No telemóvel',
    inativa: 'Instala o painel como app e recebe uma notificação sempre que chega um pedido.',
    ativa: 'Notificações ativas neste aparelho. Recebes uma por cada pedido novo.',
    nome: 'o painel',
    instalar: true,
  },
  meu: {
    escopo: '/meu/',
    trabalhador: '/meu/sw.js',
    api: '/api/meu/notificacoes',
    entrar: '/meu/',
    titulo: 'Notificações',
    inativa: 'Recebe à segunda-feira o resumo da semana do teu site, com um lembrete quando as vagas ou os horários livres precisarem de ti.',
    ativa: 'Notificações ativas neste aparelho. O resumo da semana chega à segunda-feira de manhã.',
    nome: 'a app',
    instalar: false,
  },
};

// A chave pública VAPID vem em base64url; o browser quer os bytes
const paraBytes = (base64url) => {
  const base64 = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(base64), (letra) => letra.charCodeAt(0));
};

// A app pode estar aberta fora do âmbito (por exemplo, /painel em vez de /painel/): por isso espera pelo registo, e não por serviceWorker.ready
async function registoAtivo(config) {
  const registo = await navigator.serviceWorker.register(config.trabalhador, { scope: config.escopo });
  const trabalhador = registo.installing || registo.waiting;
  if (!registo.active && trabalhador) {
    await new Promise((resolver) =>
      trabalhador.addEventListener('statechange', () => ['activated', 'redundant'].includes(trabalhador.state) && resolver()),
    );
  }
  return registo;
}

// Ativar, testar e desativar as notificações num aparelho. No painel, também instalar como app.
export default function NotificacoesNoTelemovel({ chavePublica, app = 'painel' }) {
  const config = APPS[app];
  const [aparelho, setAparelho] = useState(null);
  const [ativa, setAtiva] = useState(false);
  const [instalar, setInstalar] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const suporta = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    setAparelho({
      suporta,
      permissao: 'Notification' in window ? Notification.permission : 'default',
      instalada: window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true,
      // O iPad apresenta-se como Mac, mas tem ecrã tátil
      iphone: /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
    });

    if ('serviceWorker' in navigator) {
      registoAtivo(config)
        .then((registo) => registo.pushManager?.getSubscription())
        .then((subscricao) => setAtiva(Boolean(subscricao)))
        .catch(() => {});
    }

    if (!config.instalar) return undefined;
    const quandoPuder = (evento) => {
      evento.preventDefault();
      setInstalar(evento);
    };
    window.addEventListener('beforeinstallprompt', quandoPuder);
    return () => window.removeEventListener('beforeinstallprompt', quandoPuder);
  }, [config]);

  async function pedir(url, opcoes) {
    const resposta = await fetch(url, opcoes);
    if (resposta.status === 401) {
      window.location.href = config.entrar;
      return null;
    }
    return resposta.json();
  }

  async function ativar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const permissao = await Notification.requestPermission();
      setAparelho((atual) => ({ ...atual, permissao }));
      if (permissao !== 'granted') return;
      const registo = await registoAtivo(config);
      const subscricao = await registo.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: paraBytes(chavePublica) });
      const resultado = await pedir(config.api, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(subscricao),
      });
      if (resultado?.ok) {
        setAtiva(true);
        setMensagem({ tipo: 'ok', texto: 'Notificações ativas neste aparelho.' });
      } else if (resultado) {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível ativar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível ativar as notificações neste aparelho.' });
    } finally {
      setOcupado(false);
    }
  }

  async function desativar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const registo = await navigator.serviceWorker.getRegistration(config.escopo);
      const subscricao = await registo?.pushManager.getSubscription();
      if (subscricao) {
        await pedir(config.api, {
          method: 'DELETE',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ endpoint: subscricao.endpoint }),
        });
        await subscricao.unsubscribe();
      }
      setAtiva(false);
      setMensagem({ tipo: 'ok', texto: 'Notificações desativadas neste aparelho.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível desativar.' });
    } finally {
      setOcupado(false);
    }
  }

  async function testar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const resultado = await pedir(`${config.api}/teste`, { method: 'POST' });
      if (resultado) setMensagem(resultado.ok ? { tipo: 'ok', texto: 'Enviada. Deve chegar dentro de segundos.' } : { tipo: 'erro', texto: resultado.erro });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
    } finally {
      setOcupado(false);
    }
  }

  async function instalarApp() {
    instalar.prompt();
    await instalar.userChoice.catch(() => {});
    setInstalar(null);
  }

  // Só se sabe o que o aparelho permite depois de a página abrir no browser
  if (!aparelho) return null;

  return (
    <section className="grupo" aria-labelledby={`t-notificacoes-${app}`}>
      <h2 id={`t-notificacoes-${app}`}>{config.titulo}</h2>
      <p className="campo__ajuda">{ativa ? config.ativa : config.inativa}</p>

      {!chavePublica && (
        <p className="aviso aviso--erro">{app === 'painel' ? 'Faltam as chaves VAPID no .env.local. Vê o .env.exemplo.' : 'As notificações ainda não estão disponíveis.'}</p>
      )}

      {aparelho.iphone && !aparelho.instalada && (
        <p className="campo__ajuda painel-telemovel__dica">
          No iPhone, as notificações só funcionam com {config.nome} instalada: no Safari, carrega em Partilhar e depois em Adicionar ao ecrã principal.
          Abre {config.nome} a partir do ícone e ativa aqui.
        </p>
      )}

      {aparelho.permissao === 'denied' && (
        <p className="campo__ajuda painel-telemovel__dica">Bloqueaste as notificações neste aparelho. Para as ativares, muda nas definições do browser.</p>
      )}

      <div className="acoes">
        {instalar && (
          <button className="botao botao--luz botao--pequeno" type="button" onClick={instalarApp}>
            Instalar no telemóvel
          </button>
        )}
        {chavePublica && aparelho.suporta && aparelho.permissao !== 'denied' && !ativa && (
          <button className="botao botao--tinta botao--pequeno" type="button" onClick={ativar} disabled={ocupado}>
            Ativar notificações
          </button>
        )}
        {ativa && (
          <>
            <button className="botao botao--contorno botao--pequeno" type="button" onClick={testar} disabled={ocupado}>
              Enviar um teste
            </button>
            <button className="botao botao--contorno botao--pequeno" type="button" onClick={desativar} disabled={ocupado}>
              Desativar
            </button>
          </>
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
