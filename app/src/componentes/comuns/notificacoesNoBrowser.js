'use client';

// As notificações do lado do browser, para a secção «Notificações» (NotificacoesNoTelemovel) e para o cartão «Põe a app
// pronta» (app/AppPronta): o trabalhador de cada app, saber se este aparelho já as tem e ligá-las.

export const TRABALHADORES = {
  painel: { escopo: '/painel/', trabalhador: '/painel/sw.js', api: '/api/notificacoes' },
  meu: { escopo: '/meu/', trabalhador: '/meu/sw.js', api: '/api/meu/notificacoes' },
};

// Quando um dos dois liga as notificações, o outro fica a saber (na mesma página)
export const EVENTO_NOTIFICACOES = 'consultorio:notificacoes-ativas';

export const suportaNotificacoes = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

// O iPad apresenta-se como Mac, mas tem ecrã tátil
export const eIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export const eAppInstalada = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

// A chave pública VAPID vem em base64url; o browser quer os bytes
const paraBytes = (base64url) => {
  const base64 = (base64url + '='.repeat((4 - (base64url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(base64), (letra) => letra.charCodeAt(0));
};

// A app pode estar aberta fora do âmbito (por exemplo, /painel em vez de /painel/): por isso espera pelo registo, e não por serviceWorker.ready
export async function registoAtivo(app) {
  const config = TRABALHADORES[app];
  const registo = await navigator.serviceWorker.register(config.trabalhador, { scope: config.escopo });
  const trabalhador = registo.installing || registo.waiting;
  if (!registo.active && trabalhador) {
    await new Promise((resolver) =>
      trabalhador.addEventListener('statechange', () => ['activated', 'redundant'].includes(trabalhador.state) && resolver()),
    );
  }
  return registo;
}

/** Se este aparelho já recebe as notificações desta app */
export async function notificacoesAtivas(app) {
  if (!('serviceWorker' in navigator)) return false;
  try {
    const registo = await registoAtivo(app);
    return Boolean(await registo.pushManager?.getSubscription());
  } catch {
    return false;
  }
}

/**
 * Pede a permissão, subscreve e guarda no servidor. Devolve { permissao, ok, erro? } ou, sem sessão, { permissao, sair: true }.
 * Lança um erro se o browser falhar.
 */
export async function ativarNotificacoes(app, chavePublica) {
  const permissao = await Notification.requestPermission();
  if (permissao !== 'granted') return { permissao, ok: false };
  const registo = await registoAtivo(app);
  const subscricao = await registo.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: paraBytes(chavePublica) });
  const resposta = await fetch(TRABALHADORES[app].api, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(subscricao) });
  if (resposta.status === 401) return { permissao, ok: false, sair: true };
  const resultado = await resposta.json().catch(() => ({ ok: false }));
  if (resultado.ok) window.dispatchEvent(new CustomEvent(EVENTO_NOTIFICACOES, { detail: { app } }));
  return { permissao, ...resultado };
}
