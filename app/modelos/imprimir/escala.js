// No ecrã, os cartões e o cartaz mostram-se como vão sair no papel, encolhidos para caber na largura (lib/imprimir.js).
// Sem isto, no telemóvel o cartaz reorganizava-se com a letra do papel (os 30 pontos que a ERS pede) e ficava enorme.
// Na impressão, o tamanho é sempre o real (imprimir.css).
(() => {
  const pecas = document.querySelectorAll('.folha, .cartao-grafica');
  const ajustar = () => {
    // A largura da área das folhas, menos o espaço dos lados (.folhas tem 12 px de cada lado)
    const livre = document.documentElement.clientWidth - 24;
    for (const peca of pecas) {
      peca.style.zoom = '';
      peca.style.zoom = String(Math.min(1, livre / peca.offsetWidth));
    }
  };
  ajustar();
  addEventListener('resize', ajustar);
})();
