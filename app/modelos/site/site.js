// Vai dentro de cada página dos sites (modelo.js troca o null da linha da configuração).
// O site é estático: o que depende do dia (o aviso, os horários livres) acerta-se no browser de quem o abre.
// Com o endereço das estatísticas, conta a visita e os toques nos contactos: sem cookies e sem nada que identifique quem visita.
(() => {
  const config = /*CONFIG*/ null;
  const dois = (numero) => String(numero).padStart(2, '0');
  const agora = new Date();
  const hoje = `${agora.getFullYear()}-${dois(agora.getMonth() + 1)}-${dois(agora.getDate())}`;
  const momento = `${hoje}T${dois(agora.getHours())}:${dois(agora.getMinutes())}`;

  for (const aviso of document.querySelectorAll('[data-ate]')) {
    aviso.hidden = !((aviso.dataset.de || '') <= hoje && hoje <= aviso.dataset.ate);
  }
  for (const horario of document.querySelectorAll('[data-quando]')) {
    if (horario.dataset.quando <= momento) horario.remove();
  }
  if (!document.querySelector('[data-quando]')) {
    for (const parte of document.querySelectorAll('[data-com-horarios]')) parte.hidden = true;
  }

  const enviar = (dados) => {
    if (!config.estatisticas) return;
    const corpo = JSON.stringify({ site: config.site, ...dados });
    if (!navigator.sendBeacon?.(config.estatisticas, corpo)) {
      fetch(config.estatisticas, { method: 'POST', body: corpo, keepalive: true, mode: 'no-cors' }).catch(() => {});
    }
  };

  // O pedido de marcação em 3 toques (modelo.js, pedidoDeMarcacaoHtml): os botões que abrem o WhatsApp abrem antes
  // umas perguntas, e o WhatsApp abre com a mensagem escrita a partir das respostas. Tudo neste telemóvel: as respostas
  // não vão para lado nenhum, e as estatísticas só contam o toque, quando o WhatsApp abre. Sem <dialog>, os botões
  // abrem logo o WhatsApp, como antes.
  const pedido = document.getElementById('pedido');
  if (pedido && typeof pedido.showModal === 'function') {
    const formulario = pedido.querySelector('form');
    document.addEventListener('click', (evento) => {
      const ligacao = evento.target.closest('a[data-contacto="whatsapp"]');
      if (!ligacao || pedido.contains(ligacao)) return;
      evento.preventDefault();
      // A abertura das perguntas ainda não é um contacto: as estatísticas contam-no ao abrir o WhatsApp
      evento.stopImmediatePropagation();
      pedido.showModal();
    });
    pedido.querySelector('[data-fechar]').addEventListener('click', () => pedido.close());
    // Um toque fora da caixa fecha-a
    pedido.addEventListener('click', (evento) => {
      if (evento.target === pedido) pedido.close();
    });
    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const frase = (nome) => formulario.querySelector(`input[name="${nome}"]:checked`)?.dataset.frase ?? '';
      const consulta = frase('primeira') || 'uma consulta';
      const detalhes = ['com', 'para', 'onde'].map(frase).filter(Boolean);
      const mensagem = `${formulario.dataset.ola} ${consulta}${detalhes.length ? `, ${detalhes.join(', ')}` : ''}.${frase('horas') ? ` ${frase('horas')}` : ''}`;
      enviar({ tipo: 'whatsapp' });
      pedido.close();
      location.href = `https://wa.me/${formulario.dataset.whatsapp}?text=${encodeURIComponent(mensagem)}`;
    });
  }

  if (!config.estatisticas) return;

  // De onde veio a visita: só o domínio e a primeira parte do caminho (por exemplo, consultorioaberto.pt/psicologos).
  // As ligações nossas para o site levam ?de= (o Google Maps, o diretório, a rede, a página principal): contam por aí,
  // e o ?de= sai do endereço, para não ir parar a links partilhados.
  // Sem domínio próprio, o site vive em consultorioaberto.pt/<endereço>/: só as páginas daí para baixo são do próprio site.
  const raiz = [`/${config.site}/`, `/sites/${config.site}/`].find((inicio) => location.pathname.startsWith(inicio)) ?? '/';
  let de = '';
  const endereco = new URL(location.href);
  const marcada = endereco.searchParams.get('de');
  if (['maps', 'diretorio', 'rede', 'principal'].includes(marcada)) {
    de = marcada;
    endereco.searchParams.delete('de');
    history.replaceState(history.state, '', endereco.pathname + endereco.search + endereco.hash);
  } else {
    try {
      const anterior = new URL(document.referrer);
      de =
        anterior.hostname === location.hostname && anterior.pathname.startsWith(raiz)
          ? 'interno'
          : `${anterior.hostname}/${anterior.pathname.split('/')[1]}`;
    } catch {}
  }

  enviar(config.texto ? { tipo: 'texto', texto: config.texto, de } : { tipo: 'visita', de });
  // Numa hora livre, vai também a hora e de quem é: sai do site enquanto o profissional responde (lib/pedidas.js)
  document.addEventListener('click', (evento) => {
    const ligacao = evento.target.closest('[data-contacto]');
    if (!ligacao) return;
    const hora = ligacao.dataset.contacto === 'horario' ? ligacao.closest('[data-quando]') : null;
    enviar(hora ? { tipo: 'horario', quando: hora.dataset.quando, quem: hora.dataset.quem } : { tipo: ligacao.dataset.contacto });
  });
})();
