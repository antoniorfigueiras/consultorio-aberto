// As capturas do produto para as imagens do Instagram. Arranca a app já compilada pelo npm test (em .next-testes), com os
// dados numa pasta temporária (nunca a pasta dados), cria uma psicóloga inventada (Inês Exemplo, como o site de exemplo)
// e dois colegas, e fotografa o site, a app, o assistente (/comecar), os papéis, o diretório e a calculadora.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const a = require('../../app/testes/ajudas.cjs');
const { abrirNavegador, esperar } = require('./navegador.cjs');

const EXEMPLO = JSON.parse(fs.readFileSync(path.join(a.APP, 'modelos/exemplo.json'), 'utf8'));
const TELEMOVEL = { largura: 390, altura: 844, escala: 3, movel: true };
const COMPUTADOR = { largura: 1280, altura: 800, escala: 2 };
// 1030 de altura: com o aro do telemóvel e a barra do endereço, o site na pré-visualização fica com os 872 px de altura que
// as peças e o vídeo usam (alturaCss)
const ASSISTENTE = { largura: 1280, altura: 1030, escala: 2 };
const A4 = { largura: 794, altura: 1123, escala: 1.5 };

// As respostas do assistente e os estados a fotografar: o passo (pelo nome, o data-passo do formulário do /comecar) e as
// respostas que se juntam. Os estados novos vão para o fim: o número de cada um dá o nome das capturas que as peças usam.
// A semente fica fixa, para as propostas saírem sempre iguais.
const RESPOSTAS_INICIAIS = {
  profissao: 'psicologia', nome: '', titulo: '', cedula: '', onde: '', cidade: '', morada: '', paraQuem: [], areas: [], duracao: '50', preco: '',
  telefone: '', mesmoWhatsapp: true, whatsapp: '', email: '', vagas: '', rede: '', sobre: '', semente: 'ines-exemplo',
};
const ESTADOS_DO_ASSISTENTE = [
  { passo: 'nome', respostas: {} },
  { passo: 'nome', respostas: { nome: 'Inês' } },
  { passo: 'nome', respostas: { nome: 'Inês Exemplo' } },
  { passo: 'titulo', respostas: { titulo: 'Psicóloga clínica' } },
  { passo: 'cedula', respostas: { cedula: '00000' } },
  { passo: 'onde', respostas: { onde: 'ambos', cidade: 'Braga' } },
  { passo: 'paraQuem', respostas: { paraQuem: ['Adultos'] } },
  { passo: 'areas', respostas: { areas: ['Ansiedade', 'Stress e burnout', 'Autoestima'] } },
  { passo: 'consulta', respostas: { preco: '55' } },
  { passo: 'contactos', respostas: { telefone: '+351 900 000 000', email: 'ines@example.com' } },
  { passo: 'vagas', respostas: { vagas: 'sim', rede: 'sim' } },
  { passo: 'enviar', respostas: {} },
  // Desde 3/11/2026: o gosto e as três propostas
  { passo: 'gosto', respostas: { gosto: { sentir: 'maos', cores: 'frias', intensidade: 'suave' } } },
  { passo: 'propostas', respostas: {} },
];

// As respostas de exemplo da secção "Experimenta" da página principal (como RESTO, em app/modelos/principal/experimenta.js)
const RESTO_DA_EXPERIENCIA = {
  tipo: 'individual', titulo: 'Psicologia clínica', cedula: '00000', onde: 'ambos', cidade: 'Braga', paraQuem: ['Adultos'],
  areas: ['Ansiedade', 'Stress e burnout', 'Autoestima'], duracao: '50', preco: '55', telefone: '+351 900 000 000', mesmoWhatsapp: true,
  email: 'ola@example.com', vagas: 'sim', rede: 'sim',
  sobre: 'Acompanho adultos em momentos de ansiedade, stress e mudança, em Braga e online, por videochamada.',
};

// Os sites de exemplo que as peças mostram além do da Inês (app/modelos/exemplos/<nome>.json): a Sofia (Sala, Lisboa), o
// Duarte (Atelier, Porto), a Marta (Caderno, Aveiro) e a Beatriz (Essencial, Coimbra)
const EXEMPLOS_DA_PAGINA = ['sofia', 'duarte', 'marta', 'beatriz'];

// As quatro famílias da story 26, pela ordem do vídeo (videos.js e pecas.cjs), cada uma com a sua cor
const FAMILIAS_DA_STORY = [['editorial', '#B0503A'], ['atelier', '#2F6B57'], ['mosaico', '#2C6E9E'], ['essencial', '#B2456E']];

// O cliente pelo nome, sem contar com o site de exemplo (que também se chama Inês Exemplo)
const clientePorNome = (base, nome) => {
  const linha = base.bd.prepare("SELECT id, slug, dados FROM clientes WHERE estado <> 'exemplo' AND json_extract(dados, '$.nome') = ?").get(nome);
  return { id: Number(linha.id), slug: linha.slug, dados: JSON.parse(linha.dados) };
};

// O painel guarda todos os campos de uma vez (as listas e os parágrafos vão como texto, como no formulário)
async function guardarNoPainel(admin, base, nome, mudancas) {
  const cliente = clientePorNome(base, nome);
  const corpo = { slug: cliente.slug, diretorio: 'sim' };
  for (const [campo, valor] of Object.entries({ ...cliente.dados, ...mudancas })) {
    corpo[campo] = Array.isArray(valor) && typeof valor[0] !== 'object' ? valor.join('\n\n') : valor;
  }
  const resposta = await a.obter(`/api/clientes/${cliente.id}`, { method: 'PUT', ...a.json(corpo, admin) });
  if (resposta.status !== 200) throw new Error(`O painel não guardou ${nome}: ${await resposta.text()}`);
}

// Envia uma imagem ao painel: ficheiros { campo: caminho } e outros campos do formulário
async function enviarImagem(admin, url, ficheiros, campos = {}) {
  const formulario = new FormData();
  for (const [nome, valor] of Object.entries(campos)) formulario.append(nome, valor);
  for (const [nome, caminho] of Object.entries(ficheiros)) formulario.append(nome, new Blob([fs.readFileSync(caminho)], { type: 'image/jpeg' }), path.basename(caminho));
  const resposta = await a.obter(url, { method: 'POST', body: formulario, headers: { cookie: admin } });
  if (resposta.status !== 200) throw new Error(`A imagem não entrou (${url}): ${await resposta.text()}`);
}

// As fotografias do consultório do site de exemplo (modelos/exemplo, do Pexels), juntadas pelo painel
async function juntarFotografiasDoExemplo(admin, id) {
  for (const nome of EXEMPLO.galeria) {
    const formulario = new FormData();
    formulario.append('tipo', 'galeria');
    formulario.append('ficheiro', new Blob([fs.readFileSync(path.join(a.APP, 'modelos/exemplo', nome))], { type: 'image/jpeg' }), nome);
    const resposta = await a.obter(`/api/clientes/${id}/imagens`, { method: 'POST', body: formulario, headers: { cookie: admin } });
    if (resposta.status !== 200) throw new Error(`As fotografias do consultório não entraram: ${await resposta.text()}`);
  }
}

// Os próximos dias úteis (AAAA-MM-DD), em Lisboa
function proximosDiasUteis(quantos) {
  const dias = [];
  for (let n = 1; dias.length < quantos; n++) {
    const dia = a.diaLisboa(n);
    const semana = new Date(`${dia}T12:00:00Z`).getUTCDay();
    if (semana !== 0 && semana !== 6) dias.push(dia);
  }
  return dias;
}

async function prepararDados(app) {
  // O registo na ERS e o NIF vão a zeros, como no site de exemplo: a lei pede-os nos sites, nos cartões e no cartaz
  const comuns = { onde: 'ambos', cidade: 'Braga', morada: EXEMPLO.morada, telefone: '+351 900 000 000', rede: 'sim', nif: EXEMPLO.nif };
  const pedidos = [
    { nome: 'Inês Exemplo', titulo: 'Psicóloga clínica', cedula: '00000', ers: EXEMPLO.ers, email: 'ines@example.com', paraQuem: ['Adultos'], areas: EXEMPLO.areas, vagas: 'sim' },
    { nome: 'Rui Exemplo', titulo: 'Psicólogo clínico', cedula: '00001', ers: 'E000001', email: 'rui@example.com', paraQuem: ['Adultos', 'Adolescentes'], areas: ['Ansiedade', 'Depressão', 'Luto'], vagas: 'sim' },
    { nome: 'Marta Exemplo', titulo: 'Psicóloga', cedula: '00002', ers: 'E000002', email: 'marta@example.com', paraQuem: ['Adultos'], areas: ['Ansiedade', 'Autoestima', 'Relações'], vagas: 'poucas' },
  ];
  // E uma clínica, com equipa, em Mosaico, com o petróleo e as caras da equipa na abertura ("A equipa")
  pedidos.push({
    tipo: 'clinica', nome: 'Clínica Exemplo', titulo: 'Clínica de psicologia', cedula: '', ers: 'E000003', entidade: 'Clínica Exemplo, Lda.', email: 'ola@example.com',
    paraQuem: ['Adultos', 'Adolescentes', 'Casais'], areas: ['Ansiedade', 'Luto', 'Relações'], vagas: 'sim',
    identidade: { familia: 'mosaico', semente: 'mente-serena', matiz: 195, croma: 0.078, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio: 'retrato' } },
    equipa: [
      { nome: 'Ana Exemplo', titulo: 'Psicóloga clínica', cedula: '00003' },
      { nome: 'Bruno Exemplo', titulo: 'Psicólogo clínico', cedula: '00004' },
      { nome: 'Carla Exemplo', titulo: 'Psicóloga', cedula: '00005' },
    ],
  });
  for (const pedido of pedidos) {
    const { status, corpo } = await a.fazerPedido({ ...comuns, ...pedido });
    if (status !== 200) throw new Error(`O pedido de ${pedido.nome} falhou: ${JSON.stringify(corpo)}`);
  }

  const admin = await a.entrarNoPainel();
  const base = a.abrirBaseDeDados(app);
  try {
    // Os textos do site de exemplo
    const textos = {};
    for (const campo of ['frase', 'apresentacao', 'consultasOnde', 'linguas', 'horario', 'duracao', 'preco', 'desmarcacao', 'paraQuem', 'areas', 'comoTrabalho', 'primeiraConsulta', 'sobre', 'notaContacto']) {
      textos[campo] = EXEMPLO[campo];
    }
    // Como no site de exemplo: a mesma identidade (a Editorial, com o retrato), com as fotografias do consultório (as de
    // modelos/exemplo)
    await guardarNoPainel(admin, base, 'Inês Exemplo', { ...textos, identidade: EXEMPLO.identidade });
    for (const nome of ['Inês Exemplo', 'Marta Exemplo', 'Clínica Exemplo']) await juntarFotografiasDoExemplo(admin, clientePorNome(base, nome).id);
    // Os retratos, de modelos do Pexels: o da Inês (o do site de exemplo) e os da equipa da clínica
    await enviarImagem(admin, `/api/clientes/${clientePorNome(base, 'Inês Exemplo').id}/fotografia`, { fotografia: path.join(a.APP, 'modelos/exemplo', EXEMPLO.fotografia) });
    const clinica = clientePorNome(base, 'Clínica Exemplo');
    for (const [i, retrato] of ['equipa-ana', 'equipa-bruno', 'equipa-carla'].entries()) {
      await enviarImagem(admin, `/api/clientes/${clinica.id}/imagens`, { ficheiro: path.join(__dirname, 'fotografias', `${retrato}.jpg`) }, { tipo: 'equipa', membro: clinica.dados.equipa[i].id });
    }
    for (const nome of ['Inês Exemplo', 'Rui Exemplo', 'Marta Exemplo', 'Clínica Exemplo']) {
      const publicado = await a.publicar(admin, clientePorNome(base, nome).id);
      if (publicado.status !== 200) throw new Error(`Não consegui publicar ${nome}.`);
    }

    // Visitas e contactos modestos nos últimos 60 dias, para a app não mostrar zeros
    const ines = clientePorNome(base, 'Inês Exemplo');
    const inserir = base.bd.prepare('INSERT INTO estatisticas (cliente_id, dia, tipo, total) VALUES (?, ?, ?, ?)');
    for (let n = 0; n < 60; n++) {
      inserir.run(ines.id, a.diaLisboa(-n), 'visita', 3 + ((n * 5) % 7) + (n < 30 ? 1 : 0));
      if (n % 5 === 0) inserir.run(ines.id, a.diaLisboa(-n), 'whatsapp', 1);
      if (n % 9 === 0) inserir.run(ines.id, a.diaLisboa(-n), 'telefone', 1);
    }

    // Os horários livres, como no exemplo, e a sessão da Inês na app
    const cliente = await a.entrarComoCliente(admin, ines.id);
    const horas = [['10:00', 'consultorio'], ['18:30', 'online'], ['09:00', 'consultorio'], ['17:00', 'online']];
    const horariosLivres = proximosDiasUteis(4).map((dia, i) => ({ dia, hora: horas[i][0], onde: horas[i][1] }));
    await a.obter('/api/meu', { method: 'PATCH', ...a.json({ horariosLivres }, cliente) });
    await a.publicar(admin, ines.id);
    return { slug: ines.slug, cliente, admin, clinica: clientePorNome(base, 'Clínica Exemplo').slug, marta: clientePorNome(base, 'Marta Exemplo').slug };
  } finally {
    base.fechar();
  }
}

// A posição de um elemento na página (em px do CSS, a contar do topo da página)
const posicaoDe = (navegador, seletor) =>
  navegador.avaliar(`(() => {
    const elemento = document.querySelector(${JSON.stringify(seletor)});
    if (!elemento) return null;
    const r = elemento.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, largura: r.width, altura: r.height };
  })()`);

/**
 * Tira todas as capturas para a pasta. Devolve as posições que os vídeos precisam (o botão "Sem vagas" na app, etc.),
 * que também ficam em posicoes.json.
 */
async function capturarProduto(pasta) {
  fs.mkdirSync(pasta, { recursive: true });
  let app = await a.arrancarApp();
  let navegador;
  const posicoes = {};
  const guardar = (nome, imagem) => {
    fs.writeFileSync(path.join(pasta, `${nome}.png`), imagem);
    console.log(`  captura: ${nome}`);
  };
  try {
    const { slug, cliente, admin, clinica, marta } = await prepararDados(app);
    navegador = await abrirNavegador();
    // As famílias animam a abertura (a fotografia a descobrir-se, o título a subir): com "reduzir movimento", as capturas
    // saem já com tudo no sítio, e não a meio da animação
    await navegador.pedir('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await navegador.pedir('Network.enable');
    const [nomeCookie, valorCookie] = cliente.split('=');
    await navegador.pedir('Network.setCookie', { name: nomeCookie, value: valorCookie, domain: '127.0.0.1', path: '/' });

    // A página inteira, para deslizar dentro do telemóvel nos vídeos. O cabeçalho e a barra de baixo, que ficam
    // sempre no ecrã, saem em capturas à parte e escondem-se na página.
    const paginaInteira = async (nome, url, alturaMaxima) => {
      await navegador.abrir(a.BASE + url, { ...TELEMOVEL, escala: 2 });
      const fixos = await navegador.avaliar(`(() => {
        const fixos = [...document.querySelectorAll('body *')].filter((e) => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && e.getBoundingClientRect().height > 0);
        return fixos.map((e, i) => { e.dataset.fixo = i; const r = e.getBoundingClientRect(); return { y: r.top, altura: r.height }; });
      })()`);
      for (const fixo of fixos) {
        const lugar = fixo.y < 200 ? 'cabecalho' : 'barra';
        guardar(`${nome}-${lugar}`, await navegador.capturar({ y: fixo.y, largura: 390, altura: fixo.altura }));
        posicoes[`${nome}-${lugar}`] = fixo;
      }
      await navegador.avaliar(`document.querySelectorAll('[data-fixo]').forEach((e) => (e.style.visibility = 'hidden')), true`);
      const altura = Math.min(alturaMaxima, await navegador.avaliar('document.documentElement.scrollHeight'));
      guardar(nome, await navegador.capturar({ largura: 390, altura }));
    };

    // A página principal depois de abrir (para as stories do dia do lançamento)
    await navegador.abrir(`${a.BASE}/`, TELEMOVEL);
    guardar('principal-aberto', await navegador.capturar());

    // O site da Inês, com vagas, e os horários livres, como se veem ao deslizar até eles
    await navegador.abrir(`${a.BASE}/${slug}/`, TELEMOVEL);
    guardar('site', await navegador.capturar());
    await navegador.avaliar(`(() => {
      const titulo = [...document.querySelectorAll('h2')].find((h2) => h2.textContent.includes('Horários livres'));
      window.scrollTo(0, titulo.closest('section').getBoundingClientRect().top + scrollY - 60);
      return true;
    })()`);
    await esperar(300);
    guardar('site-horarios', await navegador.capturar());
    await paginaInteira('site-inteiro', `/${slug}/`, 3600);
    await navegador.abrir(`${a.BASE}/${slug}/`, COMPUTADOR);
    guardar('site-computador', await navegador.capturar());

    // Os sites de exemplo da página principal (modelos/exemplos), cada um de outra pessoa, noutra cidade e noutro desenho,
    // para as peças não mostrarem sempre a Inês (pesquisa/19). Sem a faixa «Este é um site de exemplo».
    for (const nome of EXEMPLOS_DA_PAGINA) {
      await navegador.abrir(`${a.BASE}/exemplos/${nome}`, TELEMOVEL);
      await navegador.avaliar(`document.querySelector('.faixa-exemplo')?.remove(), true`);
      await esperar(250);
      guardar(`exemplo-${nome}`, await navegador.capturar());
    }

    // A clínica: o topo, no telemóvel e no computador, e a equipa
    await navegador.abrir(`${a.BASE}/${clinica}/`, TELEMOVEL);
    guardar('clinica', await navegador.capturar());
    const equipa = await posicaoDe(navegador, '#equipa');
    guardar('clinica-equipa', await navegador.capturar({ y: equipa.y, largura: 390, altura: 844 }));
    await navegador.abrir(`${a.BASE}/${clinica}/`, COMPUTADOR);
    guardar('clinica-computador', await navegador.capturar());

    // A identidade com o tom e o croma (OKLCH) de uma cor, para a story 26
    const { hexParaRgb, rgbParaOklch } = await import(pathToFileURL(path.join(a.APP, 'src/lib/sites/identidade/cor.js')).href);
    const comCor = (familia, hex, semente, inicio) => {
      const [, croma, matiz] = rgbParaOklch(hexParaRgb(hex));
      return { familia, semente, matiz: Math.round(matiz), croma: Math.round(croma * 1000) / 1000, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio } };
    };

    // As quatro famílias, no mesmo site (o da Marta), cada uma com a sua cor, guardadas como no painel ("O aspeto do site",
    // que publica o site)
    const baseDasFamilias = a.abrirBaseDeDados(app);
    try {
      const idDaMarta = clientePorNome(baseDasFamilias, 'Marta Exemplo').id;
      for (const [familia, hex] of FAMILIAS_DA_STORY) {
        const resposta = await a.obter(`/api/clientes/${idDaMarta}/aspeto`, { method: 'PUT', ...a.json({ identidade: comCor(familia, hex, 'marta-exemplo', 'retrato') }, admin) });
        if (!resposta.ok) throw new Error(`O aspeto da Marta em ${familia} não se guardou (${resposta.status}).`);
        await navegador.abrir(`${a.BASE}/${marta}/`, TELEMOVEL);
        guardar(`familia-${familia}`, await navegador.capturar());
      }
    } finally {
      baseDasFamilias.fechar();
    }

    // A secção "Experimenta" da página principal (story 28): o site que a pré-visualização devolve enquanto se escreve o
    // nome e depois com as outras duas propostas, à largura de um telemóvel. As propostas são as que a página dá a cada
    // nome (/api/experimenta) e, como lá, a família escolhida fica enquanto se escreve, se voltar a aparecer. O resto das
    // respostas é o da secção (RESTO, em app/modelos/principal/experimenta.js). A posição do nome serve para o vídeo o
    // fazer brilhar, como na página (só quando a família não muda).
    const propostasDe = async (nome) => {
      const html = await (await fetch(`${a.BASE}/api/experimenta?${new URLSearchParams({ nome })}`)).text();
      const propostas = [...html.matchAll(/data-identidade="([^"]+)"/g)].map(([, json]) => JSON.parse(json.replace(/&quot;/g, '"').replace(/&amp;/g, '&')));
      if (propostas.length !== 3) throw new Error(`A secção "Experimenta" não deu três propostas para ${nome}.`);
      return propostas;
    };
    const daInes = (await propostasDe('Inês Exemplo'))[0];
    const naMesmaFamilia = (propostas) => propostas.find((proposta) => proposta.familia === daInes.familia) ?? propostas[0];
    const daJoana = await propostasDe('Joana Silva');
    const escolhidaDaJoana = naMesmaFamilia(daJoana);
    const outrasDaJoana = daJoana.filter((proposta) => proposta !== escolhidaDaJoana);
    for (const [n, mudancas] of [
      { nome: 'Inês Exemplo', identidade: daInes },
      { nome: 'Joana', identidade: naMesmaFamilia(await propostasDe('Joana')) },
      { nome: 'Joana Silva', identidade: escolhidaDaJoana },
      { nome: 'Joana Silva', identidade: outrasDaJoana[0] },
      { nome: 'Joana Silva', identidade: outrasDaJoana[1] },
    ].entries()) {
      posicoes[`experimenta-${n}-familia`] = mudancas.identidade.familia;
      const resposta = await fetch(`${a.BASE}/api/pre-visualizar-pedido`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ respostas: { ...RESTO_DA_EXPERIENCIA, ...mudancas }, fotografiasDoExemplo: true }),
      });
      if (!resposta.ok) throw new Error(`A pré-visualização da experiência falhou (${resposta.status}).`);
      // Põe o site numa página da mesma origem (para as folhas de estilo, as letras e as fotografias abrirem), pelo
      // protocolo do navegador: com document.write, a avaliação ficava à espera para sempre
      await navegador.abrir(`${a.BASE}/termos`, TELEMOVEL);
      const { frameTree } = await navegador.pedir('Page.getFrameTree');
      await navegador.pedir('Page.setDocumentContent', { frameId: frameTree.frame.id, html: await resposta.text() });
      // As fotografias "lazy" fora do ecrã nunca acabariam de carregar
      await navegador.avaliar(`document.querySelectorAll('img').forEach((imagem) => (imagem.loading = 'eager')), true`);
      let pronto = false;
      for (let i = 0; i < 100 && !pronto; i++) {
        await esperar(100);
        pronto = await navegador.avaliar(
          `document.readyState === 'complete' && [...document.querySelectorAll('link[rel="stylesheet"]')].every((ligacao) => ligacao.sheet) && [...document.images].every((imagem) => imagem.complete)`,
        );
      }
      if (!pronto) throw new Error('O site da experiência não acabou de carregar.');
      await navegador.avaliar('document.fonts.ready.then(() => true)');
      await esperar(400);
      guardar(`experimenta-${n}`, await navegador.capturar());
      posicoes[`experimenta-${n}-nome`] = await posicaoDe(navegador, '.topo__nome');
    }

    // A app (redesenhada a 19/11/2026: a barra das partes fica fixa ao fundo do ecrã): o início (o cartão do site e as
    // vagas), as visitas (em «O site») e as vagas, antes e depois do toque em "Sem vagas".
    // Cada captura é o ecrã do telemóvel depois de deslizar até à zona, com a barra em baixo, como na app. Um recorte da
    // página (como nas outras capturas) desenhava a barra fixa a meio da imagem.
    const ecraDaApp = async (seletor, acima = 14) => {
      await navegador.avaliar(`(() => {
        const zona = document.querySelector(${JSON.stringify(seletor)});
        const topo = zona.getBoundingClientRect().top + scrollY;
        // Espaço por baixo, para a zona conseguir subir até ao cimo do ecrã
        document.querySelector('main').style.minHeight = (topo + 1400) + 'px';
        window.scrollTo(0, Math.round(topo - ${acima}));
        return true;
      })()`);
      await esperar(250);
      return navegador.capturar();
    };
    // O cartão «Põe a app pronta» (de quem acabou de ter o site no ar) fica fechado, como a quem já pôs a app pronta.
    await navegador.avaliar(`localStorage.setItem('consultorio-aberto:app-pronta-fechada', 'sim'), true`);
    await navegador.abrir(`${a.BASE}/meu/`, TELEMOVEL);
    // No cartão do site, o endereço público em vez do da app de testes
    await navegador.avaliar(`(() => { const endereco = document.querySelector('.site-cartao__endereco'); if (endereco) endereco.textContent = 'consultorioaberto.pt/ines-exemplo'; return true; })()`);
    guardar('app', await navegador.capturar());
    await navegador.abrir(`${a.BASE}/meu/#site`, TELEMOVEL);
    await esperar(300);
    // «O site» começa pelas visitas, que é o que a peça mostra
    guardar('app-visitas', await navegador.capturar());
    await navegador.abrir(`${a.BASE}/meu/#vagas`, TELEMOVEL);
    await esperar(300);
    // As vagas no cimo do ecrã, 18 px abaixo do topo
    guardar('app-vagas', await ecraDaApp('section[aria-labelledby="t-vagas"]', 18));
    // Onde toca o dedo do vídeo (story 4), no ecrã
    posicoes.toqueSemVagas = await navegador.avaliar(`(() => { const r = document.querySelector('.opcao-vagas--nao').getBoundingClientRect(); return { x: r.left + r.width * 0.42, y: r.top + r.height * 0.5 }; })()`);
    await navegador.avaliar(`document.querySelector('.opcao-vagas--nao').click(), true`);
    for (let i = 0; i < 50 && !(await navegador.avaliar(`/Guardado/.test(document.body.innerText)`)); i++) await esperar(100);
    await esperar(400);
    // O «Guardado» aparece por cima da barra e sai sozinho: na captura, fica só a escolha nova (o vídeo passa de uma
    // captura para a outra, com as vagas no mesmo sítio)
    await navegador.avaliar(`document.querySelector('.meu__mensagem')?.remove(), true`);
    await esperar(150);
    guardar('app-sem-vagas', await navegador.capturar());

    // O site já sem vagas (a app publica-o sozinha) e a página dos colegas com vagas
    for (let i = 0; i < 60 && !/Lista de espera/.test(await a.texto(`/${slug}/`)); i++) await esperar(250);
    await navegador.abrir(`${a.BASE}/${slug}/`, TELEMOVEL);
    guardar('site-sem-vagas', await navegador.capturar());
    posicoes.contactos = await posicaoDe(navegador, '#contactos');
    guardar('site-lista-de-espera', await navegador.capturar({ y: posicoes.contactos.y, largura: 390, altura: 844 }));
    await paginaInteira('site-sem-vagas-inteiro', `/${slug}/`, 99999);
    // A página dos colegas, já a deslizar até eles: os cartões (a cara, as vagas, as áreas em comum) é que se querem ver
    await navegador.abrir(`${a.BASE}/rede/${slug}`, TELEMOVEL);
    await navegador.avaliar(`(() => { window.scrollTo(0, document.querySelector('.colegas').getBoundingClientRect().top + scrollY - 24); return true; })()`);
    await esperar(300);
    guardar('rede', await navegador.capturar());
    await navegador.abrir(`${a.BASE}/psicologos/braga`, TELEMOVEL);
    guardar('diretorio', await navegador.capturar());

    // A agenda (app/src/lib/agenda/agenda.js): o horário da semana na app, uma hora pedida no site («Ficou marcado?») e as
    // horas no site. Com as vagas abertas outra vez; o aviso de férias vem depois (fecharia os dias dele).
    const horarioDaSemana = { 2: [{ de: '14:00', ate: '19:00', onde: 'consultorio' }], 4: [{ de: '14:00', ate: '19:00', onde: 'consultorio' }], 5: [{ de: '09:00', ate: '13:00', onde: 'online' }] };
    await a.obter('/api/meu', { method: 'PATCH', ...a.json({ vagas: 'sim', formaDeMarcar: 'horas', agenda: { semanas: 2, profissionais: { eu: { duracao: 50, intervalo: 10, horario: horarioDaSemana } } } }, cliente) });
    // Quem marca por horas livres tem a agenda no início da app, por baixo das vagas
    await navegador.abrir(`${a.BASE}/meu/`, TELEMOVEL);
    guardar('app-agenda', await ecraDaApp('section[aria-labelledby="t-agenda"]', 28));
    guardar('app-agenda-horario', await ecraDaApp('.agenda-dias', 230));
    guardar('app-agenda-horas', await ecraDaApp('.agenda-legenda', 130));
    // Um paciente toca na primeira hora livre do site: fica pedida, e a app pergunta «Ficou marcado?»
    const [, primeiraHora] = (await a.texto(`/${slug}/`)).match(/data-quando="([^"]+)" data-quem="eu"/) ?? [];
    await a.obter('/api/estatisticas', { method: 'POST', headers: { 'x-forwarded-for': '10.9.9.9', 'user-agent': 'Mozilla/5.0' }, body: JSON.stringify({ site: slug, tipo: 'horario', quando: primeiraHora, quem: 'eu' }) });
    await navegador.abrir(`${a.BASE}/meu/`, TELEMOVEL);
    guardar('app-agenda-pedida', await ecraDaApp('.agenda-pedida', 140));
    await navegador.abrir(`${a.BASE}/${slug}/`, TELEMOVEL);
    await navegador.avaliar(`(() => { window.scrollTo(0, document.getElementById('horarios').getBoundingClientRect().top + scrollY - 60); return true; })()`);
    await esperar(300);
    guardar('site-horas', await navegador.capturar());

    // As vagas outra vez abertas, e um aviso de férias no topo do site
    const aviso = 'Estou de férias até dia 3. Respondo às mensagens a partir de dia 4, por ordem de chegada.';
    await a.obter('/api/meu', { method: 'PATCH', ...a.json({ vagas: 'sim', aviso: { texto: aviso, ate: a.diaLisboa(5) } }, cliente) });
    for (let i = 0; i < 60 && !(await a.texto(`/${slug}/`)).includes('Estou de férias'); i++) await esperar(250);
    await navegador.abrir(`${a.BASE}/${slug}/`, TELEMOVEL);
    guardar('site-aviso', await navegador.capturar());

    // O assistente: em cada estado, as respostas até aí (o assistente guarda-as no browser) e o passo certo
    await navegador.abrir(`${a.BASE}/comecar`, ASSISTENTE);
    let acumuladas = { ...RESPOSTAS_INICIAIS };
    for (const [n, estado] of ESTADOS_DO_ASSISTENTE.entries()) {
      acumuladas = { ...acumuladas, ...estado.respostas };
      await navegador.avaliar(`localStorage.setItem('consultorio-aberto:pedido', ${JSON.stringify(JSON.stringify(acumuladas))}), true`);
      await navegador.abrir(`${a.BASE}/comecar`, ASSISTENTE);
      // Espera pela pré-visualização (o site pede-se ao servidor pouco depois de as respostas mudarem)
      for (let i = 0; i < 60 && !(await navegador.avaliar(`!!document.querySelector('.moldura iframe')?.contentDocument?.querySelector('main')`)); i++) await esperar(100);
      await esperar(600);
      // Avança até ao passo do estado, pelo nome; se o "Continuar" não avança, é um passo opcional (as fotografias), que
      // fica para depois
      const passoAtual = () => navegador.avaliar(`document.querySelector('form.passo')?.dataset.passo`);
      for (let i = 0; i < 20 && (await passoAtual()) !== estado.passo; i++) {
        const antes = await passoAtual();
        await navegador.avaliar(`document.querySelector('.navegacao__seguinte').click(), true`);
        await esperar(150);
        if ((await passoAtual()) === antes) {
          await navegador.avaliar(`document.querySelector('.navegacao .botao--texto')?.click(), true`);
          await esperar(150);
        }
      }
      if ((await passoAtual()) !== estado.passo) throw new Error(`O /comecar não chegou ao passo «${estado.passo}» (ficou em «${await passoAtual()}»).`);
      await esperar(1400);
      // No passo das propostas, cada cartão tem a miniatura do site (componentes/pedido/MiniaturaDoSite.js): espera pelas três
      if (estado.passo === 'propostas') {
        const prontas = `document.querySelectorAll('.miniatura[data-pronta="sim"]').length >= document.querySelectorAll('.proposta').length`;
        for (let i = 0; i < 60 && !(await navegador.avaliar(prontas)); i++) await esperar(100);
        await esperar(400);
      }
      const progresso = await navegador.avaliar(`(() => {
        const barra = document.querySelector('.progresso').getBoundingClientRect();
        const texto = document.querySelector('.progresso__texto').getBoundingClientRect();
        return { x: barra.left - 4, y: barra.top - 6 + scrollY, largura: barra.width + 8, altura: texto.bottom - barra.top + 12 };
      })()`);
      guardar(`comecar-${n}-progresso`, await navegador.capturar(progresso));
      // Só o conteúdo do passo: o formulário ocupa a altura toda do painel, com a pergunta ao meio
      const perguntas = await navegador.avaliar(`(() => {
        const zonas = [...document.querySelector('.passo').children].map((filho) => filho.getBoundingClientRect()).filter((r) => r.height > 0);
        const esquerda = Math.min(...zonas.map((r) => r.left));
        const topo = Math.min(...zonas.map((r) => r.top));
        return { x: esquerda - 8, y: topo - 8 + scrollY, largura: Math.max(...zonas.map((r) => r.right)) - esquerda + 16, altura: Math.max(...zonas.map((r) => r.bottom)) - topo + 16 };
      })()`);
      guardar(`comecar-${n}-perguntas`, await navegador.capturar(perguntas));
      guardar(`comecar-${n}-site`, await navegador.capturar(await posicaoDe(navegador, '.moldura iframe')));
    }
    await navegador.avaliar(`localStorage.clear(), true`);

    // Os papéis, como saem na impressora. Com um domínio, o cartaz e os cartões mostram-no em vez do endereço da app
    // (e o site deixa de abrir no endereço da app: por isso fica para o fim).
    const base = a.abrirBaseDeDados(app);
    try {
      await guardarNoPainel(admin, base, 'Inês Exemplo', { dominio: 'inesexemplo.pt' });
    } finally {
      base.fechar();
    }
    await navegador.pedir('Emulation.setEmulatedMedia', { media: 'print' });
    for (const peca of ['consentimento', 'contrato', 'cartaz-qr']) {
      await navegador.abrir(`${a.BASE}/meu/imprimir/${peca}`, A4);
      guardar(`papel-${peca}`, await navegador.capturar({ largura: A4.largura, altura: A4.altura }));
    }
    await navegador.abrir(`${a.BASE}/meu/imprimir/cartao-grafica`, { largura: 344, altura: 231, escala: 3 });
    guardar('papel-cartao', await navegador.capturar({ largura: 344, altura: 231 }));
    await navegador.pedir('Emulation.setEmulatedMedia', { media: '' });

    // Antes de abrir: a página principal com a lista e a calculadora a levar a ela
    await app.parar();
    app = await a.arrancarApp({ pasta: app.pasta, env: { CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
    await navegador.abrir(`${a.BASE}/`, TELEMOVEL);
    guardar('principal', await navegador.capturar());
    const lista = await posicaoDe(navegador, '#lista');
    guardar('principal-lista', await navegador.capturar({ y: lista.y, largura: 390, altura: 844 }));
    await navegador.abrir(`${a.BASE}/quanto-cobrar`, TELEMOVEL);
    guardar('calculadora', await navegador.capturar());
    const resultado = await posicaoDe(navegador, '.resultado');
    guardar('calculadora-resultado', await navegador.capturar({ y: resultado.y - 24, largura: 390, altura: 844 }));
    guardar('calculadora-preco', await navegador.capturar(resultado));
    // Para onde vai cada consulta, sem o botão de partilhar
    await navegador.avaliar(`document.querySelector('.calculadora__reparticao .acoes').style.display = 'none', true`);
    guardar('calculadora-reparticao', await navegador.capturar(await posicaoDe(navegador, '.calculadora__reparticao')));
    // As contas, sem as notas do fim (se houver)
    await navegador.avaliar(`document.querySelector('.contas__notas')?.remove(), true`);
    guardar('calculadora-contas', await navegador.capturar(await posicaoDe(navegador, 'section[aria-labelledby="t-contas"]')));

    // As ferramentas grátis e um guia
    await navegador.abrir(`${a.BASE}/consentimento-informado`, TELEMOVEL);
    guardar('consentimento', await navegador.capturar());
    await navegador.abrir(`${a.BASE}/guias/quanto-cobrar-por-consulta-de-psicologia`, TELEMOVEL);
    guardar('guia', await navegador.capturar());

    // A página de quem confirmou a inscrição: o lugar na fila (com 36 pessoas inventadas à frente) e a ligação para convidar
    const baseDaLista = a.abrirBaseDeDados(app);
    try {
      const inserir = baseDaLista.bd.prepare('INSERT INTO lista_lancamento (email, profissao, origem, token, criado_em, confirmado_em, email_base) VALUES (?, ?, ?, ?, ?, ?, ?)');
      const agora = new Date().toISOString();
      for (let n = 1; n <= 37; n++) inserir.run(`pessoa${n}@example.com`, 'psicologia', 'instagram', `token-${n}`, agora, agora, `pessoa${n}@example.com`);
    } finally {
      baseDaLista.fechar();
    }
    await navegador.abrir(`${a.BASE}/lancamento/confirmar?t=token-37`, TELEMOVEL);
    // Na imagem, o endereço público em vez do da app de testes
    await navegador.avaliar(`(() => { const campo = document.querySelector('.fila__ligacao'); campo.value = campo.value.replace(/^https?:\\/\\/[^/]+/, 'consultorioaberto.pt'); return true; })()`);
    guardar('confirmar-fila', await navegador.capturar());

    fs.writeFileSync(path.join(pasta, 'posicoes.json'), JSON.stringify(posicoes, null, 2));
    return posicoes;
  } finally {
    await navegador?.fechar();
    await app.parar();
    fs.rmSync(app.pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

module.exports = { capturarProduto };

// node marketing/fonte/capturas.cjs <pasta>: só as capturas, para as ver
if (require.main === module) {
  capturarProduto(path.resolve(process.argv[2] ?? 'capturas')).catch((erro) => {
    console.error(erro);
    process.exitCode = 1;
  });
}
