// O menu do cabeçalho do Consultório Aberto (o HTML vem de lib/cabecalho.js, o estilo de cabecalho.css). Ao abrir, junta
// as secções da página: os elementos com um id e data-seccao="<nome>", lidos nesse momento, porque há secções que só
// aparecem com certas respostas (por exemplo, "E nos próximos anos?" na calculadora), e marca aquela onde se está.
// Escolher uma secção desliza até ela (abre-a, se estiver fechada) e passa-lhe o foco. O menu fecha ao escolher, com um
// toque fora dele ou com o Esc. Sem JavaScript, o menu abre na mesma, sem as secções.
(() => {
  const menu = document.querySelector('.topo__menu');
  if (!menu) return;
  const lista = menu.querySelector('.topo__menu-seccoes');
  // Abaixo desta distância do topo do ecrã (px), a secção conta como a que se está a ver
  const TOPO = 120;
  const SETA =
    '<svg class="topo__menu-seta" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function juntarSeccoes() {
    const seccoes = [...document.querySelectorAll('[data-seccao][id]')].filter((elemento) => elemento.getClientRects().length);
    let agora = null;
    for (const elemento of seccoes) if (elemento.getBoundingClientRect().top <= TOPO) agora = elemento;
    lista.replaceChildren(
      ...seccoes.map((elemento, indice) => {
        const item = document.createElement('li');
        const ligacao = document.createElement('a');
        ligacao.href = `#${elemento.id}`;
        if (elemento === agora) ligacao.setAttribute('aria-current', 'location');
        const numero = document.createElement('span');
        numero.className = 'topo__menu-numero';
        numero.setAttribute('aria-hidden', 'true');
        numero.textContent = String(indice + 1).padStart(2, '0');
        const nome = document.createElement('span');
        nome.className = 'topo__menu-nome';
        nome.textContent = elemento.dataset.seccao;
        ligacao.append(numero, nome);
        ligacao.insertAdjacentHTML('beforeend', SETA);
        item.append(ligacao);
        return item;
      }),
    );
    lista.hidden = !seccoes.length;
  }

  // Antes de abrir (o clique no botão vem antes de o <details> abrir), para não se ver a lista a mudar
  menu.querySelector('summary').addEventListener('click', () => {
    if (!menu.open) juntarSeccoes();
  });

  menu.addEventListener('click', (evento) => {
    const ligacao = evento.target.closest('a');
    if (!ligacao) return;
    menu.open = false;
    const destino = ligacao.getAttribute('href');
    const alvo = destino.startsWith('#') && document.getElementById(destino.slice(1));
    if (!alvo) return;
    evento.preventDefault();
    if (alvo.tagName === 'DETAILS') alvo.open = true;
    const semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    alvo.scrollIntoView({ behavior: semAnimacao ? 'auto' : 'smooth', block: 'start' });
    if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
    alvo.focus({ preventScroll: true });
    history.replaceState(null, '', destino);
  });

  document.addEventListener('click', (evento) => {
    if (menu.open && !menu.contains(evento.target)) menu.open = false;
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });
})();
