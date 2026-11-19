// Os sites sem domínio próprio em consultorioaberto.pt/<endereço>/: o endereço antigo (/sites/) leva lá, os endereços
// das páginas da app estão reservados, as nossas ligações para os sites dizem de onde vem a visita (?de=) e o script dos
// sites só conta como "do próprio site" as páginas dele
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { APP, abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, fazerPedido, guardarNoPainel, obter, publicar, texto, verificar } = require('./ajudas.cjs');

// Corre o script dos sites (modelos/site/site.js) como num browser, com a página e a página anterior que se quiser.
// Devolve o "de" que enviaria às estatísticas e o endereço para onde o mudou (sem o ?de=), se o mudou.
const codigoDoSite = fs.readFileSync(path.join(APP, 'modelos', 'site', 'site.js'), 'utf8');
function correrScript({ endereco, anterior = '', site = 'ana-braga' }) {
  const url = new URL(endereco);
  const enviados = [];
  let novoEndereco = null;
  const janela = {
    URL,
    location: { href: url.href, hostname: url.hostname, pathname: url.pathname },
    document: { referrer: anterior, querySelectorAll: () => [], querySelector: () => null, getElementById: () => null, addEventListener: () => {} },
    navigator: { sendBeacon: (_destino, corpo) => enviados.push(JSON.parse(corpo)) > 0 },
    history: { state: null, replaceState: (_estado, _titulo, novo) => (novoEndereco = novo) },
  };
  vm.runInNewContext(codigoDoSite.replace('/*CONFIG*/ null', JSON.stringify({ estatisticas: '/api/estatisticas', site, texto: '' })), janela);
  return { de: enviados[0]?.de, novoEndereco };
}

executar(async () => {
  const app = await arrancarApp();
  try {
    await fazerPedido({ nome: 'Ana Braga', cidade: 'Braga', vagas: 'sim', rede: 'sim' });
    await fazerPedido({ nome: 'Bruno Braga', cidade: 'Braga', vagas: 'nao', rede: 'sim' });
    await fazerPedido({ nome: 'Termos' });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [ana, bruno] = ['Ana Braga', 'Bruno Braga'].map((nome) => base.cliente(nome));
    let r = await publicar(admin, ana.id);
    verificar('o painel diz o endereço novo depois de publicar', (await r.json()).endereco === `/${ana.slug}/`);
    await publicar(admin, bruno.id);

    // ---------- consultorioaberto.pt/<endereço>/ ----------
    r = await obter(`/${ana.slug}/`);
    verificar('o site abre em /<endereço>/', r.status === 200 && (await r.text()).includes('Ana Braga'));
    r = await obter(`/${ana.slug}`);
    verificar('sem a barra no fim, acrescenta-a', r.status === 308 && r.headers.get('location') === `/${ana.slug}/`);
    verificar('as outras páginas também', (await obter(`/${ana.slug}/privacidade.html`)).status === 200 && (await obter(`/${ana.slug}/contacto.vcf`)).headers.get('content-type') === 'text/vcard; charset=utf-8');
    r = await obter(`/sites/${ana.slug}/`);
    verificar('o endereço antigo leva ao novo (os QR já impressos)', r.status === 308 && r.headers.get('location') === `/${ana.slug}/`);
    r = await obter(`/sites/${ana.slug}/privacidade.html?de=maps`);
    verificar('com a mesma página e o ?de=', r.status === 308 && r.headers.get('location') === `/${ana.slug}/privacidade.html?de=maps`);
    r = await obter('/ninguem-com-este-nome/');
    const html = await r.text();
    verificar('um endereço que não existe dá 404', r.status === 404);
    verificar(
      'com a página «não existe» da marca, o caminho de volta e fora do Google',
      r.headers.get('content-type').startsWith('text/html') && html.includes('<h1>Esta página não existe</h1>') && html.includes('href="/">Ir para a página principal') && html.includes('href="/guias"') && html.includes('name="robots" content="noindex"'),
    );
    r = await obter(`/${ana.slug}/pagina-que-o-site-nao-tem.html`);
    verificar('uma página que o site não tem, também', r.status === 404 && (await r.text()).includes('Esta página não existe'));
    r = await obter('/ninguem-com-este-nome/fotografia.jpg');
    verificar('um ficheiro que não existe fica com o texto simples', r.status === 404 && r.headers.get('content-type').startsWith('text/plain'));
    r = await obter('/api/nada-disto');
    verificar('e a API também', r.status === 404 && r.headers.get('content-type').startsWith('text/plain'));
    r = await obter('/guias/um-guia-que-nao-existe');
    verificar('um guia que não existe mostra a mesma página', r.status === 404 && (await r.text()).includes('Esta página não existe'));
    verificar('as páginas da app continuam no sítio', (await texto('/termos')).includes('<h1>Termos do serviço</h1>') && (await obter('/psicologos')).status === 200);
    r = await obter('/site.webmanifest');
    verificar('e os ficheiros públicos também', r.status === 200 && (await r.text()).includes('"name"') && (await obter('/favicon.ico')).status === 200);
    // O ícone do separador: o SVG que muda com o tema do browser (scripts/icones.cjs), ligado na app e na página principal
    r = await obter('/icone.svg');
    const icone = await r.text();
    verificar(
      'o ícone do separador em SVG, claro e escuro, ligado nas páginas',
      r.status === 200 && r.headers.get('content-type').startsWith('image/svg+xml') && icone.includes('prefers-color-scheme:dark') &&
        (await texto('/painel/entrar')).includes('href="/icone.svg"') && (await texto('/')).includes('href="/icone.svg"'),
    );

    // ---------- Endereços reservados ----------
    verificar('um psicólogo chamado como uma página da app fica com outro endereço', base.cliente('Termos').slug === 'termos-2');
    const paginasDaApp = fs
      .readdirSync(path.join(APP, 'src', 'app'), { withFileTypes: true })
      .filter((entrada) => entrada.isDirectory() && /^[a-z]/.test(entrada.name))
      .map((entrada) => entrada.name);
    const aceites = [];
    for (const pagina of [...paginasDaApp, 'fisioterapeutas']) {
      const g = await guardarNoPainel(admin, base, 'Ana Braga', { slug: pagina });
      if (g.status !== 400 || !/página do Consultório Aberto/.test(g.corpo.erros?.slug ?? '')) aceites.push(pagina);
    }
    verificar(`nenhuma página da app pode ser o endereço de um cliente (${paginasDaApp.length} páginas)`, aceites.length === 0, `aceites: ${aceites.join(', ')} (junta-as a src/lib/sites/enderecos.js)`);

    // ---------- As nossas ligações dizem de onde vem a visita ----------
    verificar('o diretório liga com ?de=diretorio', (await texto('/psicologos/braga')).includes(`href="/${ana.slug}/?de=diretorio"`));
    verificar('os colegas com vagas com ?de=rede', (await texto(`/rede/${bruno.slug}`)).includes(`href="/${ana.slug}/?de=rede"`));

    // ---------- O script dos sites ----------
    let visita = correrScript({ endereco: 'https://anabraga.pt/', anterior: 'https://anabraga.pt/textos/sono.html' });
    verificar('com domínio próprio, as outras páginas do site são do próprio site', visita.de === 'interno');
    visita = correrScript({ endereco: `https://consultorioaberto.pt/${ana.slug}/`, anterior: 'https://consultorioaberto.pt/psicologos/braga' });
    verificar('sem domínio, quem vem do diretório conta como diretório', visita.de === 'consultorioaberto.pt/psicologos', visita.de);
    visita = correrScript({ endereco: `https://consultorioaberto.pt/${ana.slug}/privacidade.html`, anterior: `https://consultorioaberto.pt/${ana.slug}/` });
    verificar('e as páginas dele continuam a ser do próprio site', visita.de === 'interno');
    visita = correrScript({ endereco: `https://consultorioaberto.pt/sites/${ana.slug}/`, anterior: `https://consultorioaberto.pt/sites/${ana.slug}/privacidade.html` });
    verificar('também no endereço antigo', visita.de === 'interno');
    visita = correrScript({ endereco: `https://consultorioaberto.pt/${ana.slug}/`, anterior: `https://consultorioaberto.pt/${bruno.slug}/` });
    verificar('o site de um colega é outra origem', visita.de === `consultorioaberto.pt/${bruno.slug}`);
    visita = correrScript({ endereco: 'https://anabraga.pt/?de=diretorio#contactos', anterior: 'https://consultorioaberto.pt/' });
    verificar('o ?de= das nossas ligações conta, e sai do endereço', visita.de === 'diretorio' && visita.novoEndereco === '/#contactos', JSON.stringify(visita));
    visita = correrScript({ endereco: 'https://anabraga.pt/?de=qualquer-coisa' });
    verificar('um ?de= que não é nosso não conta', visita.de === '' && visita.novoEndereco === null);

    // ---------- E o servidor conta-as ----------
    const enviar = (de, ip) =>
      obter('/api/estatisticas', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8', 'x-forwarded-for': ip }, body: JSON.stringify({ site: ana.slug, tipo: 'visita', de }) });
    await enviar('diretorio', '203.0.113.1');
    await enviar('consultorioaberto.pt/psicologos', '203.0.113.2');
    await enviar('rede', '203.0.113.3');
    await enviar('principal', '203.0.113.4');
    const origens = Object.fromEntries(base.bd.prepare("SELECT tipo, total FROM estatisticas WHERE tipo LIKE 'de:%'").all().map((linha) => [linha.tipo, Number(linha.total)]));
    verificar('as visitas do diretório, da rede e da página principal contam à parte', origens['de:diretorio'] === 2 && origens['de:rede'] === 1 && origens['de:principal'] === 1, JSON.stringify(origens));

    // ---------- Sem o envio de emails ligado ----------
    verificar('o ecrã de entrada da app não oferece o código por email', !(await texto('/meu/')).includes('Entrar com um código por email'));
    r = await obter('/api/meu/link', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'ana@exemplo.test' }) });
    verificar('e pedir um link por email diz que não está ligado', r.status === 503);
    base.fechar();
  } finally {
    await app.parar();
  }
});
