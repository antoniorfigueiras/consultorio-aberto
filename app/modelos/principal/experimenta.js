// A secção "Experimenta" da página principal (lib/experimenta.js): quem visita escreve o nome e vê-o virar site em
// três propostas feitas para si (pedidas a /api/experimenta enquanto escreve), cada uma com a miniatura do primeiro ecrã;
// escolhe uma e vê o site a sério a mudar num telemóvel (no telemóvel a sério, onde o telemóvel desenhado não cabe,
// tocar numa proposta abre o site em ecrã inteiro). É o mesmo site do /comecar (/api/pre-visualizar-pedido), com
// respostas de exemplo para o resto e as fotografias do consultório do site de exemplo. O site entra no quadro sem o
// recarregar, e o que mudou brilha um instante, como no /comecar (componentes/AssistentePedido.js, morfar e
// atualizarQuadro); outra família (outras folhas de estilo) recarrega-o. "Continuar" leva ao /comecar com o nome e a
// proposta já escolhidos: ficam no browser, como as respostas do /comecar, e não vão no endereço.
(() => {
  const seccao = document.querySelector('[data-experimenta]');
  if (!seccao) return;
  const formulario = seccao.querySelector('form');
  const campoNome = formulario.elements.nome;
  const quadro = seccao.querySelector('.experimenta__ecra iframe');
  const ecra = seccao.querySelector('.experimenta__ecra');
  const endereco = seccao.querySelector('[data-endereco]');
  // O «Continuar o meu site» por baixo das propostas e o do site em ecrã inteiro
  const continuares = [...seccao.querySelectorAll('[data-continuar]')];
  const continuar = continuares[0];
  // No telemóvel (como no estilos.css): sem o telemóvel desenhado, e as propostas abrem o site em ecrã inteiro
  const noTelemovel = window.matchMedia('(max-width: 699.98px)');
  const movimento = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const caixaDasPropostas = seccao.querySelector('[data-propostas]');
  const outras = seccao.querySelector('[data-outras]');
  const CHAVE = 'consultorio-aberto:pedido';
  const NOME_DO_EXEMPLO = 'Inês Exemplo';
  const LARGURA_DO_SITE = 390;
  // O resto do site, como no site de exemplo. O título e o texto sobre a pessoa servem para qualquer nome.
  const RESTO = {
    tipo: 'individual',
    titulo: 'Psicologia clínica',
    cedula: '00000',
    onde: 'ambos',
    cidade: 'Braga',
    paraQuem: ['Adultos'],
    areas: ['Ansiedade', 'Stress e burnout', 'Autoestima'],
    duracao: '50',
    preco: '55',
    telefone: '+351 900 000 000',
    mesmoWhatsapp: true,
    email: 'ola@example.com',
    vagas: 'sim',
    rede: 'sim',
    sobre: 'Acompanho adultos em momentos de ansiedade, stress e mudança, em Braga e online, por videochamada.',
  };

  const nomeEscrito = () => campoNome.value.replace(/\s+/g, ' ').trim();
  const cartoes = () => [...caixaDasPropostas.querySelectorAll('.experimenta__proposta')];
  // A proposta escolhida (a posição dela) e a ronda de "Outras três"
  let escolhida = 0;
  let ronda = 0;
  // O aspeto escolhido: a identidade da proposta (lib/sites/identidade/), que o cartão já traz feita
  const identidade = () => {
    try {
      return JSON.parse(cartoes()[escolhida]?.dataset.identidade ?? 'null');
    } catch {
      return null;
    }
  };
  // As respostas do site de uma proposta (as do telemóvel são as da escolhida)
  const respostasDe = (escolha) => ({ ...RESTO, nome: nomeEscrito() || NOME_DO_EXEMPLO, ...(escolha ? { identidade: escolha } : {}) });
  const respostas = () => respostasDe(identidade());

  // O site de umas respostas pede-se uma vez só: a miniatura da escolhida e o telemóvel usam o mesmo, e voltar a uma
  // proposta já vista é logo. Guardam-se os últimos 30.
  const sites = new Map();
  const siteDe = (respostasDoSite) => {
    const chave = JSON.stringify(respostasDoSite);
    if (!sites.has(chave)) {
      if (sites.size >= 30) sites.delete(sites.keys().next().value);
      const pedido = fetch('/api/pre-visualizar-pedido', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ respostas: respostasDoSite, fotografiasDoExemplo: true }),
      }).then((resposta) => (resposta.ok ? resposta.text() : Promise.reject(new Error(`pré-visualização: ${resposta.status}`))));
      // Um pedido que falhou não fica guardado: tenta-se outra vez na próxima
      pedido.catch(() => sites.delete(chave));
      sites.set(chave, pedido);
    }
    return sites.get(chave);
  };

  // O endereço do site em consultorioaberto.pt, como o painel o cria (gerarSlug, em lib/bd.js)
  const enderecoDe = (nome) => {
    const slug = nome
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50);
    return `consultorioaberto.pt/${slug || 'o-teu-nome'}`;
  };

  const ESTILO_DO_QUADRO = `
.previa-mudou { outline: 3px solid rgba(242, 166, 90, 0); outline-offset: 4px; animation: previa-mudou 1.6s ease-out; }
@keyframes previa-mudou { from { outline-color: rgba(242, 166, 90, 0.95); } to { outline-color: rgba(242, 166, 90, 0); } }
@media (prefers-reduced-motion: reduce) { .previa-mudou { animation: none; } }
`;

  // Passa "antigo" a ser igual a "novo", mexendo só no que mudou; as secções (com id) encontram-se pelo id
  const morfar = (antigo, novo, mudados) => {
    if (antigo.nodeType !== 1) {
      if (antigo.nodeValue !== novo.nodeValue) {
        antigo.nodeValue = novo.nodeValue;
        if (antigo.nodeType === 3 && novo.nodeValue.trim()) mudados.add(antigo.parentElement);
      }
      return;
    }
    for (const { name } of [...antigo.attributes]) if (!novo.hasAttribute(name)) antigo.removeAttribute(name);
    for (const { name, value } of [...novo.attributes]) {
      if (antigo.getAttribute(name) === value) continue;
      antigo.setAttribute(name, value);
      if (name === 'src' || name === 'srcset') mudados.add(antigo);
    }
    const porId = new Map();
    for (const filho of antigo.children) if (filho.id) porId.set(filho.id, filho);
    let cursor = antigo.firstChild;
    for (const filhoNovo of [...novo.childNodes]) {
      let par = null;
      if (filhoNovo.nodeType === 1 && filhoNovo.id) par = porId.get(filhoNovo.id) ?? null;
      else if (cursor && cursor.nodeName === filhoNovo.nodeName && !(cursor.nodeType === 1 && cursor.id)) par = cursor;
      if (par) {
        if (par === cursor) cursor = cursor.nextSibling;
        else antigo.insertBefore(par, cursor);
        morfar(par, filhoNovo, mudados);
      } else {
        const importado = antigo.ownerDocument.importNode(filhoNovo, true);
        antigo.insertBefore(importado, cursor);
        if (importado.nodeType === 1) mudados.add(importado);
        else if (importado.nodeType === 3 && importado.nodeValue.trim()) mudados.add(antigo);
      }
    }
    while (cursor) {
      const seguinte = cursor.nextSibling;
      cursor.remove();
      cursor = seguinte;
    }
  };

  // O site novo entra no quadro sem o recarregar (no telemóvel, com o que mudou a brilhar; nas miniaturas, não)
  const atualizarQuadro = (alvo, html, brilhar = false) => {
    const documento = alvo.contentDocument;
    if (!documento?.body || alvo.dataset.pronto !== 'sim') return false;
    const novo = new DOMParser().parseFromString(html, 'text/html');
    // Outra família (outras folhas de estilo): carrega-se do zero. A cor (o <style id="identidade">) troca-se aqui.
    const folhas = (doc) => [...doc.querySelectorAll('link[rel="stylesheet"]')].map((ligacao) => ligacao.getAttribute('href')).join('|');
    if (folhas(documento) !== folhas(novo)) return false;
    const coresAgora = documento.getElementById('identidade');
    const coresNovas = novo.getElementById('identidade');
    if (coresAgora && coresNovas && coresAgora.textContent !== coresNovas.textContent) coresAgora.textContent = coresNovas.textContent;
    const raiz = documento.documentElement;
    for (const { name } of [...raiz.attributes]) if (!novo.documentElement.hasAttribute(name)) raiz.removeAttribute(name);
    for (const { name, value } of [...novo.documentElement.attributes]) if (raiz.getAttribute(name) !== value) raiz.setAttribute(name, value);
    const mudados = new Set();
    morfar(documento.body, novo.body, mudados);
    if (brilhar && mudados.size <= 8) {
      for (const elemento of mudados) {
        if (!elemento?.classList || elemento === documento.body) continue;
        elemento.classList.remove('previa-mudou');
        void elemento.offsetWidth;
        elemento.classList.add('previa-mudou');
        elemento.addEventListener('animationend', () => elemento.classList.remove('previa-mudou'), { once: true });
      }
    }
    return true;
  };

  quadro.addEventListener('load', () => {
    const documento = quadro.contentDocument;
    // O quadro vazio do início também "carrega": só conta quando já tem o site
    if (!documento?.querySelector('link[rel="stylesheet"]')) return;
    const estilo = documento.createElement('style');
    estilo.textContent = ESTILO_DO_QUADRO;
    documento.head.append(estilo);
    // As ligações deste site de experiência não levam a lado nenhum
    documento.addEventListener('click', (evento) => {
      if (evento.target.closest?.('a')) evento.preventDefault();
    });
    quadro.dataset.pronto = 'sim';
    seccao.classList.add('experimenta--pronta');
    if (ultimo && ultimo !== quadro.srcdoc) atualizarQuadro(quadro, ultimo, true);
  });

  // Pede o site pouco depois da última mudança (o primeiro, logo). Só conta o último pedido: um mais antigo que chegue
  // depois já não entra.
  let ultimo = '';
  let espera = null;
  let vez = 0;
  let iniciado = false;
  const pedir = (logo = false) => {
    clearTimeout(espera);
    espera = setTimeout(async () => {
      const esta = ++vez;
      try {
        const html = await siteDe(respostas());
        if (esta !== vez) return;
        ultimo = html;
        if (!atualizarQuadro(quadro, ultimo, true)) quadro.srcdoc = ultimo;
      } catch {}
    }, logo ? 0 : 250);
  };

  // As miniaturas: o primeiro ecrã do site de cada proposta, num quadro pequeno (o site é desenhado a 390 px e encolhido
  // para a largura do cartão, --m-escala). Sem barras de deslizar, e sem se poder mexer lá dentro (o cartão é o botão).
  const ESTILO_DA_MINIATURA = '<style>html { overflow: hidden !important; scrollbar-width: none; } html::-webkit-scrollbar { display: none; }</style>';
  const desenharMiniatura = async (botao) => {
    const caixa = botao.closest('.experimenta__cartao')?.querySelector('.experimenta__miniatura');
    if (!caixa) return;
    let html;
    try {
      html = await siteDe(respostasDe(JSON.parse(botao.dataset.identidade)));
    } catch {
      return;
    }
    // Entretanto, o cartão já mudou (outro nome, outras três): fica para o pedido dessa vez
    if (!botao.isConnected) return;
    let miniatura = caixa.querySelector('iframe');
    if (!miniatura) {
      miniatura = document.createElement('iframe');
      miniatura.title = '';
      miniatura.tabIndex = -1;
      miniatura.setAttribute('sandbox', 'allow-same-origin');
      miniatura.setAttribute('scrolling', 'no');
      miniatura.addEventListener('load', () => {
        if (!miniatura.contentDocument?.querySelector('link[rel="stylesheet"]')) return;
        miniatura.dataset.pronto = 'sim';
        caixa.classList.add('experimenta__miniatura--pronta');
      });
      caixa.append(miniatura);
    }
    // Na mesma família, o site muda lá dentro sem recarregar (não pisca enquanto se escreve); noutra, carrega-se de novo
    if (!atualizarQuadro(miniatura, html)) {
      miniatura.dataset.pronto = '';
      miniatura.srcdoc = html.replace('</head>', `${ESTILO_DA_MINIATURA}\n</head>`);
    }
  };
  const desenharMiniaturas = () => cartoes().forEach(desenharMiniatura);
  const medirMiniaturas = () => {
    const caixa = caixaDasPropostas.querySelector('.experimenta__miniatura');
    if (caixa?.clientWidth) caixaDasPropostas.style.setProperty('--m-escala', String(caixa.clientWidth / LARGURA_DO_SITE));
  };
  medirMiniaturas();
  if ('ResizeObserver' in window) new ResizeObserver(medirMiniaturas).observe(caixaDasPropostas);

  const comecar = () => {
    if (iniciado) return;
    iniciado = true;
    desenharMiniaturas();
    pedir(true);
  };
  const mudou = () => (iniciado ? pedir(true) : comecar());

  // O site só se pede quando a secção está perto do ecrã: quem não chega lá não gasta nada
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((entrada) => entrada.isIntersecting)) return;
        observador.disconnect();
        comecar();
      },
      { rootMargin: '600px 0px' },
    );
    observador.observe(seccao);
  } else {
    comecar();
  }

  // Os cartões novos entram nos que já lá estão, um a um: o quadro de cada miniatura fica (o site muda lá dentro), e o
  // resto troca-se (as cores, o monograma de enquanto o site não chega e o botão)
  const trocarCartoes = (html) => {
    const molde = document.createElement('div');
    molde.innerHTML = html;
    const novos = [...molde.children];
    const atuais = [...caixaDasPropostas.children];
    novos.forEach((novo, i) => {
      const atual = atuais[i];
      const monograma = atual?.querySelector('.experimenta__monograma');
      const botao = atual?.querySelector('.experimenta__proposta');
      if (!monograma || !botao) {
        if (atual) atual.replaceWith(novo);
        else caixaDasPropostas.append(novo);
        return;
      }
      atual.setAttribute('style', novo.getAttribute('style') ?? '');
      monograma.replaceWith(novo.querySelector('.experimenta__monograma'));
      botao.replaceWith(novo.querySelector('.experimenta__proposta'));
    });
    for (const sobra of atuais.slice(novos.length)) sobra.remove();
  };

  // As propostas do nome escrito: pedem-se pouco depois da última tecla (ou logo, em "Outras três") e, quando chegam, as
  // miniaturas e o site mudam para elas.
  let esperaDasPropostas = null;
  let controloDasPropostas = null;
  const pedirPropostas = (logo = false) => {
    clearTimeout(esperaDasPropostas);
    esperaDasPropostas = setTimeout(async () => {
      controloDasPropostas?.abort();
      controloDasPropostas = new AbortController();
      const parametros = new URLSearchParams({ nome: nomeEscrito(), ronda: String(ronda), escolhida: String(escolhida) });
      try {
        const resposta = await fetch(`/api/experimenta?${parametros}`, { signal: controloDasPropostas.signal });
        if (!resposta.ok) return;
        // A família escolhida continua escolhida, se vier nas novas (noutro lugar); senão, fica o mesmo lugar
        const familia = identidade()?.familia;
        trocarCartoes(await resposta.text());
        const mesmaFamilia = cartoes().findIndex((cartao) => cartao.dataset.identidade.includes(`"familia":"${familia}"`));
        if (mesmaFamilia >= 0) escolhida = mesmaFamilia;
        for (const [i, cartao] of cartoes().entries()) cartao.setAttribute('aria-pressed', String(i === escolhida));
        if (iniciado) desenharMiniaturas();
        mudou();
      } catch {}
    }, logo ? 0 : 250);
  };

  campoNome.addEventListener('input', () => {
    endereco.textContent = enderecoDe(nomeEscrito() || NOME_DO_EXEMPLO);
    pedirPropostas();
  });

  // Escolher uma proposta: o site muda logo para ela
  caixaDasPropostas.addEventListener('click', (evento) => {
    const cartao = evento.target.closest('.experimenta__proposta');
    if (!cartao) return;
    escolhida = Math.max(0, cartoes().indexOf(cartao));
    for (const outro of cartoes()) outro.setAttribute('aria-pressed', String(outro === cartao));
    mudou();
    abrirInteiro(cartao);
  });

  // O site em ecrã inteiro, no telemóvel: o mesmo quadro do telemóvel desenhado (que lá não aparece), à largura do ecrã,
  // com o endereço e o fechar em cima e o «Continuar o meu site» em baixo. Fecha no X, com o Escape e com o «voltar» do
  // telemóvel (abrir junta um passo ao histórico, que o fechar tira). Enquanto está aberto, o foco não sai dele.
  const telemovel = seccao.querySelector('.experimenta__telemovel');
  const fechar = seccao.querySelector('[data-fechar]');
  let quemAbriu = null;
  let comPasso = false;
  const aberto = () => seccao.classList.contains('experimenta--inteiro');
  function abrirInteiro(cartao) {
    if (!fechar || !noTelemovel.matches || aberto()) return;
    quemAbriu = cartao;
    seccao.classList.add('experimenta--inteiro');
    document.documentElement.classList.add('experimenta-aberta');
    telemovel.setAttribute('role', 'dialog');
    telemovel.setAttribute('aria-modal', 'true');
    telemovel.setAttribute('aria-label', 'O teu site, em ecrã inteiro');
    try {
      window.history.pushState({ experimenta: true }, '');
      comPasso = true;
    } catch {}
    fechar.focus({ preventScroll: true });
  }
  const fecharInteiro = () => {
    if (!aberto()) return;
    seccao.classList.remove('experimenta--inteiro');
    document.documentElement.classList.remove('experimenta-aberta');
    for (const atributo of ['role', 'aria-modal', 'aria-label']) telemovel.removeAttribute(atributo);
    quemAbriu?.focus({ preventScroll: true });
  };
  fechar?.addEventListener('click', () => {
    // Com o passo no histórico, é o «voltar» que fecha (no popstate, abaixo)
    if (comPasso) window.history.back();
    else fecharInteiro();
  });
  window.addEventListener('popstate', () => {
    comPasso = false;
    fecharInteiro();
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && aberto()) fechar.click();
  });
  document.addEventListener('focusin', (evento) => {
    if (aberto() && !telemovel.contains(evento.target)) fechar.focus({ preventScroll: true });
  });
  // O ecrã ficou largo (o telemóvel deitado, por exemplo): volta o telemóvel desenhado
  noTelemovel.addEventListener?.('change', () => {
    if (!noTelemovel.matches && aberto()) fechar.click();
  });

  // No telemóvel, tocar no nome sobe a secção até ele: com o teclado aberto, as propostas ficam à vista logo por baixo,
  // e vê-se o nome mudar nelas enquanto se escreve. Enquanto se escreve, a barra fixa do fundo sai (experimenta-a-escrever,
  // no estilos.css): com o teclado aberto, subia e tapava as propostas.
  campoNome.addEventListener('focus', () => {
    document.documentElement.classList.add('experimenta-a-escrever');
    if (!noTelemovel.matches) return;
    setTimeout(() => campoNome.closest('.experimenta__nome')?.scrollIntoView({ block: 'start', behavior: movimento() }), 300);
  });
  campoNome.addEventListener('blur', () => document.documentElement.classList.remove('experimenta-a-escrever'));

  // "Outras três": a ronda seguinte, para o mesmo nome (como "Ver outras três" no /comecar)
  outras.addEventListener('click', () => {
    ronda += 1;
    pedirPropostas(true);
  });

  // O site é desenhado à largura de um telemóvel e encolhido para caber no ecrã do desenho
  const medir = () => ecra.style.setProperty('--escala', String(Math.min(1, ecra.clientWidth / LARGURA_DO_SITE) || 1));
  medir();
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(ecra);

  // "Continuar": o nome e a proposta escolhida seguem para o /comecar, juntos com o que lá já estivesse respondido. A
  // proposta vai também à parte (propostaDaPaginaPrincipal): lá, fica à frente das três, mesmo depois do gosto.
  const guardarParaOComecar = () => {
    try {
      const guardadas = JSON.parse(window.localStorage.getItem(CHAVE) || '{}');
      const nome = nomeEscrito();
      const escolha = identidade();
      window.localStorage.setItem(
        CHAVE,
        JSON.stringify({ ...guardadas, ...(nome ? { nome } : {}), ...(escolha ? { identidade: escolha, propostaDaPaginaPrincipal: escolha } : {}) }),
      );
    } catch {}
  };
  for (const ligacao of continuares) ligacao.addEventListener('click', guardarParaOComecar);

  // «Guardar o meu lugar» leva à lista. Com o site em ecrã inteiro, fecha-o primeiro (e o «voltar» do histórico, que repõe
  // a posição da página, tem de acabar antes de se descer até lá).
  for (const ligacao of seccao.querySelectorAll('[data-guardar]')) {
    ligacao.addEventListener('click', (evento) => {
      if (!aberto()) return;
      evento.preventDefault();
      const descer = () => document.querySelector(ligacao.getAttribute('href'))?.scrollIntoView({ behavior: movimento() });
      if (comPasso) {
        window.addEventListener('popstate', () => setTimeout(descer, 80), { once: true });
        window.history.back();
      } else {
        fecharInteiro();
        descer();
      }
    });
  }

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    continuar.click();
  });
})();
