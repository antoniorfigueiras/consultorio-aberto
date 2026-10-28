// As duas apps instaláveis (painel e "O meu consultório"), as notificações do painel, a entrada por link e a rede
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { APP, abrirBaseDeDados, arrancarApp, entrarNoPainel, esperarPor, executar, fazerPedido, json, obter, servicoDeNotificacoes, subscreverAdmin, verificar } = require('./ajudas.cjs');

executar(async () => {
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp();
  try {
    // Âmbito /painel/ e redirecionamentos sem sessão
    let r = await obter('/painel/');
    verificar('/painel/ sem sessão vai para a entrada', r.status === 307 && r.headers.get('location')?.endsWith('/painel/entrar'), `${r.status} ${r.headers.get('location')}`);

    // Manifestos
    r = await obter('/painel/manifest.webmanifest');
    let corpo = await r.json();
    verificar('manifesto do painel', r.headers.get('content-type').startsWith('application/manifest+json') && corpo.start_url === '/painel/' && corpo.scope === '/painel/' && corpo.id === '/painel/');
    corpo = await (await obter('/meu/manifest.webmanifest')).json();
    verificar('manifesto da app do cliente, com id', corpo.start_url === '/meu/' && corpo.scope === '/meu/' && corpo.name === 'O meu consultório' && corpo.id === '/meu/');
    corpo = JSON.parse(fs.readFileSync(path.join(APP, 'public/site.webmanifest'), 'utf8'));
    verificar('a página principal não é instalável', corpo.display === 'browser');

    // Service workers: JavaScript válido e com as notificações (as duas apps recebem)
    for (const caminho of ['/painel/sw.js', '/meu/sw.js']) {
      r = await obter(caminho);
      const codigo = await r.text();
      let sintaxe = true;
      try {
        new vm.Script(codigo);
      } catch {
        sintaxe = false;
      }
      verificar(`${caminho}: JavaScript válido`, r.status === 200 && r.headers.get('content-type').startsWith('application/javascript') && sintaxe);
      verificar(`${caminho}: com notificações`, codigo.includes("addEventListener('push'"));
    }
    for (const caminho of ['/painel/sem-ligacao', '/meu/sem-ligacao']) {
      r = await obter(caminho);
      verificar(`${caminho} explica que não há rede`, r.status === 200 && (await r.text()).includes('Sem ligação à internet'));
    }

    // Entrar no painel
    const admin = await entrarNoPainel();
    verificar('entrar no painel', Boolean(admin));
    r = await obter('/painel/', { headers: { cookie: admin } });
    const html = await r.text();
    verificar('/painel/ com sessão abre', r.status === 200);
    verificar('/painel/ liga ao manifesto e é app no telemóvel', html.includes('rel="manifest" href="/painel/manifest.webmanifest"') && html.includes('name="mobile-web-app-capable"'));
    verificar('/painel sem barra também abre', (await obter('/painel', { headers: { cookie: admin } })).status === 200);

    // API das notificações do painel
    r = await obter('/api/notificacoes', { method: 'POST', ...json({}) });
    verificar('ativar sem sessão é recusado', r.status === 401);
    r = await obter('/api/notificacoes', { method: 'POST', ...json({ endpoint: 'http://inseguro/x', keys: { p256dh: 'a', auth: 'b' } }, admin) });
    verificar('subscrição sem https é recusada', r.status === 400);
    const falsa = { endpoint: 'https://exemplo.invalid/push/1', keys: { p256dh: 'a', auth: 'b' } };
    r = await obter('/api/notificacoes', { method: 'POST', ...json(falsa, admin) });
    verificar('ativar com sessão', r.status === 200);
    const base = abrirBaseDeDados(app);
    const subscricoes = () => base.bd.prepare('SELECT count(*) AS n FROM subscricoes').get().n;
    verificar('subscrição guardada', subscricoes() === 1);
    r = await obter('/api/notificacoes', { method: 'DELETE', ...json({ endpoint: falsa.endpoint }, admin) });
    verificar('desativar apaga a subscrição', r.status === 200 && subscricoes() === 0);

    // O aparelho de teste recebe as notificações do painel
    subscreverAdmin(base, push.subscricao('/admin'));
    r = await obter('/api/notificacoes/teste', { method: 'POST', headers: { cookie: admin } });
    corpo = await r.json();
    verificar('notificação de teste enviada', r.status === 200 && corpo.enviadas === 1, JSON.stringify(corpo));
    await esperarPor(() => push.chegadas.length >= 1);
    const teste = push.chegadas[0];
    verificar('vai encriptada (aes128gcm) e assinada (VAPID)', teste?.headers['content-encoding'] === 'aes128gcm' && /^vapid t=.+, k=.+/.test(teste?.headers.authorization ?? ''));
    let conteudo = push.recebidas('/admin')[0];
    verificar('o aparelho desencripta a notificação de teste', conteudo?.titulo === 'Notificações ativas' && conteudo?.url === '/painel/', JSON.stringify(conteudo));

    // Um pedido novo pelo /comecar notifica-te
    const pedido = await fazerPedido({ nome: 'Teste Notificação', onde: 'online', cidade: '', vagas: 'nao', rede: 'sim' });
    verificar('pedido novo aceite', pedido.status === 200 && pedido.corpo.ok);
    await esperarPor(() => push.recebidas('/admin').length >= 2);
    conteudo = push.recebidas('/admin')[1];
    const cliente = base.cliente('Teste Notificação');
    verificar('notificação do pedido novo, com ligação ao cliente', conteudo?.titulo === 'Pedido novo' && conteudo?.texto === 'Teste Notificação · Psicóloga clínica' && conteudo?.url === `/painel/${cliente?.id}`, JSON.stringify(conteudo));

    // Um pedido por rever não tem página na rede
    r = await obter(`/rede/${cliente.slug}`);
    verificar('a rede de um pedido por rever dá 404', r.status === 404, String(r.status));
    verificar('a rede do exemplo abre', (await obter('/rede/ines-exemplo')).status === 200);
    base.bd.prepare("UPDATE clientes SET estado = 'publicado' WHERE id = ?").run(cliente.id);
    verificar('a rede abre depois de publicado', (await obter(`/rede/${cliente.slug}`)).status === 200);

    // Um aparelho que já não existe (410) é apagado
    push.responderCom(410);
    r = await obter('/api/notificacoes/teste', { method: 'POST', headers: { cookie: admin } });
    verificar('aparelho desaparecido: o teste falha com aviso', r.status === 502);
    verificar('aparelho desaparecido é apagado', subscricoes() === 0);

    // App do cliente: entrar colando o link
    r = await obter('/meu/');
    verificar('/meu/ sem sessão mostra o campo para colar o link', r.status === 200 && (await r.text()).includes('Ou cola aqui o link'));
    r = await obter('/meu/entrar?t=codigo-que-nao-existe-1234567890');
    verificar('link inválido volta com erro', r.status === 303 && r.headers.get('location') === '/meu/?erro=link');
    base.fechar();
  } finally {
    await app.parar();
    await push.fechar();
  }
});
