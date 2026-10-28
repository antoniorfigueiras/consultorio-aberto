// Vai nas páginas do Consultório Aberto para psicólogos: a principal, a calculadora e o /comecar (lib/origens.js troca o null).
// Conta a visita e de onde veio, sem cookies e sem nada que identifique quem visita.
// As ligações para a calculadora e para o /comecar levam a origem (e o convite), para o pedido saber de onde veio:
// vão no próprio endereço, sem guardar nada no browser.
(() => {
  const config = /*CONFIG*/ null;
  const corpo = JSON.stringify({ principal: config.pagina, de: config.de });
  if (!navigator.sendBeacon?.('/api/estatisticas', corpo)) {
    fetch('/api/estatisticas', { method: 'POST', body: corpo, keepalive: true }).catch(() => {});
  }

  const levar = { de: config.de, convite: config.convite };
  document.addEventListener(
    'click',
    (evento) => {
      const ligacao = evento.target.closest?.('a[href^="/comecar"], a[href^="/quanto-cobrar"]');
      if (!ligacao) return;
      const destino = new URL(ligacao.href);
      for (const [chave, valor] of Object.entries(levar)) {
        if (valor && !destino.searchParams.has(chave)) destino.searchParams.set(chave, valor);
      }
      ligacao.href = destino.pathname + destino.search + destino.hash;
    },
    true,
  );
})();
