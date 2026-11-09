// A comparação da página principal (index.html, #comparar), no telemóvel: cada linha é um cartão e as oito passavam dos
// 2.000 px. Ficam as três primeiras (o prazo, o preço e quando se paga) e um botão para as outras. No computador, a tabela
// vê-se toda e o botão não aparece (estilos.css). Sem este script, vê-se tudo, como antes.
(() => {
  const caixa = document.querySelector('.comparar');
  const linhas = caixa?.querySelectorAll('tbody tr');
  if (!caixa || !linhas || linhas.length <= 4) return;

  const corpo = caixa.querySelector('tbody');
  corpo.id ||= 'comparar-linhas';
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao botao--secundario comparar__mais';
  botao.setAttribute('aria-controls', corpo.id);
  const mostrar = (toda) => {
    caixa.classList.toggle('comparar--curta', !toda);
    botao.setAttribute('aria-expanded', String(toda));
    botao.textContent = toda ? 'Ver menos' : `Ver a comparação toda (mais ${linhas.length - 3})`;
  };
  botao.addEventListener('click', () => {
    const toda = caixa.classList.contains('comparar--curta');
    mostrar(toda);
    // Ao fechar, as linhas de cima saem e a página encolhe: o botão volta a ficar à vista, para não se perder o sítio
    if (!toda) botao.scrollIntoView({ block: 'center' });
  });
  caixa.after(botao);
  mostrar(false);
})();
