// Peças das duas apps instaláveis (PWA): "O meu consultório" (/meu), para os clientes, e o painel (/painel), para ti.
// Cada uma tem o seu manifesto, o seu service worker e a sua página para quando não há rede.

import { respostaHtml } from '../sites/modelo';

const ICONES = [
  { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
  { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
];

// A pasta é o início e o âmbito da app (por exemplo, /meu/). Leva a barra no fim: /meu fica fora do âmbito.
export function respostaManifesto({ nome, nomeCurto, descricao, pasta }) {
  return Response.json(
    {
      id: pasta,
      name: nome,
      short_name: nomeCurto,
      description: descricao,
      lang: 'pt-PT',
      start_url: pasta,
      scope: pasta,
      display: 'standalone',
      background_color: '#FAF7F2',
      theme_color: '#14352D',
      icons: ICONES,
    },
    { headers: { 'content-type': 'application/manifest+json; charset=utf-8' } },
  );
}

// Mostra as notificações enviadas pelo servidor (notificacoes.js) e, ao tocar, abre a página que trazem
const CODIGO_NOTIFICACOES = `
self.addEventListener('push', (evento) => {
  const dados = evento.data ? evento.data.json() : {};
  evento.waitUntil(
    self.registration.showNotification(dados.titulo || 'Consultório Aberto', {
      body: dados.texto || '',
      icon: '/icon-192.png',
      tag: dados.tag,
      actions: (dados.acoes || []).map((acao) => ({ action: acao.acao, title: acao.titulo })),
      data: { url: dados.url || INICIO, acoes: dados.acoes || [] },
    }),
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  // Um botão da notificação: abre o endereço dele, ou, sem endereço («Ainda não»), só fecha
  const acao = evento.action ? (evento.notification.data?.acoes || []).find((candidata) => candidata.acao === evento.action) : null;
  if (acao && !acao.url) return;
  const url = new URL(acao?.url || evento.notification.data?.url || INICIO, self.location.origin).href;
  evento.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((janelas) =>
      janelas[0]
        ? janelas[0].focus().then((janela) => janela.navigate(url)).catch(() => self.clients.openWindow(url))
        : self.clients.openWindow(url),
    ),
  );
});
`;

// Sem rede, mostra uma página a explicar em vez de um erro do browser. Não guarda mais nada:
// as duas apps mostram dados que mudam e só fazem sentido com ligação.
export function respostaServiceWorker({ cache, semLigacao, inicio, notificacoes = false }) {
  const codigo = `
const CACHE = ${JSON.stringify(cache)};
const SEM_LIGACAO = ${JSON.stringify(semLigacao)};
const INICIO = ${JSON.stringify(inicio)};

self.addEventListener('install', (evento) => {
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.add(SEM_LIGACAO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((nome) => nome !== CACHE).map((nome) => caches.delete(nome))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  if (evento.request.mode !== 'navigate') return;
  evento.respondWith(fetch(evento.request).catch(() => caches.match(SEM_LIGACAO)));
});
${notificacoes ? CODIGO_NOTIFICACOES : ''}`;

  return new Response(codigo, {
    headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-cache' },
  });
}

// Página guardada pelo service worker. Tem os estilos dentro, porque sem rede não pode pedir mais nada.
export function respostaSemLigacao({ app, texto, voltar }) {
  return respostaHtml(`<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sem ligação · ${app}</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; background: #FAF7F2; color: #14352D; font-family: system-ui, sans-serif; text-align: center; }
  h1 { font-family: Georgia, serif; font-size: 28px; margin: 0 0 10px; }
  p { margin: 0 0 24px; color: #4D5A54; font-size: 17px; }
  a { display: inline-block; padding: 14px 22px; border-radius: 999px; background: #14352D; color: #FAF7F2; font-weight: 600; text-decoration: none; }
</style>
</head>
<body>
<main>
  <h1>Sem ligação à internet</h1>
  <p>${texto}</p>
  <a href="${voltar}">Tentar outra vez</a>
</main>
</body>
</html>`);
}
