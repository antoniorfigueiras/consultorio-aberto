// "Os desenhos" (index.html): quando os quatro exemplos não cabem lado a lado (no telemóvel e em janelas estreitas), a
// fila desliza para o lado. Com o dedo já desliza; aqui juntam-se as setas, os pontos (um por desenho, com o que está à
// vista) e o arrastar com o rato, e sai a barra do browser. Sem este script, a fila desliza na mesma, com a barra.
(() => {
  const lista = document.querySelector('[data-desenhos]');
  const controlo = document.querySelector('[data-desenhos-controlo]');
  if (!lista || !controlo) return;
  const itens = [...lista.children];
  const anterior = controlo.querySelector('[data-desenhos-anterior]');
  const seguinte = controlo.querySelector('[data-desenhos-seguinte]');
  const movimento = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  // Onde começa a fila à vista (a margem do encaixe conta)
  const inicio = () => lista.getBoundingClientRect().left + (parseFloat(getComputedStyle(lista).scrollPaddingLeft) || 0);
  // O desenho encostado ao início (no fim da fila, os últimos já não encostam: conta o último)
  const atual = () => {
    if (lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 2) return itens.length - 1;
    const onde = inicio();
    let melhor = 0;
    itens.forEach((item, i) => {
      if (Math.abs(item.getBoundingClientRect().left - onde) < Math.abs(itens[melhor].getBoundingClientRect().left - onde)) melhor = i;
    });
    return melhor;
  };
  const irPara = (i) => {
    const alvo = itens[Math.max(0, Math.min(itens.length - 1, i))];
    lista.scrollBy({ left: alvo.getBoundingClientRect().left - inicio(), behavior: movimento() });
  };

  // Um ponto por desenho, com o nome dele
  const pontos = itens.map((item, i) => {
    const ponto = document.createElement('button');
    ponto.type = 'button';
    ponto.className = 'desenhos__ponto';
    ponto.setAttribute('aria-label', item.querySelector('.desenho__nome')?.textContent ?? `Desenho ${i + 1}`);
    ponto.addEventListener('click', () => irPara(i));
    controlo.querySelector('.desenhos__pontos').append(ponto);
    return ponto;
  });

  const atualizar = () => {
    const cabe = lista.scrollWidth <= lista.clientWidth + 1;
    controlo.hidden = cabe;
    lista.classList.toggle('desenhos--a-deslizar', !cabe);
    if (cabe) return;
    const i = atual();
    pontos.forEach((ponto, n) => ponto.setAttribute('aria-current', String(n === i)));
    anterior.disabled = lista.scrollLeft <= 2;
    seguinte.disabled = lista.scrollLeft + lista.clientWidth >= lista.scrollWidth - 2;
  };
  anterior.addEventListener('click', () => irPara(atual() - 1));
  seguinte.addEventListener('click', () => irPara(atual() + 1));
  let quadro = 0;
  lista.addEventListener('scroll', () => {
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(atualizar);
  }, { passive: true });
  addEventListener('resize', atualizar);
  atualizar();

  // Arrastar com o rato: sem o encaixe enquanto se arrasta, e no fim encaixa no desenho mais perto. Um arrasto não abre
  // o exemplo (o clique que vem a seguir é ignorado), e as imagens não se arrastam para fora.
  let arrasto = null;
  const ignorarClique = (evento) => {
    evento.preventDefault();
    evento.stopPropagation();
  };
  lista.addEventListener('dragstart', (evento) => evento.preventDefault());
  lista.addEventListener('pointerdown', (evento) => {
    if (evento.pointerType !== 'mouse' || evento.button !== 0 || controlo.hidden) return;
    arrasto = { x: evento.clientX, comeco: lista.scrollLeft, mexeu: false };
  });
  addEventListener('pointermove', (evento) => {
    if (!arrasto) return;
    const deslocacao = evento.clientX - arrasto.x;
    if (!arrasto.mexeu && Math.abs(deslocacao) < 6) return;
    if (!arrasto.mexeu) {
      arrasto.mexeu = true;
      lista.classList.add('desenhos--a-arrastar');
    }
    lista.scrollLeft = arrasto.comeco - deslocacao;
  });
  addEventListener('pointerup', () => {
    if (!arrasto) return;
    const { mexeu } = arrasto;
    arrasto = null;
    if (!mexeu) return;
    lista.classList.remove('desenhos--a-arrastar');
    irPara(atual());
    lista.addEventListener('click', ignorarClique, { capture: true, once: true });
    setTimeout(() => lista.removeEventListener('click', ignorarClique, { capture: true }), 100);
  });
})();
