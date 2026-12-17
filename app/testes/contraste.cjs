// O contraste dos sites dos clientes (desde 30/10/2026, quando as áreas desapareceram no estilo escuro do desenho
// antigo): em cada família e com os tons difíceis, no telemóvel e no computador, cada texto tem de se ler contra o fundo
// que fica mesmo por trás dele (4,5:1, ou 3:1 no texto grande, como pedem as regras de acessibilidade), e os símbolos e
// ícones das ligações e dos botões também (3:1). Mede-se a pré-visualização do /comecar, com as propostas de cada gosto,
// e sites publicados com tudo ligado: o aviso, os horários livres, um texto, a equipa de uma clínica (com as horas livres
// de cada pessoa e «Com quem?») e um site sem vagas.
// Um logótipo branco fica numa placa (os cabeçalhos são claros). E o pedido de marcação em 3 toques funciona num browser:
// abre, escolhe-se e o WhatsApp abre com a mensagem certa. Precisa do Edge ou do Chrome (ou NAVEGADOR=<caminho>) e da
// compilação do npm test.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const sharp = require('sharp');
const {
  APP, BASE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, executar, fazerPedido, guardarNoPainel, json, obter, publicar, verificar,
} = require('./ajudas.cjs');
// O browser sem janela das capturas do marketing (abre páginas, corre código e tira capturas)
const { abrirNavegador, esperar } = require(path.join(APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

// As respostas do /comecar para a pré-visualização: várias pessoas, consultório e online, para aparecer tudo
const RESPOSTAS_DA_PREVIA = {
  tipo: 'individual', nome: 'Joana Contrastes', titulo: 'Psicóloga clínica', cedula: '12345', onde: 'ambos', cidade: 'Braga',
  paraQuem: ['Adultos', 'Adolescentes', 'Casais'], areas: ['Ansiedade', 'Stress e burnout', 'Autoestima', 'Luto'], duracao: '50', preco: '55',
  telefone: '912345678', mesmoWhatsapp: true, email: 'ola@example.com', vagas: 'sim', rede: 'sim', ers: 'E123456', nif: '123456789',
};

const LARGURAS = [390, 1280];
const FAMILIAS = ['editorial', 'atelier', 'mosaico', 'essencial', 'caderno', 'sala', 'lado', 'tarde', 'indice'];
// Os gostos do /comecar a medir: as cores de cada um, suaves e vivas (o "sentir" muda a ordem das famílias)
const GOSTOS = ['quentes', 'frias', 'natureza', 'surpresa'].flatMap((cores, i) =>
  ['suave', 'viva'].map((intensidade, j) => ({ sentir: ['casa', 'maos', 'energia'][(i + j) % 3], cores, intensidade })),
);

// Corre na página: os textos visíveis que não se leem bem. O fundo de cada um são as cores de fundo dele e dos
// antepassados, misturadas de baixo para cima; a cor da letra mistura-se com a opacidade. Com uma imagem ou um gradiente
// por trás (a fotografia da abertura), não se sabe o fundo: fica de fora.
const AUDITAR = `(() => {
  const tela = document.createElement('canvas').getContext('2d');
  const rgba = (cor) => {
    tela.fillStyle = '#000';
    tela.fillStyle = cor;
    const v = tela.fillStyle;
    if (v.startsWith('#')) return { r: parseInt(v.slice(1, 3), 16), g: parseInt(v.slice(3, 5), 16), b: parseInt(v.slice(5, 7), 16), a: 1 };
    // As cores feitas com color-mix() vêm como color(srgb r g b / a), com os canais entre 0 e 1
    if (v.startsWith('color(')) {
      const [r, g, b, a = 1] = v.slice(v.indexOf(' ')).match(/[\\d.]+/g).map(Number);
      return { r: r * 255, g: g * 255, b: b * 255, a };
    }
    const p = v.match(/\\(([^)]+)\\)/)[1].split(',').map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  };
  const misturar = (cima, baixo, a = cima.a) => ({ r: cima.r * a + baixo.r * (1 - a), g: cima.g * a + baixo.g * (1 - a), b: cima.b * a + baixo.b * (1 - a), a: 1 });
  const luz = ({ r, g, b }) => {
    const c = [r, g, b].map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  const hex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const fundoDe = (elemento) => {
    const camadas = [];
    for (let no = elemento; no; no = no.parentElement) {
      const estilo = getComputedStyle(no);
      if (estilo.backgroundImage !== 'none') return null;
      const cor = rgba(estilo.backgroundColor);
      if (cor.a > 0) {
        camadas.push(cor);
        if (cor.a >= 1) break;
      }
    }
    let fundo = { r: 255, g: 255, b: 255, a: 1 };
    for (const camada of camadas.reverse()) fundo = misturar(camada, fundo);
    return fundo;
  };
  const opacidade = (elemento) => { let o = 1; for (let no = elemento; no; no = no.parentElement) o *= Number(getComputedStyle(no).opacity); return o; };
  const problemas = [];
  for (const elemento of document.body.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'OPTION', 'TITLE'].includes(elemento.tagName)) continue;
    const texto = [...elemento.childNodes].filter((no) => no.nodeType === 3).map((no) => no.nodeValue).join('').trim();
    if (!texto) continue;
    if (elemento.closest('dialog:not([open]), [hidden], .escondido')) continue;
    const estilo = getComputedStyle(elemento);
    if (estilo.visibility === 'hidden' || !elemento.getClientRects().length) continue;
    const caixa = elemento.getBoundingClientRect();
    if (caixa.width < 2 || caixa.height < 2) continue;
    const fundo = fundoDe(elemento);
    if (!fundo) continue;
    const letra = rgba(estilo.color);
    const frente = misturar(letra, fundo, letra.a * opacidade(elemento));
    const tamanho = parseFloat(estilo.fontSize);
    const limite = tamanho >= 24 || (tamanho >= 18.66 && Number(estilo.fontWeight) >= 700) ? 3 : 4.5;
    const razao = contraste(frente, fundo);
    if (razao >= limite) continue;
    const seletor = elemento.tagName.toLowerCase() + [...elemento.classList].map((c) => '.' + c).join('');
    problemas.push(seletor + ' «' + texto.slice(0, 24) + '» ' + hex(frente) + ' sobre ' + hex(fundo) + ' (' + razao.toFixed(2) + ':1)');
  }
  // Os símbolos e ícones das ligações e dos botões (o símbolo do "Site feito por", as setas, o WhatsApp): a forma maior
  // de cada um tem de se ver contra o fundo, a 3:1, como pedem as regras para o que não é texto. Só a maior, porque as
  // pequenas podem ser de enfeite (o ponto cor de alperce do símbolo) ou estar desenhadas por cima dela.
  // O monograma do cabeçalho fica de fora: é o logótipo do site (as regras não o abrangem), e as letras sobre o azulejo
  // (Mosaico) ou sobre a forma (Atelier) usam pares da paleta que o teste identidade já verifica
  for (const desenho of document.body.querySelectorAll('a svg, button svg, label svg')) {
    if (desenho.closest('dialog:not([open]), [hidden], .escondido, .topo__monograma') || !desenho.getClientRects().length) continue;
    const fundo = fundoDe(desenho);
    if (!fundo) continue;
    let maior = null;
    for (const forma of desenho.querySelectorAll('path, circle, rect, line, polyline, polygon, ellipse')) {
      if (forma.closest('defs, clipPath, mask, symbol')) continue;
      const estilo = getComputedStyle(forma);
      const traco = estilo.stroke !== 'none' && parseFloat(estilo.strokeWidth) > 0;
      const tinta = traco ? estilo.stroke : estilo.fill;
      if (tinta === 'none' || tinta.startsWith('url(')) continue;
      const caixa = forma.getBBox();
      const area = Math.max(caixa.width, 1) * Math.max(caixa.height, 1);
      if (!maior || area > maior.area) maior = { area, tinta, alfa: Number(estilo.opacity) * Number(traco ? estilo.strokeOpacity : estilo.fillOpacity) };
    }
    if (!maior) continue;
    // Um desenho todo pintado de branco pelo CSS (o símbolo da assinatura, nos rodapés escuros)
    const cor = getComputedStyle(desenho).filter === 'brightness(0) invert(1)' ? rgba('rgb(255, 255, 255)') : rgba(maior.tinta);
    const frente = misturar(cor, fundo, cor.a * maior.alfa * opacidade(desenho));
    const razao = contraste(frente, fundo);
    if (razao >= 3) continue;
    const dono = desenho.closest('a, button, label');
    problemas.push('o desenho em ' + dono.tagName.toLowerCase() + [...dono.classList].map((c) => '.' + c).join('') + ' ' + hex(frente) + ' sobre ' + hex(fundo) + ' (' + razao.toFixed(2) + ':1)');
  }
  return [...new Set(problemas)];
})()`;

// Sem animações nem transições: mede-se o estado final, e não a meio de aparecer
const SEM_ANIMACOES = `document.head.insertAdjacentHTML('beforeend', '<style>*, *::before, *::after { animation: none !important; transition: none !important; }</style>'), true`;

// O pedido de marcação aberto, com a primeira resposta escolhida em cada pergunta (para medir também as escolhidas)
const ABRIR_PEDIDO = `(() => {
  const pedido = document.getElementById('pedido');
  if (!pedido) return false;
  pedido.showModal();
  for (const pergunta of pedido.querySelectorAll('fieldset')) pergunta.querySelector('input').checked = true;
  return true;
})()`;

async function prepararDados() {
  const comuns = {
    onde: 'ambos', cidade: 'Braga', paraQuem: ['Adultos', 'Adolescentes', 'Casais'], areas: ['Ansiedade', 'Stress e burnout', 'Luto'],
    telefone: '+351 912 345 678', rede: 'sim', ers: 'E123456', nif: '123456789',
  };
  await fazerPedido({ ...comuns, nome: 'Joana Contrastes', titulo: 'Psicóloga clínica' });
  await fazerPedido({ ...comuns, nome: 'Rui Sem Vagas', titulo: 'Psicólogo clínico', vagas: 'nao' });
  await fazerPedido({
    ...comuns,
    tipo: 'clinica', nome: 'Clínica Contrastes', titulo: 'Clínica de psicologia', cedula: '', entidade: 'Contrastes, Lda.', licenca: '',
    equipa: [
      { nome: 'Ana Primeira', titulo: 'Psicóloga clínica', cedula: '22222' },
      { nome: 'Bruno Segundo', titulo: 'Psicólogo', cedula: '33333' },
    ],
  });
  const admin = await entrarNoPainel();
  return { admin };
}

executar(async () => {
  const app = await arrancarApp();
  let navegador;
  try {
    const { admin } = await prepararDados();
    const base = abrirBaseDeDados(app);
    const joana = base.cliente('Joana Contrastes');
    const clinica = base.cliente('Clínica Contrastes');
    // As áreas de cada membro da equipa, para as fichas delas
    await guardarNoPainel(admin, base, 'Clínica Contrastes', { equipa: clinica.dados.equipa.map((membro) => ({ ...membro, areas: ['Ansiedade', 'Casais'] })) });
    for (const nome of ['Joana Contrastes', 'Rui Sem Vagas', 'Clínica Contrastes']) await publicar(admin, base.cliente(nome).id);
    // O aviso de férias, os horários livres e um texto da Joana
    const sessao = await entrarComoCliente(admin, joana.id);
    await obter('/api/meu', {
      method: 'PATCH',
      ...json(
        {
          horariosLivres: [1, 2].map((dias, i) => ({ dia: diaLisboa(dias), hora: ['18:30', '10:00'][i], onde: i ? 'consultorio' : 'online' })),
          aviso: { texto: 'Estou de férias até dia 3. Respondo depois.', de: diaLisboa(0), ate: diaLisboa(3) },
        },
        sessao,
      ),
    });
    const { texto } = await (await obter('/api/meu/textos', { method: 'POST', ...json({ titulo: 'Ansiedade nos exames', corpo: 'Um parágrafo.\n\n## Sinais\n\n- Um\n- Dois' }, sessao) })).json();
    // As horas livres da clínica, de cada pessoa: o site mostra «Com quem?» (a escolhida no acento) por cima das horas
    const ids = base.cliente('Clínica Contrastes').dados.equipa.map((membro) => membro.id);
    const ds = String(new Date(`${diaLisboa(2)}T12:00:00Z`).getUTCDay());
    const horario = (de, ate) => ({ duracao: 45, intervalo: 15, horario: { [ds]: [{ de, ate, onde: 'consultorio' }] } });
    await obter('/api/meu', {
      method: 'PATCH',
      ...json({ formaDeMarcar: 'horas', agenda: { semanas: 1, profissionais: { [ids[0]]: horario('09:00', '11:00'), [ids[1]]: horario('14:00', '16:00') } } }, await entrarComoCliente(admin, clinica.id)),
    });

    navegador = await abrirNavegador({ porta: 9336 });
    const medir = async (contexto) => {
      await navegador.avaliar(SEM_ANIMACOES);
      const problemas = await navegador.avaliar(AUDITAR);
      const noPedido = (await navegador.avaliar(ABRIR_PEDIDO)) ? await navegador.avaliar(AUDITAR) : [];
      return [...problemas, ...noPedido.map((problema) => `no pedido de marcação: ${problema}`)].map((problema) => `${contexto}: ${problema}`);
    };

    // ---------- A pré-visualização do /comecar: as três propostas de cada gosto ----------
    const { propostasPara } = await import(pathToFileURL(path.join(APP, 'src/lib/sites/identidade/propostas.js')).href);
    const naPrevia = [];
    let casosDaPrevia = 0;
    for (const [i, gosto] of GOSTOS.entries()) {
      // A Joana é psicóloga: as duas primeiras propostas são famílias da psicologia
      for (const proposta of propostasPara({ semente: `contraste-${i}`, gosto, inicio: 'sala', profissoes: ['psicologia'] })) {
        const resposta = await obter('/api/pre-visualizar-pedido', {
          method: 'POST',
          ...json({ respostas: { ...RESPOSTAS_DA_PREVIA, gosto, identidade: proposta }, fotografiasDoExemplo: true }),
        });
        const pagina = await resposta.text();
        for (const largura of LARGURAS) {
          // Numa página da app, para as folhas de estilo, as letras e as fotografias abrirem
          await navegador.abrir(`${BASE}/termos`, { largura, altura: 900, movel: largura < 800 });
          const { frameTree } = await navegador.pedir('Page.getFrameTree');
          await navegador.pedir('Page.setDocumentContent', { frameId: frameTree.frame.id, html: pagina });
          await navegador.avaliar(`document.querySelectorAll('img').forEach((imagem) => (imagem.loading = 'eager')), true`);
          for (let k = 0; k < 60 && !(await navegador.avaliar(`[...document.querySelectorAll('link[rel="stylesheet"]')].every((ligacao) => ligacao.sheet)`)); k++) await esperar(100);
          await navegador.avaliar('document.fonts.ready.then(() => true)');
          naPrevia.push(...(await medir(`${gosto.cores} ${gosto.intensidade}, ${proposta.familia} ${proposta.estrategia}, ${largura} px`)));
          casosDaPrevia++;
        }
      }
    }
    verificar(`a pré-visualização lê-se nas propostas de cada gosto (${casosDaPrevia} casos)`, naPrevia.length === 0, naPrevia.slice(0, 8).join('\n'));

    // ---------- Os sites publicados, com tudo ligado, nas 9 famílias e com os tons difíceis (amarelo, ciano, quase
    // cinzento, vermelho vivo): a Joana (com o aviso, os horários e um texto), o Rui (sem vagas) e a clínica (com a equipa),
    // e os exemplos de /exemplos ----------
    const comIdentidade = (nome, identidade) =>
      base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?").run(JSON.stringify(identidade), base.cliente(nome).id);
    const TONS_DIFICEIS = [[95, 0.14, 'analoga', 'viva'], [195, 0.1, 'complementar', 'suave'], [30, 0.01, 'neutra', 'suave'], [25, 0.16, 'analoga', 'viva']];
    const publicados = [];
    for (const [f, familia] of FAMILIAS.entries()) {
      for (const [k, [matiz, croma, estrategia, intensidade]] of TONS_DIFICEIS.entries()) {
        const nome = ['Joana Contrastes', 'Rui Sem Vagas', 'Clínica Contrastes'][(f + k) % 3];
        comIdentidade(nome, { familia, semente: `contraste-${familia}-${k}`, matiz, croma, estrategia, intensidade, variantes: { inicio: k % 2 ? 'tipografico' : 'retrato' } });
        const cliente = base.cliente(nome);
        await publicar(admin, cliente.id);
        const paginas = [`/${cliente.slug}/`, ...(nome === 'Joana Contrastes' ? [`/${cliente.slug}/textos/${texto.slug}.html`, `/${cliente.slug}/privacidade.html`] : [])];
        for (const largura of LARGURAS) {
          for (const pagina of paginas) {
            await navegador.abrir(BASE + pagina, { largura, altura: 900, movel: largura < 800 });
            publicados.push(...(await medir(`${familia}, ${matiz}° ${estrategia} ${intensidade}, ${pagina}, ${largura} px`)));
          }
        }
      }
    }
    for (const exemplo of ['ines', 'rita', 'nutricao', 'teresa', 'marta', 'ines-sala', 'duarte', 'sofia', 'beatriz', 'carolina', 'clinica-psicologia']) {
      for (const largura of LARGURAS) {
        await navegador.abrir(`${BASE}/exemplos/${exemplo}`, { largura, altura: 900, movel: largura < 800 });
        publicados.push(...(await medir(`o exemplo ${exemplo}, ${largura} px`)));
      }
    }
    verificar(
      'os sites publicados leem-se nas 9 famílias, com tons difíceis (o aviso, os horários, os textos, a equipa e sem vagas), e nos exemplos',
      publicados.length === 0,
      publicados.slice(0, 8).join('\n'),
    );

    // ---------- Um logótipo branco fica numa placa; um escuro, não (lib/sites/aspeto.js, tomDoLogotipo) ----------
    // Um logótipo com um símbolo e duas linhas de texto, transparente à volta e pelo meio
    const logotipoDe = (cor) =>
      sharp({ create: { width: 600, height: 200, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
        .composite([
          {
            input: Buffer.from(
              `<svg width="600" height="200"><circle cx="100" cy="100" r="70" fill="${cor}"/><rect x="200" y="70" width="360" height="24" rx="12" fill="${cor}"/><rect x="200" y="110" width="260" height="24" rx="12" fill="${cor}"/></svg>`,
            ),
          },
        ])
        .png()
        .toBuffer();
    const placas = [];
    for (const [cor, comPlaca] of [['#14352D', false], ['#FFFFFF', true]]) {
      const formulario = new FormData();
      formulario.append('tipo', 'logotipo');
      formulario.append('ficheiro', new Blob([await logotipoDe(cor)], { type: 'image/png' }), 'logotipo.png');
      await obter('/api/meu/imagens', { method: 'POST', body: formulario, headers: { cookie: sessao } });
      for (const familia of FAMILIAS) {
        comIdentidade('Joana Contrastes', { familia, semente: 'contraste-logotipo', matiz: 250, croma: 0.1, estrategia: 'analoga', intensidade: 'suave' });
        await publicar(admin, joana.id);
        await navegador.abrir(`${BASE}/${joana.slug}/`, { largura: 1280, altura: 900 });
        const fundo = await navegador.avaliar(`getComputedStyle(document.querySelector('.topo__logotipo')).backgroundColor`);
        // Na Lado e na Índice, o cabeçalho é escuro: é o logótipo escuro que precisa de placa
        const precisa = ['lado', 'indice'].includes(familia) ? !comPlaca : comPlaca;
        if ((fundo !== 'rgba(0, 0, 0, 0)') !== precisa) placas.push(`logótipo ${cor} em ${familia}: ${precisa ? 'sem' : 'com'} placa (${fundo})`);
      }
    }
    await obter('/api/meu/imagens', { method: 'DELETE', ...json({ tipo: 'logotipo' }, sessao) });
    verificar('um logótipo branco fica numa placa nas 7 famílias de cabeçalho claro, e um escuro nas 2 de cabeçalho escuro', placas.length === 0, placas.join('; '));

    // ---------- O pedido de marcação em 3 toques, num browser ----------
    comIdentidade('Joana Contrastes', { familia: 'sala', semente: 'contraste-pedido', matiz: 250, croma: 0.1, estrategia: 'analoga', intensidade: 'suave' });
    await publicar(admin, joana.id);
    const contados = () => Number(base.bd.prepare("SELECT COALESCE(SUM(total), 0) AS n FROM estatisticas WHERE cliente_id = ? AND tipo = 'whatsapp'").get(joana.id).n);
    // Como um telemóvel a sério: as estatísticas não contam browsers sem janela ("headless"), que são robôs
    await navegador.pedir('Emulation.setUserAgentOverride', {
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    });
    await navegador.abrir(`${BASE}/${joana.slug}/`, { largura: 390, altura: 844, movel: true });
    const antes = contados();
    await navegador.avaliar(`document.querySelector('#inicio a[data-contacto="whatsapp"]').click(), true`);
    await esperar(300);
    verificar('o botão de marcar abre as perguntas, em vez do WhatsApp', await navegador.avaliar(`document.getElementById('pedido').open && location.pathname.includes(${JSON.stringify(joana.slug)})`));
    const perguntas = await navegador.avaliar(`[...document.querySelectorAll('#pedido legend')].map((legenda) => legenda.textContent)`);
    verificar('pergunta a primeira consulta, para quem, onde e as horas', perguntas.join('|') === 'É a primeira consulta?|Para quem é?|Onde?|Que horas lhe dão mais jeito?', perguntas.join('|'));
    // Sim, é a primeira; para um adolescente; online; ao fim do dia
    const destino = await navegador.avaliar(`new Promise((resolver) => {
      const escolher = (nome, i) => document.querySelectorAll('#pedido input[name="' + nome + '"]')[i].click();
      escolher('primeira', 0);
      escolher('para', 1);
      escolher('onde', 1);
      escolher('horas', 2);
      navigation.addEventListener('navigate', (evento) => { evento.preventDefault(); resolver(evento.destination.url); }, { once: true });
      document.querySelector('#pedido form').requestSubmit();
      setTimeout(() => resolver(''), 3000);
    })`);
    const ida = destino ? new URL(destino) : null;
    verificar('e abre o WhatsApp do psicólogo', ida?.origin === 'https://wa.me' && ida.pathname === '/351912345678', destino);
    verificar(
      'com a mensagem escrita a partir das respostas',
      ida?.searchParams.get('text') === 'Olá! Gostava de marcar uma primeira consulta, para um adolescente, online. Dá-me mais jeito ao fim do dia.',
      ida?.searchParams.get('text'),
    );
    verificar('e fecha as perguntas', !(await navegador.avaliar(`document.getElementById('pedido').open`)));
    // As estatísticas contam o toque quando o WhatsApp abre, e não quando as perguntas abrem
    let contou = false;
    for (let i = 0; i < 30 && !contou; i++) {
      await esperar(100);
      contou = contados() === antes + 1;
    }
    verificar('as estatísticas contam um contacto por WhatsApp, só ao abrir o WhatsApp', contou, `antes ${antes}, depois ${contados()}`);
    const escrever = await navegador.avaliar(`document.querySelector('#pedido .pedido__escrever').href`);
    verificar('e quem preferir escrever tem a ligação de sempre', new URL(escrever).searchParams.get('text') === 'Olá, gostaria de marcar uma consulta.', escrever);
    base.fechar();
  } finally {
    await navegador?.fechar();
    await app.parar();
  }
});
