// Os guias para psicólogos (/guias): a lista, cada guia com o que o Google precisa (título, descrição, endereço canónico
// e dados estruturados), o pedido do fim (a lista de lançamento antes de abrir, o /comecar depois) e o mapa do site.
const fs = require('node:fs');
const path = require('node:path');
const { APP, arrancarApp, executar, obter, texto, verificar } = require('./ajudas.cjs');

const GUIAS = JSON.parse(fs.readFileSync(path.join(APP, 'modelos/guias/guias.json'), 'utf8'));

executar(async () => {
  let app = await arrancarApp({ env: { CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  try {
    let html = await texto('/guias');
    verificar('a lista tem todos os guias', GUIAS.every((guia) => html.includes(`href="/guias/${guia.slug}"`) && html.includes(guia.titulo)));
    verificar('com o endereço canónico', html.includes('<link rel="canonical" href="http://127.0.0.1:3157/guias">'));

    for (const guia of GUIAS) {
      const r = await obter(`/guias/${guia.slug}?de=instagram`);
      html = await r.text();
      const certo =
        r.status === 200 &&
        html.includes(`<title>${guia.titulo} · Consultório Aberto</title>`) &&
        html.includes(`<meta name="description" content="${guia.descricao}">`) &&
        html.includes(`<link rel="canonical" href="http://127.0.0.1:3157/guias/${guia.slug}">`) &&
        html.includes('"@type":"Article"') &&
        html.includes('Atualizado a ');
      verificar(`o guia "${guia.titulo}" tem título, descrição, endereço canónico e data`, certo);
    }
    verificar('cada guia liga aos outros, e não a si próprio', !html.includes(`href="/guias/${GUIAS.at(-1).slug}"`) && html.includes(`href="/guias/${GUIAS[0].slug}"`));
    verificar('antes de abrir, o pedido do fim leva à lista de lançamento', html.includes('href="/#lista">Avisa-me no lançamento</a>'));
    verificar('e a visita conta como dos guias, na origem certa', html.includes('"pagina":"guias"') && html.includes('"de":"instagram"'));
    html = await texto('/guias/quanto-cobrar-por-consulta-de-psicologia');
    verificar(
      'antes de abrir, só para psicólogos: o guia de quanto cobrar sem as outras profissões, e a imagem de partilha dos psicólogos',
      !html.includes('Nutrição, fisioterapia e terapia da fala') && !html.includes('nutricionistas') && html.includes('Guia para psicólogos') && html.includes('/partilha-psicologos.png'),
    );
    verificar('o guia de quanto cobrar liga à calculadora', html.includes('href="/quanto-cobrar"') && html.includes('21,4%') && html.includes('29 542 €'));
    verificar(
      'os guias têm o cabeçalho comum (escuro, com a abertura verde), com os guias marcados no menu, e os títulos do guia são as secções do menu',
      html.includes('<header class="topo topo--escuro">') &&
        html.includes('<header class="abertura-pinho">') &&
        html.includes('href="/guias" aria-current="page"') &&
        html.includes('Voltar ao início') &&
        html.includes('<h2 id="a-seguranca-social" data-seccao="A Segurança Social">'),
    );
    const menu = await obter('/recursos/partilhado/cabecalho.js');
    verificar('e o script do menu é servido', menu.status === 200 && (menu.headers.get('content-type') ?? '').startsWith('text/javascript'));
    html = await texto('/guias/consentimento-informado-o-que-deve-ter');
    verificar('e o do consentimento, à ferramenta grátis', html.includes('href="/consentimento-informado"'));

    verificar('um guia que não existe dá 404', (await obter('/guias/nao-existe')).status === 404);
    const mapa = await texto('/sitemap.xml');
    verificar('os guias estão no mapa do site', mapa.includes('/guias</loc>') && GUIAS.every((guia) => mapa.includes(`/guias/${guia.slug}</loc>`)));
    verificar('e no rodapé da página principal', (await texto('/')).includes('href="/guias"'));
  } finally {
    await app.parar();
  }

  app = await arrancarApp({ pasta: app.pasta, env: { CONSULTORIO_PRE_LANCAMENTO: 'nao' } });
  try {
    const html = await texto(`/guias/${GUIAS[0].slug}`);
    verificar('depois de abrir, o pedido do fim leva ao /comecar', html.includes('href="/comecar">Vê o teu site em 3 minutos</a>'));
    const quantoCobrar = await texto('/guias/quanto-cobrar-por-consulta-de-psicologia');
    verificar('e o guia de quanto cobrar volta a ter as outras profissões', quantoCobrar.includes('Nutrição, fisioterapia e terapia da fala') && quantoCobrar.includes('Guia para profissionais de saúde'));
    verificar('e a lista também', (await texto('/guias')).includes('Guias para profissionais de saúde') && (await texto('/guias')).includes('Também para nutricionistas'));
  } finally {
    await app.parar();
  }
});
