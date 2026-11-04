// A secção "Experimenta" da página principal (lib/experimenta.js): quem visita escreve o nome, escolhe a família e a
// cor, e vê o site a sério a mudar num telemóvel. É o mesmo site do /comecar (/api/pre-visualizar-pedido), com respostas
// de exemplo para o resto e as fotografias do consultório do site de exemplo. O site entra no quadro sem o recarregar, e
// o que mudou brilha um instante, como no /comecar (componentes/AssistentePedido.js, morfar e atualizarQuadro); outra
// família (outras folhas de estilo) recarrega-o. "Continuar" leva ao /comecar com o nome e o aspeto já escolhidos:
// ficam no browser, como as respostas do /comecar, e não vão no endereço.
(() => {
  const seccao = document.querySelector('[data-experimenta]');
  if (!seccao) return;
  const formulario = seccao.querySelector('form');
  const campoNome = formulario.elements.nome;
  const quadro = seccao.querySelector('iframe');
  const ecra = seccao.querySelector('.experimenta__ecra');
  const endereco = seccao.querySelector('[data-endereco]');
  const continuar = seccao.querySelector('[data-continuar]');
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

  const escolhido = (nome) => formulario.querySelector(`input[name="${nome}"]:checked`)?.value ?? '';
  const nomeEscrito = () => campoNome.value.replace(/\s+/g, ' ').trim();
  // O aspeto escolhido, como uma identidade do novo desenho (lib/sites/identidade/): a família e o tom da cor
  const identidade = () => {
    const cor = formulario.querySelector('input[name="cor"]:checked');
    return {
      familia: escolhido('familia'),
      semente: 'experimenta',
      matiz: Number(cor?.value ?? 30),
      croma: Number(cor?.dataset.croma ?? 0.1),
      estrategia: 'analoga',
      intensidade: 'suave',
      variantes: { inicio: 'sala' },
    };
  };
  const respostas = () => ({ ...RESTO, nome: nomeEscrito() || NOME_DO_EXEMPLO, identidade: identidade() });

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

  const atualizarQuadro = (html) => {
    const documento = quadro.contentDocument;
    if (!documento?.body || quadro.dataset.pronto !== 'sim') return false;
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
    if (mudados.size <= 8) {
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
    if (ultimo && ultimo !== quadro.srcdoc) atualizarQuadro(ultimo);
  });

  // Pede o site pouco depois da última mudança (o primeiro, logo)
  let ultimo = '';
  let espera = null;
  let controlo = null;
  let iniciado = false;
  const pedir = (logo = false) => {
    clearTimeout(espera);
    espera = setTimeout(async () => {
      controlo?.abort();
      controlo = new AbortController();
      try {
        const resposta = await fetch('/api/pre-visualizar-pedido', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ respostas: respostas(), fotografiasDoExemplo: true }),
          signal: controlo.signal,
        });
        if (!resposta.ok) return;
        ultimo = await resposta.text();
        if (!atualizarQuadro(ultimo)) quadro.srcdoc = ultimo;
      } catch {}
    }, logo ? 0 : 250);
  };
  const comecar = () => {
    if (iniciado) return;
    iniciado = true;
    pedir(true);
  };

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

  formulario.addEventListener('input', () => {
    endereco.textContent = enderecoDe(nomeEscrito() || NOME_DO_EXEMPLO);
    if (!iniciado) comecar();
    else pedir();
  });

  // "Surpreende-me", como no /comecar: outro desenho e outra cor, ao acaso, sempre diferentes dos de agora
  seccao.querySelector('[data-surpresa]')?.addEventListener('click', () => {
    for (const nome of ['familia', 'cor']) {
      const outras = [...formulario.querySelectorAll(`input[name="${nome}"]`)].filter((opcao) => !opcao.checked);
      if (outras.length) outras[Math.floor(Math.random() * outras.length)].checked = true;
    }
    formulario.dispatchEvent(new Event('input', { bubbles: true }));
  });

  // O site é desenhado à largura de um telemóvel e encolhido para caber no ecrã do desenho
  const medir = () => ecra.style.setProperty('--escala', String(Math.min(1, ecra.clientWidth / LARGURA_DO_SITE) || 1));
  medir();
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(ecra);

  // "Continuar": o nome e o aspeto seguem para o /comecar (o aspeto como a proposta escolhida), juntos com o que lá já
  // estivesse respondido
  continuar.addEventListener('click', () => {
    try {
      const guardadas = JSON.parse(window.localStorage.getItem(CHAVE) || '{}');
      const nome = nomeEscrito();
      window.localStorage.setItem(CHAVE, JSON.stringify({ ...guardadas, ...(nome ? { nome } : {}), identidade: identidade() }));
    } catch {}
  });
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    continuar.click();
  });
})();
