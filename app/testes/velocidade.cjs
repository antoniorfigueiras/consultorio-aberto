// npm run test:velocidade: abre os sites completos (testes/sitesCompletos.cjs) nas quatro famílias num browser sem
// janela, como um telemóvel de 390 px (com o dobro dos pixéis) com 4G lento (150 ms de latência, 1,6 Mbit/s, como o
// Lighthouse) e o processador 4 vezes mais lento, e mede o LCP (quando aparece o conteúdo principal: até 2,5 s) e o CLS
// (quanto a página salta enquanto carrega: até 0,05), os limites de pesquisa/08. Sem cache, como numa primeira visita.
// Precisa do Edge ou do Chrome e da última compilação do npm test.
const path = require('node:path');
const { APP, BASE, arrancarApp, esperar, executar, verificar } = require('./ajudas.cjs');
const { FAMILIAS, prepararSitesCompletos, publicarEm } = require('./sitesCompletos.cjs');
const { abrirNavegador } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

const LIMITES = { lcp: 2500, cls: 0.05 };

// O LCP e o CLS da página aberta, pelos registos do próprio browser
const MEDIR = `new Promise((fim) => {
  let lcp = 0;
  let cls = 0;
  new PerformanceObserver((lista) => { for (const registo of lista.getEntries()) lcp = registo.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((lista) => { for (const registo of lista.getEntries()) if (!registo.hadRecentInput) cls += registo.value; }).observe({ type: 'layout-shift', buffered: true });
  setTimeout(() => fim({ lcp: Math.round(lcp), cls: Math.round(cls * 1000) / 1000 }), 300);
})`;

executar(async () => {
  const app = await arrancarApp();
  let navegador;
  try {
    const { admin, base, casos } = await prepararSitesCompletos(app);
    navegador = await abrirNavegador({ porta: 9342 });
    await navegador.pedir('Network.enable');
    await navegador.pedir('Network.setCacheDisabled', { cacheDisabled: true });
    await navegador.pedir('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await navegador.pedir('Emulation.setCPUThrottlingRate', { rate: 4 });
    await navegador.pedir('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    for (const caso of casos) {
      for (const familia of FAMILIAS) {
        const cliente = await publicarEm(admin, base, caso, familia);
        await navegador.pedir('Page.navigate', { url: 'about:blank' });
        await esperar(200);
        await navegador.pedir('Page.navigate', { url: `${BASE}/sites/${cliente.slug}/` });
        for (let i = 0; i < 200 && (await navegador.avaliar('document.readyState')) !== 'complete'; i++) await esperar(100);
        await esperar(1500);
        const { lcp, cls } = await navegador.avaliar(MEDIR);
        verificar(`${familia}, ${caso.descricao}: rápido e sem saltos`, lcp > 0 && lcp <= LIMITES.lcp && cls <= LIMITES.cls, `LCP ${(lcp / 1000).toFixed(2)} s (até 2,5), CLS ${cls} (até 0,05)`);
      }
    }
    base.fechar();
  } finally {
    await navegador?.fechar();
    await app.parar();
  }
});
