import { configPrincipal, ler } from '@/lib/sites/modelo';

export const dynamic = 'force-dynamic';

// O logótipo para fundos escuros, dentro da página, para se poder animar: o círculo desenha-se, o acento cai e o nome
// aparece
const logotipo = () =>
  ler('partilhado/marca/logotipo-escuro.svg')
    .replace('<svg ', '<svg class="logotipo" ')
    .replace('<path d="M64.06', '<path class="anel" pathLength="1" d="M64.06')
    .replace('<path d="M77.41', '<path class="acento" d="M77.41')
    .replace('<path transform="translate(102.72 0)"', '<path class="nome" transform="translate(102.72 0)"');

// O ecrã do site fechado (lib/publico/fechado.js e src/proxy.js): o nome, uma frase e o contacto, num só ecrã. Fica fora
// das pesquisas e de qualquer cache, para o site completo aparecer logo que se abre. As animações só correm uma vez, ao
// abrir (a luz do fundo continua, devagar), e ninguém as vê se o aparelho pedir menos movimento.
export function GET() {
  const { email } = configPrincipal();
  const html = `<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Consultório Aberto · Em breve</title>
<meta name="description" content="Sites para psicólogos. Em breve.">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#14352D">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icone.svg" type="image/svg+xml">
<style>
@font-face { font-family: 'Instrument Serif'; src: url('/recursos/partilhado/letras/instrument-serif.woff2') format('woff2'); font-display: swap; }
@font-face { font-family: 'Instrument Sans'; src: url('/recursos/partilhado/letras/instrument-sans.woff2') format('woff2'); font-weight: 400 700; font-display: swap; }
* { box-sizing: border-box; margin: 0; }
html, body { height: 100%; }
body {
  display: grid;
  min-height: 100%;
  place-items: center;
  padding: 32px 24px;
  background: #14352D;
  color: #F1ECE3;
  font: 18px/1.55 'Instrument Sans', system-ui, sans-serif;
  text-align: center;
  overflow: hidden;
}
/* A luz do fundo: uma mancha clara que anda devagar */
body::before {
  content: '';
  position: fixed;
  inset: -30vmax;
  z-index: -1;
  background: radial-gradient(circle at 50% 45%, rgba(242, 166, 90, 0.13), transparent 32vmax),
    radial-gradient(circle at 50% 55%, rgba(250, 247, 242, 0.06), transparent 45vmax);
  animation: luz 18s ease-in-out infinite alternate;
}
main { max-width: 34rem; }
.logotipo { display: block; width: min(260px, 70vw); height: auto; margin: 0 auto 40px; overflow: visible; }
.anel { stroke-dasharray: 1; stroke-dashoffset: 1; animation: desenhar 1.1s cubic-bezier(0.65, 0, 0.35, 1) 0.2s forwards; }
.acento { transform-box: fill-box; transform-origin: 50% 100%; opacity: 0; animation: cair 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 1.1s forwards; }
.nome { opacity: 0; animation: aparecer 0.9s ease-out 0.7s forwards; }
h1, main > p { opacity: 0; animation: subir 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
h1 { animation-delay: 1.3s; }
main > p:not(.contacto) { animation-delay: 1.5s; }
.contacto { animation-delay: 1.8s; }
.ponto { display: inline-block; animation: piscar 1.6s ease-in-out 2.6s infinite; }
@keyframes desenhar { to { stroke-dashoffset: 0; } }
@keyframes cair { from { opacity: 0; transform: translateY(-60%) scale(0.6); } to { opacity: 1; transform: none; } }
@keyframes aparecer { to { opacity: 1; } }
@keyframes subir { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
@keyframes piscar { 50% { opacity: 0.25; } }
@keyframes luz { from { transform: translate(-6vmax, -4vmax); } to { transform: translate(6vmax, 4vmax); } }
@media (prefers-reduced-motion: reduce) {
  *, *::before { animation: none !important; }
  .anel { stroke-dashoffset: 0; }
  .acento, .nome, h1, main > p { opacity: 1; }
}
h1 { margin-bottom: 16px; font: 400 clamp(36px, 8vw, 52px)/1.1 'Instrument Serif', Georgia, serif; }
p + p { margin-top: 12px; }
.contacto { margin-top: 32px; font-size: 16px; color: #D9D2C4; }
a { color: inherit; text-underline-offset: 0.2em; }
</style>
</head>
<body>
<main>
  ${logotipo()}
  <h1>Em breve<span class="ponto">.</span></h1>
  <p>Sites para psicólogos, prontos em poucos dias.</p>
  <p class="contacto">${email ? `<a href="mailto:${email}">${email}</a> · ` : ''}<a href="/privacidade">Privacidade</a></p>
</main>
</body>
</html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}
