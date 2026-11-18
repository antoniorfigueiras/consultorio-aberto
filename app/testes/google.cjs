// Aparecer no Google: sitemap.xml e robots.txt da app, páginas do diretório, fotografias leves (WebP), termos e acordo de dados
const fs = require('node:fs');
const path = require('node:path');
const {
  BASE, abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, exigir, fazerPedido, fotografia, guardarNoPainel, obter, publicar, texto, verificar,
} = require('./ajudas.cjs');

const sharp = exigir('sharp');

executar(async () => {
  const app = await arrancarApp({ env: { URL_PUBLICO: BASE } });
  try {
    const foto = await fotografia({ largura: 1200, altura: 1500 });
    await fazerPedido({ nome: 'Ana Braga', cidade: 'Braga', onde: 'ambos' }, { foto });
    await fazerPedido({ nome: 'Bruno Braga', cidade: 'Braga', vagas: 'nao' });
    await fazerPedido({ nome: 'Carla Dominio', cidade: 'Porto' });
    await fazerPedido({ nome: 'Dora Rever', cidade: 'Faro' });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [ana, bruno, carla, dora] = ['Ana Braga', 'Bruno Braga', 'Carla Dominio', 'Dora Rever'].map((nome) => base.cliente(nome));
    await guardarNoPainel(admin, base, 'Carla Dominio', { dominio: 'carla.test' });
    for (const cliente of [ana, bruno, carla]) await publicar(admin, cliente.id);

    // ---------- sitemap.xml e robots.txt da app ----------
    let r = await obter('/sitemap.xml');
    const sitemap = await r.text();
    verificar('o sitemap.xml existe', r.status === 200 && r.headers.get('content-type').includes('xml'));
    verificar('com a página principal, o diretório e as cidades', [`${BASE}/`, `${BASE}/psicologos`, `${BASE}/psicologos/braga`, `${BASE}/psicologos/porto`, `${BASE}/quanto-cobrar`].every((url) => sitemap.includes(`<loc>${url}</loc>`)));
    verificar('com os sites sem domínio próprio', sitemap.includes(`<loc>${BASE}/${ana.slug}/</loc>`) && sitemap.includes(`<loc>${BASE}/${bruno.slug}/</loc>`));
    verificar('sem os sites com domínio (têm sitemap no domínio) nem os por rever', !sitemap.includes(carla.slug) && !sitemap.includes(dora.slug) && !sitemap.includes('/psicologos/faro'));
    verificar('sem o painel nem a app', !sitemap.includes('/painel') && !sitemap.includes('/meu'));
    r = await obter('/robots.txt');
    const robots = await r.text();
    verificar('o robots.txt deixa de fora o painel, a app e as rotas internas', r.status === 200 && ['Disallow: /painel', 'Disallow: /meu', 'Disallow: /api/', 'Disallow: /pre-visualizar'].every((linha) => robots.includes(linha)), robots);
    verificar('e indica o sitemap', robots.includes(`Sitemap: ${BASE}/sitemap.xml`));

    // ---------- Páginas do diretório ----------
    let html = await texto('/psicologos/braga?area=Ansiedade');
    verificar('o diretório tem endereço canónico, sem os filtros', html.includes(`<link rel="canonical" href="${BASE}/psicologos/braga"/>`));
    verificar('a descrição diz quantos há e quantos têm vagas', html.includes('Psicólogos em Braga: 2 psicólogos, 1 com vagas agora.'));
    const dados = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? '{}');
    verificar('com a lista para o Google (schema.org)', dados['@type'] === 'ItemList' && dados.itemListElement?.length === 2 && dados.itemListElement[0].item.url === `${BASE}/${ana.slug}/`, JSON.stringify(dados).slice(0, 160));
    html = await texto('/psicologos');
    verificar('a página principal do diretório também', html.includes(`<link rel="canonical" href="${BASE}/psicologos"/>`) && html.includes('3 psicólogos, 2 com vagas agora.'));
    const lista = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? '{}');
    verificar('quem tem domínio aparece com o domínio', lista.itemListElement?.some((item) => item.item.url === 'https://carla.test'));

    // ---------- Fotografias leves (WebP) ----------
    const pasta = path.join(app.publicar, ana.slug);
    const fotoJpg = base.cliente('Ana Braga').dados.fotografia;
    const webp = (largura) => path.join(pasta, fotoJpg.replace('.jpg', `-${largura}.webp`));
    verificar('o site publicado tem a fotografia em WebP, em 480 e 860 de largura', fs.existsSync(webp(480)) && fs.existsSync(webp(860)));
    // Lidas para a memória primeiro: o sharp, com o caminho, deixa o ficheiro aberto e o Windows não o deixa apagar no fim
    const largura = async (ficheiro) => (await sharp(fs.readFileSync(ficheiro)).metadata()).width;
    verificar('com as larguras certas', (await largura(webp(480))) === 480 && (await largura(webp(860))) === 860);
    verificar('mais leves do que a JPG', fs.statSync(webp(860)).size < fs.statSync(path.join(pasta, fotoJpg)).size);
    const indice = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
    // A fotografia de teste tem 1200 de largura: a última versão tem a largura dela, com o nome da de 1280 (lib/imagens/fotografias.js)
    verificar('o site escolhe a fotografia pela largura do ecrã', indice.includes(`<picture><source type="image/webp" srcset="${fotoJpg.replace('.jpg', '-480.webp')} 480w, ${fotoJpg.replace('.jpg', '-860.webp')} 860w, ${fotoJpg.replace('.jpg', '-1280.webp')} 1200w"`) && indice.includes('fetchpriority="high"'));
    // (a partilha dos links usa a imagem desenhada ao publicar, lib/sites/partilha.js, e não a fotografia)
    verificar('a JPG continua lá, para os browsers antigos', indice.includes(`<img src="${fotoJpg}"`) && indice.includes(`og:image" content="${BASE}/${ana.slug}/partilha-`));
    html = await texto('/exemplo');
    verificar('a pré-visualização (sem os ficheiros WebP) usa só a imagem', !html.includes('<picture>'));
    r = await obter(`/${ana.slug}/${fotoJpg.replace('.jpg', '-480.webp')}`);
    verificar('o site serve o WebP', r.status === 200 && r.headers.get('content-type') === 'image/webp');

    // ---------- Termos do serviço e acordo de dados ----------
    // O aviso «Rascunho» só aparece até à revisão (termosRevistos em config.json)
    const revistos = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'modelos', 'principal', 'config.json'), 'utf8')).termosRevistos === true;
    html = await texto('/termos');
    verificar('os termos do serviço abrem, com os preços', html.includes('<h1>Termos do serviço</h1>') && html.includes('A entrada custa 199&nbsp;€') && html.includes('119&nbsp;€ por ano') && html.includes('O site de uma clínica custa 499&nbsp;€'));
    verificar(revistos ? 'sem o aviso de rascunho, já revistos' : 'marcados como rascunho até à revisão final', html.includes('class="aviso-rascunho"') !== revistos);
    verificar('e ligam ao acordo de dados e à privacidade', html.includes('href="/acordo-dados"') && html.includes('href="/privacidade"'));
    html = await texto('/acordo-dados');
    verificar('o acordo de tratamento de dados abre', html.includes('<h1>Acordo de tratamento de dados</h1>') && html.includes('artigo 28.º') && html.includes('class="aviso-rascunho"') !== revistos);
    html = await texto('/');
    verificar('a página principal liga aos dois', html.includes('href="/termos"') && html.includes('href="/acordo-dados"'));
    base.fechar();
  } finally {
    await app.parar();
  }
});
