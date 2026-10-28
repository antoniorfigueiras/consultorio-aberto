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

  if (!config.estatisticas) return;
  const enviar = (dados) => {
    const corpo = JSON.stringify({ site: config.site, ...dados });
    if (!navigator.sendBeacon?.(config.estatisticas, corpo)) {
      fetch(config.estatisticas, { method: 'POST', body: corpo, keepalive: true, mode: 'no-cors' }).catch(() => {});
    }
  };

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
  document.addEventListener('click', (evento) => {
    const ligacao = evento.target.closest('[data-contacto]');
    if (ligacao) enviar({ tipo: ligacao.dataset.contacto });
  });
})();
