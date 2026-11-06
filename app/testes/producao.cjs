// O que conta em produção: domínios próprios, redirecionamentos atrás do Caddy, limites de pedidos,
// "publicar todos" e as cópias de segurança (incluindo restaurar uma)
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const {
  APP, PALAVRA_PASSE, PORTA, abrirBaseDeDados, arrancarApp, entrarNoPainel, esperar, executar, fazerPedido, fotografia, guardarNoPainel, json, obter,
  publicar, texto, verificar,
} = require('./ajudas.cjs');

const PUBLICO = 'https://consultorioaberto.test';
const existe = (...partes) => fs.existsSync(path.join(...partes));

// Um pedido como o Caddy o faria chegar: com o Host público e o IP de quem pede no X-Forwarded-For
function pedirPeloProxy(caminho, ip, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((resolver, rejeitar) => {
    const pedido = http.request(
      { host: '127.0.0.1', port: PORTA, path: caminho, method, headers: { host: 'consultorioaberto.test', 'x-forwarded-proto': 'https', 'x-forwarded-for': ip, ...headers } },
      (resposta) => {
        let corpo = '';
        resposta.setEncoding('utf8');
        resposta.on('data', (parte) => (corpo += parte));
        resposta.on('end', () => resolver({ status: resposta.statusCode, headers: resposta.headers, corpo }));
      },
    );
    pedido.on('error', rejeitar);
    if (body) pedido.write(body);
    pedido.end();
  });
}

executar(async () => {
  let app = await arrancarApp({ env: { URL_PUBLICO: PUBLICO } });
  const copia = (extra = {}) =>
    spawnSync(process.execPath, [path.join(APP, 'producao', 'copia-de-seguranca.mjs')], {
      cwd: APP,
      encoding: 'utf8',
      env: { ...process.env, NODE_NO_WARNINGS: '1', CONSULTORIO_DADOS: app.dados, CONSULTORIO_COPIAS: app.copias, ...extra },
    });
  try {
    // ---------- Atrás do proxy, os redirecionamentos não levam ao localhost ----------
    let r = await pedirPeloProxy('/meu/entrar?t=nao-existe', '192.0.2.1');
    verificar('link inválido volta à entrada, sem domínio no Location', r.status === 303 && r.headers.location === '/meu/?erro=link', `${r.status} ${r.headers.location}`);
    r = await pedirPeloProxy('/ninguem', '192.0.2.1');
    verificar('/<endereço> sem barra acrescenta a barra', r.status === 308 && r.headers.location === '/ninguem/', `${r.status} ${r.headers.location}`);
    r = await pedirPeloProxy('/sites/ninguem/', '192.0.2.1');
    verificar('o endereço antigo, /sites/<endereço>/, leva ao novo', r.status === 308 && r.headers.location === '/ninguem/', `${r.status} ${r.headers.location}`);
    r = await pedirPeloProxy('/pre-visualizar/1', '192.0.2.1');
    verificar('pré-visualizar sem sessão leva à entrada do painel', r.status === 303 && r.headers.location === '/painel/entrar');
    r = await pedirPeloProxy('/pre-visualizar/1/privacidade', '192.0.2.1');
    verificar('privacidade da pré-visualização sem sessão também', r.status === 303 && r.headers.location === '/painel/entrar');
    r = await pedirPeloProxy('/meu/imprimir/cartaz-qr', '192.0.2.1');
    verificar('peças para imprimir sem sessão voltam à app', r.status === 303 && r.headers.location === '/meu/');

    // ---------- Três pedidos; a Joana com fotografia ----------
    const foto = await fotografia();
    for (const nome of ['Joana Silva', 'Rui Costa', 'Sara Lopes']) {
      const pedido = await fazerPedido({ nome, onde: 'ambos' }, { foto: nome === 'Joana Silva' ? foto : null });
      verificar(`pedido de ${nome}`, pedido.status === 200);
    }
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [joana, rui, sara] = ['Joana Silva', 'Rui Costa', 'Sara Lopes'].map((nome) => base.cliente(nome));
    const permitido = async (dominio) => (await obter(`/api/dominio-permitido?domain=${encodeURIComponent(dominio)}`)).status;

    // ---------- Domínio: com https://, www. e maiúsculas fica limpo, e não se repete ----------
    let g = await guardarNoPainel(admin, base, 'Joana Silva', { dominio: 'https://www.JoanaSilva.test/' });
    verificar('domínio com https://, www. e barra fica limpo', g.status === 200 && base.cliente('Joana Silva').dados.dominio === 'joanasilva.test');
    g = await guardarNoPainel(admin, base, 'Rui Costa', { dominio: 'joanasilva.test' });
    verificar('o mesmo domínio em dois clientes é recusado', g.status === 400 && /outro cliente/.test(g.corpo.erros?.dominio ?? ''));
    g = await guardarNoPainel(admin, base, 'Rui Costa', { dominio: 'www.joanasilva.test' });
    verificar('também com www.', g.status === 400 && Boolean(g.corpo.erros?.dominio));
    g = await guardarNoPainel(admin, base, 'Rui Costa', { dominio: 'nao é domínio' });
    verificar('domínio inválido é recusado', g.status === 400 && /só o domínio/.test(g.corpo.erros?.dominio ?? ''));

    // ---------- Certificados só para sites publicados ----------
    verificar('domínio ainda por publicar não tem certificado', (await permitido('joanasilva.test')) === 404);
    r = await publicar(admin, joana.id);
    verificar('publicar a Joana', r.status === 200);
    const pastaJoana = path.join(app.dominios, 'joanasilva.test');
    const familiaJoana = fs.readFileSync(path.join(app.publicar, joana.slug, 'index.html'), 'utf8').match(/data-familia="([a-z]+)"/)?.[1];
    verificar('cópia do site na pasta do domínio', ['index.html', 'privacidade.html', 'base.css', 'contacto.vcf'].every((f) => existe(pastaJoana, f)) && existe(pastaJoana, 'familias', `${familiaJoana}.css`));
    verificar('com as letras e a fotografia', fs.readdirSync(path.join(pastaJoana, 'letras')).some((f) => f.endsWith('.woff2')) && fs.readdirSync(pastaJoana).some((f) => f.endsWith('.jpg')));
    verificar('a pasta diz de quem é', fs.readFileSync(path.join(pastaJoana, '.cliente'), 'utf8') === String(joana.id));
    verificar('igual ao site em publicar/clientes', fs.readFileSync(path.join(pastaJoana, 'index.html'), 'utf8') === fs.readFileSync(path.join(app.publicar, joana.slug, 'index.html'), 'utf8'));
    verificar('a pré-visualização dos links usa o domínio', fs.readFileSync(path.join(pastaJoana, 'index.html'), 'utf8').includes('https://joanasilva.test/'));
    verificar('certificado para o domínio publicado, com e sem www.', (await permitido('joanasilva.test')) === 200 && (await permitido('www.joanasilva.test')) === 200);
    verificar('com maiúsculas também', (await permitido('JoanaSilva.TEST')) === 200);
    verificar('domínios desconhecidos, subdomínios e vazio não', (await permitido('outro.test')) === 404 && (await permitido('mail.joanasilva.test')) === 404 && (await permitido('')) === 404);

    // ---------- Os QR impressos antes do domínio (/<endereço>/, e o antigo /sites/<endereço>/) levam ao domínio ----------
    r = await pedirPeloProxy(`/${joana.slug}/`, '192.0.2.1');
    verificar('/<endereço>/ leva ao domínio', r.status === 302 && r.headers.location === 'https://joanasilva.test/', `${r.status} ${r.headers.location}`);
    r = await pedirPeloProxy(`/${joana.slug}/privacidade.html?de=maps`, '192.0.2.1');
    verificar('com a página e o ?de= da ligação', r.status === 302 && r.headers.location === 'https://joanasilva.test/privacidade.html?de=maps', `${r.status} ${r.headers.location}`);
    r = await pedirPeloProxy(`/sites/${joana.slug}/`, '192.0.2.1');
    verificar('/sites/<endereço>/ leva ao domínio', r.status === 302 && r.headers.location === 'https://joanasilva.test/', `${r.status} ${r.headers.location}`);
    r = await pedirPeloProxy(`/sites/${joana.slug}/privacidade.html`, '192.0.2.1');
    verificar('e as outras páginas também', r.status === 302 && r.headers.location === 'https://joanasilva.test/privacidade.html');
    r = await pedirPeloProxy(`/sites/${joana.slug}`, '192.0.2.1');
    verificar('sem a barra no fim, vai direto ao domínio', r.status === 302 && r.headers.location === 'https://joanasilva.test/');

    // ---------- Sem domínio, o site fica em consultorioaberto.pt/<endereço>/ ----------
    await publicar(admin, sara.id);
    r = await pedirPeloProxy(`/${sara.slug}/`, '192.0.2.1');
    verificar('site sem domínio abre em /<endereço>/', r.status === 200 && r.corpo.includes('Sara Lopes'));
    r = await pedirPeloProxy(`/sites/${sara.slug}/privacidade.html`, '192.0.2.1');
    verificar('e o endereço antigo leva lá, com a mesma página', r.status === 308 && r.headers.location === `/${sara.slug}/privacidade.html`, `${r.status} ${r.headers.location}`);
    verificar('e não tem pasta de domínio', fs.readdirSync(app.dominios).length === 1);

    // ---------- Mudar de domínio apaga a cópia antiga; tirar o domínio também ----------
    await guardarNoPainel(admin, base, 'Joana Silva', { dominio: 'joana.test' });
    verificar('mudar o domínio sem publicar deixa o site como está', existe(pastaJoana, 'index.html'));
    await publicar(admin, joana.id);
    verificar('publicar com o domínio novo apaga a pasta antiga', !existe(pastaJoana) && existe(app.dominios, 'joana.test', 'index.html'));
    verificar('o domínio antigo deixa de ter certificado', (await permitido('joanasilva.test')) === 404 && (await permitido('joana.test')) === 200);
    await guardarNoPainel(admin, base, 'Joana Silva', { dominio: '' });
    await publicar(admin, joana.id);
    verificar('sem domínio, a pasta do domínio desaparece', fs.readdirSync(app.dominios).length === 0);
    verificar('e o site volta a abrir em /<endereço>/', (await pedirPeloProxy(`/${joana.slug}/`, '192.0.2.1')).status === 200);
    await guardarNoPainel(admin, base, 'Joana Silva', { dominio: 'joana.test' });
    await publicar(admin, joana.id);

    // ---------- Voltar a publicar todos ----------
    verificar('publicar todos sem sessão é recusado', (await obter('/api/publicar-todos', { method: 'POST' })).status === 401);
    fs.rmSync(path.join(app.pasta, 'publicar'), { recursive: true, force: true });
    r = await obter('/api/publicar-todos', { method: 'POST', headers: { cookie: admin } });
    const todos = await r.json();
    verificar('publicar todos gera os sites publicados', r.status === 200 && todos.publicados === 2 && todos.falhas.length === 0, JSON.stringify(todos));
    verificar('incluindo a pasta do domínio', existe(app.dominios, 'joana.test', 'index.html') && existe(app.publicar, sara.slug, 'index.html'));
    verificar('e não publica quem está por rever', !existe(app.publicar, rui.slug));

    // ---------- O cartaz com QR aponta para o domínio, ou para /<endereço>/ no endereço público ----------
    // Sem os sítios onde o endereço pode partir (<wbr> e o fim numa linha só: lib/documentos/imprimir.js, enderecoParaPartir)
    const cartaz = async (pessoa) =>
      (await pedirPeloProxy(`/meu/imprimir/cartaz-qr?cliente=${pessoa.id}`, '192.0.2.1', { headers: { cookie: admin } })).corpo.replace(/<wbr>|<span class="sem-partir">|<\/span>/g, '');
    verificar('cartaz da Joana mostra o domínio', (await cartaz(joana)).includes('joana.test'));
    // (a página carrega as letras do site de /recursos/sites/letras/: só conta o endereço escrito no cartaz)
    const enderecoDaSara = /<p class="cartaz__endereco">([^]*?)<\/p>/.exec(await cartaz(sara))?.[1] ?? '';
    verificar('cartaz da Sara mostra o endereço público', enderecoDaSara === `consultorioaberto.test/${sara.slug}`, enderecoDaSara);

    // ---------- O painel mostra o botão e o estado das cópias ----------
    let painel = await texto('/painel/definicoes', admin);
    verificar('painel tem "Voltar a publicar todos os sites"', painel.includes('Voltar a publicar todos os sites'));
    verificar('painel avisa que ainda não há cópias', painel.includes('Ainda não há cópias de segurança'));

    // ---------- Cópia de segurança, com a app a correr ----------
    const total = base.bd.prepare('SELECT COUNT(*) AS n FROM clientes').get().n;
    // As fotografias: a do cliente e as do consultório do site de exemplo (copiadas de modelos/exemplo quando a app arranca)
    // (só as imagens: cada uma tem ao lado a informação dela, o foco e as medidas)
    const fotografias = fs.readdirSync(path.join(app.dados, 'fotografias')).filter((nome) => /[.](jpg|png|webp)$/.test(nome)).length;
    let resultado = copia();
    verificar(
      'cópia de segurança corre',
      resultado.status === 0 && resultado.stdout.includes(`: ${total} clientes e ${fotografias === 1 ? '1 fotografia' : `${fotografias} fotografias`}.`),
      (resultado.stdout + resultado.stderr).trim(),
    );
    const pastas = fs.readdirSync(app.copias);
    verificar('numa pasta com a data e a hora', pastas.length === 1 && /^\d{4}-\d{2}-\d{2}_\d{6}$/.test(pastas[0]), pastas.join(','));
    const copiaBd = new DatabaseSync(path.join(app.copias, pastas[0], 'consultorio.db'));
    verificar('a base de dados copiada tem os clientes', copiaBd.prepare('SELECT COUNT(*) AS n FROM clientes').get().n === total);
    copiaBd.close();
    const copiadas = fs.readdirSync(path.join(app.copias, pastas[0], 'fotografias'));
    verificar('e as fotografias, com a informação de cada uma', copiadas.filter((nome) => /[.](jpg|png|webp)$/.test(nome)).length === fotografias && copiadas.some((nome) => nome.endsWith('.jpg.json')));
    painel = await texto('/painel/definicoes', admin);
    verificar('o painel mostra a última cópia', painel.includes('A última cópia de segurança foi há menos de uma hora.'));

    for (let i = 0; i < 3; i++) {
      await esperar(1100);
      copia({ COPIAS_A_GUARDAR: '3' });
    }
    fs.mkdirSync(path.join(app.copias, '2020-01-01_000000.parcial'));
    await esperar(1100);
    copia({ COPIAS_A_GUARDAR: '3' });
    const restantes = fs.readdirSync(app.copias);
    verificar('ficam só as mais recentes e saem as cópias a meio', restantes.length === 3 && !restantes.some((nome) => nome.endsWith('.parcial')), restantes.join(','));

    const semDados = path.join(app.pasta, 'nao-existe');
    resultado = copia({ CONSULTORIO_DADOS: semDados });
    verificar('sem base de dados, a cópia falha e não cria uma vazia', resultado.status === 1 && /falhou/.test(resultado.stderr) && !fs.existsSync(path.join(semDados, 'consultorio.db')));

    // ---------- Limites de pedidos (cada IP conta à parte; conta o último do X-Forwarded-For) ----------
    const tentarEntrar = (ip, palavraPasse = 'errada') =>
      pedirPeloProxy('/api/sessao', ip, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ palavraPasse }) });
    const estados = [];
    for (let i = 0; i < 11; i++) estados.push((await tentarEntrar('203.0.113.7')).status);
    verificar('10 tentativas erradas no painel dão 401, a seguinte 429', estados.slice(0, 10).every((s) => s === 401) && estados[10] === 429, estados.join(','));
    r = await tentarEntrar('203.0.113.7');
    verificar('com Retry-After e uma mensagem', r.status === 429 && Number(r.headers['retry-after']) > 800 && /Demasiadas tentativas/.test(JSON.parse(r.corpo).erro));
    verificar('nem a palavra-passe certa entra durante o bloqueio', (await tentarEntrar('203.0.113.7', PALAVRA_PASSE)).status === 429);
    verificar('outro IP continua a poder tentar', (await tentarEntrar('203.0.113.8')).status === 401);
    verificar('inventar um IP no X-Forwarded-For não adianta', (await tentarEntrar('198.51.100.99, 203.0.113.7')).status === 429);

    for (let i = 0; i < 30; i++) await pedirPeloProxy('/meu/entrar?t=x', '198.51.100.1');
    r = await pedirPeloProxy('/meu/entrar?t=x', '198.51.100.1');
    verificar('31.º link de acesso no quarto de hora leva ao aviso', r.status === 303 && r.headers.location === '/meu/?erro=limite');
    verificar('a entrada da app explica o que aconteceu', (await texto('/meu/?erro=limite')).includes('Houve muitas tentativas seguidas'));

    const pedidos = [];
    for (let i = 0; i < 21; i++) pedidos.push((await pedirPeloProxy('/api/pedidos', '198.51.100.2', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'x' })).status);
    verificar('21.º pedido de site na hora dá 429', pedidos.slice(0, 20).every((s) => s === 400) && pedidos[20] === 429, pedidos.join(','));

    const previas = [];
    for (let i = 0; i < 601; i++) {
      previas.push((await pedirPeloProxy('/api/pre-visualizar-pedido', '198.51.100.3', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status);
    }
    verificar('600 pré-visualizações passam e a 601.ª não', previas.slice(0, 600).every((s) => s === 200) && previas[600] === 429);
    base.fechar();
  } finally {
    await app.parar();
  }

  // ---------- Restaurar uma cópia: a app arranca com ela e mostra os mesmos clientes ----------
  const ultima = fs.readdirSync(app.copias).sort().at(-1);
  const restaurados = path.join(app.pasta, 'dados-restaurados');
  fs.cpSync(path.join(app.copias, ultima), restaurados, { recursive: true });
  const publicarAntes = app.publicar;
  app = await arrancarApp({ pasta: app.pasta, env: { URL_PUBLICO: PUBLICO, CONSULTORIO_DADOS: restaurados } });
  try {
    const admin = await entrarNoPainel();
    const painel = await texto('/painel/clientes', admin);
    verificar('a app arranca com a cópia restaurada', ['Joana Silva', 'Rui Costa', 'Sara Lopes'].every((nome) => painel.includes(nome)));
    const r = await obter('/api/publicar-todos', { method: 'POST', ...json({}, admin) });
    verificar('e volta a publicar tudo a partir dela, com a fotografia', (await r.json()).publicados === 2 && fs.readdirSync(path.join(app.dominios, 'joana.test')).some((f) => f.endsWith('.jpg')) && fs.existsSync(publicarAntes));
  } finally {
    await app.parar();
  }
});
