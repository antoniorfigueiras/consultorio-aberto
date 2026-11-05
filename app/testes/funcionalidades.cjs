// O diretório, as peças para imprimir, a pré-visualização dos links partilhados e o que a app mostra
const fs = require('node:fs');
const path = require('node:path');
const {
  BASE, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, exigir, fazerPedido, fotografia, json, obter, publicar, texto, verificar,
} = require('./ajudas.cjs');

const QRCode = exigir('qrcode');
const antesDe = (html, a, b) => html.indexOf(a) > -1 && html.indexOf(b) > -1 && html.indexOf(a) < html.indexOf(b);

const PESSOAS = [
  { nome: 'Ana Braga', onde: 'ambos', cidade: 'Braga', vagas: 'sim', areas: ['Ansiedade', 'Luto'], foto: true },
  { nome: 'Bruno Porto', onde: 'consultorio', cidade: 'Porto', vagas: 'nao', areas: ['Depressão'], titulo: 'Psicólogo clínico' },
  { nome: 'Carla Online', onde: 'online', cidade: '', vagas: 'poucas', areas: ['Ansiedade'] },
  { nome: 'Dora Fora', onde: 'consultorio', cidade: 'Braga', vagas: 'sim', areas: ['Ansiedade'] },
  { nome: 'Eva Revisao', onde: 'consultorio', cidade: 'Braga', vagas: 'sim', areas: ['Ansiedade'] },
];

executar(async () => {
  const app = await arrancarApp({ env: { URL_PUBLICO: BASE } });
  try {
    const foto = await fotografia();
    for (const { foto: comFoto, ...pessoa } of PESSOAS) await fazerPedido(pessoa, { foto: comFoto ? foto : null });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const id = (nome) => base.cliente(nome);
    for (const nome of ['Ana Braga', 'Bruno Porto', 'Carla Online', 'Dora Fora']) await publicar(admin, id(nome).id);
    const ana = await entrarComoCliente(admin, id('Ana Braga').id);
    const bruno = await entrarComoCliente(admin, id('Bruno Porto').id);
    const dora = await entrarComoCliente(admin, id('Dora Fora').id);
    const eva = await entrarComoCliente(admin, id('Eva Revisao').id);

    // A Dora sai do diretório na app
    let r = await obter('/api/meu', { method: 'PATCH', ...json({ diretorio: 'nao' }, dora) });
    verificar('sair do diretório na app', r.status === 200 && (await r.json()).diretorio === 'nao');
    r = await obter('/api/meu', { method: 'PATCH', ...json({ diretorio: 'talvez' }, dora) });
    verificar('valor inválido para o diretório é recusado', r.status === 400);

    // ---------- Diretório ----------
    let html = await texto('/psicologos');
    verificar('/psicologos mostra os publicados', ['Ana Braga', 'Bruno Porto', 'Carla Online'].every((nome) => html.includes(nome)));
    verificar('não mostra quem saiu, quem está por rever nem o exemplo', !html.includes('Dora Fora') && !html.includes('Eva Revisao') && !html.includes('Inês Exemplo'));
    verificar('quem tem vagas aparece primeiro', antesDe(html, 'Ana Braga', 'Carla Online') && antesDe(html, 'Carla Online', 'Bruno Porto'));
    verificar('filtros de cidade e online', html.includes('href="/psicologos/braga"') && html.includes('href="/psicologos/porto"') && html.includes('href="/psicologos/online"'));
    verificar('mostra "Sem vagas de momento" e o preço', html.includes('Sem vagas de momento') && html.includes('Consultas de 50 minutos · 55 €'));

    html = await texto('/psicologos/braga');
    const [principal, online] = html.split('Também dão consultas online');
    verificar('/psicologos/braga: a Ana na lista da cidade', principal.includes('Ana Braga') && !principal.includes('Carla Online') && !principal.includes('Bruno Porto'));
    verificar('/psicologos/braga: a Carla em "Também dão consultas online"', online?.includes('Carla Online'));
    verificar('título com a cidade', html.includes('<title>Psicólogos em Braga · Consultório Aberto</title>'));
    html = await texto('/psicologos/braga?area=Luto');
    verificar('filtro de área (Luto): só a Ana', html.includes('Ana Braga') && !html.includes('Carla Online'));
    html = await texto('/psicologos/online');
    verificar('/psicologos/online: Ana e Carla, sem o Bruno', html.includes('Ana Braga') && html.includes('Carla Online') && !html.includes('Bruno Porto'));
    verificar('cidade sem ninguém dá 404', (await obter('/psicologos/lisboa')).status === 404);

    // ---------- Peças para imprimir ----------
    html = await texto('/meu/imprimir/consentimento', ana);
    verificar('consentimento preenchido', html.includes('Ana Braga') && html.includes('cédula profissional n.º 11111') && html.includes('Ordem dos Psicólogos Portugueses') && html.includes('55 €'));
    // O consentimento e o contrato já foram revistos (documentosRevistos em modelos/imprimir/config.json): sem o aviso
    verificar('consentimento: editável, já revisto (sem o aviso), sem campos por preencher', html.includes('contenteditable="true"') && !html.includes('Modelo por rever') && !/\{\{/.test(html));
    verificar('consentimento da Ana (com online) fala das consultas online', html.includes('<h2>Consultas online</h2>'));
    html = await texto('/meu/imprimir/consentimento', bruno);
    verificar('consentimento do Bruno (só presencial) não fala de online', !html.includes('<h2>Consultas online</h2>') && html.includes('Psicólogo clínico'));
    for (const [peca, revisto] of [['contrato', true], ['privacidade-pacientes', false], ['registo-tratamentos', false]]) {
      html = await texto(`/meu/imprimir/${peca}`, ana);
      verificar(
        `${peca}: abre preenchido, ${revisto ? 'já revisto' : 'com o aviso de revisão'}`,
        html.includes('Ana Braga') && !/\{\{/.test(html) && html.includes('Modelo por rever') !== revisto,
      );
    }

    // ---------- A barra de formatação e as versões guardadas dos documentos ----------
    html = await texto('/meu/imprimir/consentimento', ana);
    verificar(
      'os documentos têm a barra de formatação, e na app as mudanças guardam-se',
      html.includes('data-editor') && html.includes('data-guardar="/api/meu/documentos/consentimento"') && html.includes('ficam guardadas na tua app'),
    );
    const mudado = '<section class="folha documento" onclick="x"><h1>Consentimento da Ana</h1><p>Texto meu, <b>forte</b> e <u>sublinhado</u>.</p><script>alert(1)</script><img src=x onerror=alert(2)></section>';
    let resposta = await obter('/api/meu/documentos/consentimento', { method: 'PUT', ...json({ html: mudado }, ana) });
    verificar('guardar uma versão mudada', resposta.status === 200);
    html = await texto('/meu/imprimir/consentimento', ana);
    verificar('e a app mostra-a', html.includes('Consentimento da Ana') && html.includes('Texto meu, <b>forte</b> e <u>sublinhado</u>.') && html.includes('data-editado'));
    verificar('limpa: sem scripts, sem atributos que corram código e sem imagens', !html.includes('alert(1)') && !html.includes('onclick="x"') && !html.includes('onerror'));
    verificar('cada cliente só vê as suas versões', !(await texto('/meu/imprimir/consentimento', bruno)).includes('Consentimento da Ana'));
    resposta = await obter('/api/meu/documentos/consentimento', { method: 'PUT', ...json({ html: mudado }) });
    verificar('sem sessão, não se guarda', resposta.status === 401);
    resposta = await obter('/api/meu/documentos/cartoes', { method: 'PUT', ...json({ html: mudado }, ana) });
    verificar('os cartões não se editam', resposta.status === 404 && !(await texto('/meu/imprimir/cartoes', ana)).includes('data-editor'));
    resposta = await obter('/api/meu/documentos/consentimento', { method: 'DELETE', ...json({}, ana) });
    html = await texto('/meu/imprimir/consentimento', ana);
    verificar('repor o texto original volta ao modelo', resposta.status === 200 && !html.includes('Consentimento da Ana') && html.includes('<h2>O acompanhamento</h2>'));

    const endereco = `${BASE}/${id('Ana Braga').slug}/`;
    const qrEsperado = await QRCode.toString(endereco, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1F2A44', light: '#0000' } });
    html = await texto('/meu/imprimir/cartoes', ana);
    verificar('cartões: 10 frentes e 10 versos', (html.match(/class="cartao cartao--frente"/g) ?? []).length === 10 && (html.match(/class="cartao cartao--verso"/g) ?? []).length === 10);
    verificar('cartões: o QR leva ao site da Ana', html.includes(qrEsperado), endereco);
    verificar('cartões: sem aviso de revisão nem texto editável', !html.includes('Modelo por rever') && !html.includes('contenteditable'));
    html = await texto('/meu/imprimir/cartao-grafica', ana);
    verificar('cartão para a gráfica: 91 × 61 mm, frente e verso', html.includes('size: 91mm 61mm') && html.includes('cartao-grafica--frente') && html.includes('cartao-grafica--verso'));
    html = await texto('/meu/imprimir/cartaz-qr', ana);
    verificar('cartaz com QR', html.includes('Marque a sua consulta') && html.includes(qrEsperado));

    // Os cartões, o cartaz e a imagem das vagas têm o desenho do site (lib/sites/pecas.js): a família, as cores, as
    // letras e o monograma; os documentos ficam com as cores da profissão
    const { familia } = id('Ana Braga').dados.identidade;
    const comDesenho = (pagina) => pagina.includes(`class="peca peca--`) && pagina.includes(` desenho desenho--${familia}"`) && pagina.includes("src:url('/recursos/sites/letras/") && pagina.includes('--acento-texto:') && pagina.includes('class="cartaz__monograma"') !== pagina.includes('class="cartao__monograma"');
    verificar('o cartaz e os cartões têm a família, as cores, as letras e o monograma do site', comDesenho(html) && comDesenho(await texto('/meu/imprimir/cartoes', ana)));
    html = await texto('/meu/imprimir/consentimento', ana);
    verificar('os documentos, não: ficam com as cores da profissão', html.includes('<html lang="pt-PT" style="--acento: #') && !html.includes(' desenho desenho--'));
    html = await texto('/meu/', ana);
    verificar('a imagem das vagas leva o desenho do site e as letras dele', html.includes(`familia\\":\\"${familia}\\"`) && html.includes('/recursos/sites/letras/'));

    verificar('peça desconhecida dá 404', (await obter('/meu/imprimir/nao-existe', { headers: { cookie: ana } })).status === 404);
    r = await obter('/meu/imprimir/consentimento');
    verificar('sem sessão volta à entrada da app', r.status === 303 && r.headers.get('location') === '/meu/');
    html = await texto(`/meu/imprimir/contrato?cliente=${id('Bruno Porto').id}`, admin);
    verificar('no painel, abre a peça de qualquer cliente', html.includes('Bruno Porto') && html.includes(`href="/painel/${id('Bruno Porto').id}"`));
    html = await texto(`/meu/imprimir/contrato?cliente=${id('Bruno Porto').id}`, ana);
    verificar('um cliente não abre as peças de outro', html.includes('Ana Braga') && !html.includes('Bruno Porto'));
    r = await obter('/recursos/imprimir/imprimir.css');
    verificar('CSS de impressão disponível', r.status === 200 && r.headers.get('content-type').startsWith('text/css'));
    verificar('os modelos HTML não se descarregam', (await obter('/recursos/imprimir/pagina.html')).status === 404);

    // ---------- Pré-visualização dos links ----------
    const anaSite = fs.readFileSync(path.join(app.publicar, id('Ana Braga').slug, 'index.html'), 'utf8');
    // A imagem da partilha é a desenhada ao publicar (lib/sites/partilha.js), com o desenho do site
    const partilhaDe = (html) => {
      const inicio = `<meta property="og:image" content="${endereco}`;
      const nome = html.includes(inicio) ? html.slice(html.indexOf(inicio) + inicio.length).split('"')[0] : '';
      return /^partilha-[a-f0-9]{10}\.jpg$/.test(nome) ? nome : null;
    };
    verificar('site publicado com og:url e a imagem da partilha', anaSite.includes(`<meta property="og:url" content="${endereco}">`) && fs.existsSync(path.join(app.publicar, id('Ana Braga').slug, partilhaDe(anaSite) ?? '-')));
    const brunoSite = fs.readFileSync(path.join(app.publicar, id('Bruno Porto').slug, 'index.html'), 'utf8');
    verificar('sem fotografia, também com a imagem da partilha (com o monograma)', brunoSite.includes('property="og:url"') && brunoSite.includes('property="og:image"'));

    // ---------- A app ----------
    html = await texto('/meu/', ana);
    verificar('app com site publicado: Partilhar, Diretório e Imprimir', html.includes('Partilhar') && html.includes('Aparecer no diretório') && (html.match(/href="\/meu\/imprimir\//g) ?? []).length === 7);
    html = await texto('/meu/', eva);
    verificar('app com site por rever: sem Partilhar', !html.includes('t-partilhar') && html.includes('Aparecer no diretório'));
    base.fechar();
  } finally {
    await app.parar();
  }
});
