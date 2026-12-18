// O movimento da página principal antes de abrir (pre-lancamento.html, 18/12/2026; pesquisa/19, secção 10). Só onde
// explica alguma coisa, e sem bibliotecas:
// - a montra dos exemplos: tocar numa pessoa troca o site do computador e do telemóvel, e o endereço (a passagem de
//   300 ms está no CSS);
// - o percurso dos oito passos: a linha ao lado vai-se pintando ao descer, e cada passo acende quando ela lá chega.
// Com «reduzir movimento», ou sem este script, a linha fica toda pintada e a montra mostra o primeiro exemplo.
(() => {
  // ---------- A montra ----------
  const montra = document.querySelector('[data-montra]');
  if (montra) {
    const pessoas = [...montra.querySelectorAll('[data-montra-exemplo]')];
    const imagens = [...montra.querySelectorAll('[data-montra-imagem]')];
    const ligacoes = [...montra.querySelectorAll('[data-montra-ligacao]')];
    const legenda = montra.querySelector('[data-montra-legenda]');
    const quem = montra.querySelector('[data-montra-quem]');
    const enderecos = [...montra.querySelectorAll('[data-montra-endereco]')];

    const escolher = (botao, { focar = false } = {}) => {
      const exemplo = botao.dataset.montraExemplo;
      for (const pessoa of pessoas) pessoa.setAttribute('aria-pressed', String(pessoa === botao));
      for (const imagem of imagens) {
        const esta = imagem.dataset.montraImagem === exemplo;
        // As imagens da pessoa escolhida descarregam já, mesmo antes de a montra estar à vista
        if (esta) imagem.loading = 'eager';
        imagem.classList.toggle('montra__imagem--ativa', esta);
      }
      for (const ligacao of ligacoes) ligacao.href = `/exemplos/${exemplo}`;
      if (legenda) legenda.textContent = botao.dataset.montraNota;
      if (quem) quem.textContent = botao.dataset.montraDe;
      for (const endereco of enderecos) endereco.textContent = exemplo;
      // No telemóvel, os nomes deslizam para o lado: o escolhido fica à vista
      botao.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      if (focar) botao.focus();
    };

    montra.addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-montra-exemplo]');
      if (botao) escolher(botao);
    });
    // Com o teclado, as setas passam de uma pessoa para a seguinte
    montra.addEventListener('keydown', (evento) => {
      const i = pessoas.indexOf(evento.target);
      if (i < 0) return;
      const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[evento.key];
      if (!passo) return;
      evento.preventDefault();
      escolher(pessoas[(i + passo + pessoas.length) % pessoas.length], { focar: true });
    });
    // As outras imagens descarregam quando a montra se aproxima, para a troca ser logo
    if ('IntersectionObserver' in window) {
      const vigia = new IntersectionObserver(([entrada]) => {
        if (!entrada.isIntersecting) return;
        for (const imagem of imagens) imagem.loading = 'eager';
        vigia.disconnect();
      }, { rootMargin: '400px 0px' });
      vigia.observe(montra);
    }
  }

  // ---------- O percurso dos oito passos ----------
  const percurso = document.querySelector('[data-percurso]');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  if (percurso && !quieto.matches) {
    const passos = [...percurso.children];
    let pedido = 0;
    const pintar = () => {
      pedido = 0;
      // A linha chega até um pouco abaixo do meio do ecrã
      const ate = innerHeight * 0.62 - percurso.getBoundingClientRect().top;
      for (const passo of passos) passo.classList.toggle('ordem__passo--feito', passo.offsetTop + 14 <= ate);
    };
    const pedir = () => {
      if (!pedido) pedido = requestAnimationFrame(pintar);
    };
    percurso.classList.add('ordem--viva');
    pintar();
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    // Se a pessoa ligar o «reduzir movimento» com a página aberta, fica tudo pintado
    quieto.addEventListener?.('change', () => {
      percurso.classList.remove('ordem--viva');
      removeEventListener('scroll', pedir);
    });
  }
})();
