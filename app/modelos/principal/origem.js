// Vai nas páginas do Consultório Aberto para profissionais: a principal, a calculadora e o /comecar (lib/origens.js troca o null).
// Conta a visita e de onde veio, sem cookies e sem nada que identifique quem visita.
// As ligações para a calculadora, para o teste do site, para o /comecar e de volta à página principal levam a origem (e o convite de um cliente
// ou de um colega da lista), para o pedido ou a inscrição saberem de onde vieram: vão no próprio endereço, sem guardar
// nada no browser.
(() => {
  const config = /*CONFIG*/ null;
  const corpo = JSON.stringify({ principal: config.pagina, de: config.de });
  if (!navigator.sendBeacon?.('/api/estatisticas', corpo)) {
    fetch('/api/estatisticas', { method: 'POST', body: corpo, keepalive: true }).catch(() => {});
  }

  const levar = { de: config.de, convite: config.convite, colega: config.colega };
  document.addEventListener(
    'click',
    (evento) => {
      const ligacao = evento.target.closest?.('a[href^="/comecar"], a[href^="/quanto-cobrar"], a[href^="/site-em-ordem"], a[href="/"], a[href^="/#"], a[href^="/?"]');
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
