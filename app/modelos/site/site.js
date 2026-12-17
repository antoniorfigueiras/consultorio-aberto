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
  // As próximas horas do primeiro ecrã (familias/comuns.js, atalhoDaHora) saem quando passam, como as da secção; um toque
  // numa pede a mesma hora da secção (as perguntas em 3 toques, ou o WhatsApp), e as estatísticas contam-na lá
  for (const atalho of document.querySelectorAll('[data-atalho]')) {
    if (atalho.dataset.atalho <= momento) (atalho.closest('li') ?? atalho).remove();
  }
  document.addEventListener('click', (evento) => {
    const atalho = evento.target.closest('a[data-atalho]');
    const hora = atalho && [...document.querySelectorAll('[data-quando]')].find((li) => li.dataset.quando === atalho.dataset.atalho && li.dataset.quem === atalho.dataset.atalhoQuem);
    if (!hora) return;
    evento.preventDefault();
    hora.querySelector('a').click();
  });

  // Quem já não tem horas (passaram) deixa de ter a ligação para elas, na equipa
  for (const ligacao of document.querySelectorAll('[data-ver-horas]')) {
    if (![...document.querySelectorAll('[data-quando]')].some((hora) => hora.dataset.quem === ligacao.dataset.verHoras)) ligacao.parentElement.remove();
  }

  // Numa clínica, «Com quem?» (familias/comuns.js, escolhaDeQuem): «O mais cedo possível» mostra as primeiras 8 horas de
  // todos, e cada pessoa as suas (até 8). Quem já não tem horas (passaram) sai da escolha; com uma pessoa só, não há escolha.
  const comQuem = document.querySelector('[data-com-quem]');
  if (comQuem) {
    const horas = [...document.querySelectorAll('[data-quando]')];
    const mostrar = (quem) => {
      let vistas = 0;
      for (const hora of horas) {
        const ver = (!quem || hora.dataset.quem === quem) && vistas < 8;
        hora.hidden = !ver;
        if (ver) vistas++;
      }
      for (const botao of comQuem.querySelectorAll('[data-quem-escolha]')) botao.setAttribute('aria-pressed', String(botao.dataset.quemEscolha === quem));
    };
    for (const botao of comQuem.querySelectorAll('[data-quem-escolha]')) {
      if (botao.dataset.quemEscolha && !horas.some((hora) => hora.dataset.quem === botao.dataset.quemEscolha)) botao.remove();
    }
    if (comQuem.querySelectorAll('[data-quem-escolha]').length > 2) {
      comQuem.hidden = false;
      comQuem.addEventListener('click', (evento) => {
        const botao = evento.target.closest('[data-quem-escolha]');
        if (botao) mostrar(botao.dataset.quemEscolha);
      });
      // «Ver horas livres», na equipa (familias/comuns.js, ligacaoDasHoras): a ligação desce aos horários, e aqui escolhe-se a pessoa
      document.addEventListener('click', (evento) => {
        const ligacao = evento.target.closest('a[data-ver-horas]');
        if (ligacao) mostrar(ligacao.dataset.verHoras);
      });
    }
    mostrar('');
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
  // Numa hora livre, a caixa pergunta só se é a primeira consulta e para quem (o dia, a hora, o sítio e com quem já
  // estão escolhidos), e a mensagem é a da hora com as respostas. A hora só fica pedida quando o WhatsApp abre.
  const pedido = document.getElementById('pedido');
  if (pedido && typeof pedido.showModal === 'function') {
    const formulario = pedido.querySelector('form');
    const titulo = pedido.querySelector('#t-pedido');
    const intro = pedido.querySelector('.pedido__intro');
    const escrever = pedido.querySelector('.pedido__escrever');
    const original = { titulo: titulo.textContent, intro: intro.textContent };
    let hora = null;
    let servico = '';
    const abrirComHora = (escolhida, nomeDoServico = '') => {
      hora = escolhida;
      servico = nomeDoServico;
      for (const pergunta of formulario.querySelectorAll('.pedido__pergunta')) {
        pergunta.hidden = Boolean(hora) && !['primeira', 'para'].includes(pergunta.querySelector('input')?.name);
      }
      titulo.textContent = hora ? 'Pedir esta hora' : servico || original.titulo;
      intro.textContent = hora ? `${hora.dataset.resumo}. Mais uns toques e o WhatsApp abre com a mensagem pronta a enviar.` : original.intro;
      pedido.showModal();
    };
    // Abrir o WhatsApp com a hora: conta como a hora pedida (sai do site enquanto o profissional responde, lib/agenda/pedidas.js)
    const abrirWhatsappDaHora = (mensagem) => {
      const ligacao = hora.querySelector('a[data-contacto="horario"]').href;
      enviar({ tipo: 'horario', quando: hora.dataset.quando, quem: hora.dataset.quem });
      pedido.close();
      // Os espaços como %20 (e não como +), como nas outras mensagens
      location.href = mensagem ? `${ligacao.split('?')[0]}?text=${encodeURIComponent(mensagem)}` : ligacao;
    };
    document.addEventListener('click', (evento) => {
      const ligacao = evento.target.closest('a[data-contacto="whatsapp"], a[data-contacto="horario"]');
      if (!ligacao || pedido.contains(ligacao)) return;
      // Uma hora sem o resumo (de um site publicado antes) abre logo o WhatsApp, como antes
      const escolhida = ligacao.dataset.contacto === 'horario' ? ligacao.closest('[data-resumo]') : null;
      if (ligacao.dataset.contacto === 'horario' && !escolhida) return;
      evento.preventDefault();
      // A abertura das perguntas ainda não é um contacto: as estatísticas contam-no ao abrir o WhatsApp
      evento.stopImmediatePropagation();
      // Um botão de uma consulta (a família Índice) leva o nome dela para a caixa e para a mensagem
      abrirComHora(escolhida, ligacao.dataset.servico);
    });
    pedido.querySelector('[data-fechar]').addEventListener('click', () => pedido.close());
    // Um toque fora da caixa fecha-a
    pedido.addEventListener('click', (evento) => {
      if (evento.target === pedido) pedido.close();
    });
    // «Prefiro escrever a mensagem», numa hora: o WhatsApp abre com a mensagem da hora, para a pessoa a mudar
    escrever.addEventListener('click', (evento) => {
      if (!hora) return;
      evento.preventDefault();
      evento.stopPropagation();
      abrirWhatsappDaHora('');
    });
    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const frase = (nome) => formulario.querySelector(`input[name="${nome}"]:checked`)?.dataset.frase ?? '';
      if (hora) {
        const respostas = [frase('primeira'), frase('para')].filter(Boolean).join(', ');
        const daHora = new URL(hora.querySelector('a[data-contacto="horario"]').href).searchParams.get('text') ?? '';
        abrirWhatsappDaHora(`${daHora}${respostas ? ` Seria ${respostas}.` : ''}`);
        return;
      }
      const consulta = frase('primeira') || formulario.dataset.uma || 'uma consulta';
      const detalhes = ['com', 'para', 'onde'].map(frase).filter(Boolean);
      const mensagem = `${formulario.dataset.ola} ${consulta}${servico ? ` (${servico})` : ''}${detalhes.length ? `, ${detalhes.join(', ')}` : ''}.${frase('horas') ? ` ${frase('horas')}` : ''}`;
      enviar({ tipo: 'whatsapp' });
      pedido.close();
      location.href = `https://wa.me/${formulario.dataset.whatsapp}?text=${encodeURIComponent(mensagem)}`;
    });
  }

  // No telemóvel, a barra de marcar (pagina.js, barraMovel) só entra quando o botão principal da abertura sai do ecrã:
  // os dois juntos repetiam-se. Sem este script, a barra fica sempre, como antes.
  const barra = document.querySelector('.barra-movel:not([data-sempre])');
  const doTopo = document.querySelector('#inicio [data-contacto]');
  if (barra && doTopo && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entrada]) => barra.classList.toggle('barra-movel--escondida', entrada.isIntersecting)).observe(doTopo);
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
