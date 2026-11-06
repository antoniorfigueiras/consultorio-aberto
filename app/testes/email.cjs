// O link de acesso por email: quem perdeu o acesso à app pede um link novo no ecrã de entrada, e recebe-o no email
// que nos deu. A resposta é sempre a mesma, o link vale meia hora e uma vez, e não termina as outras sessões.
const { abrirBaseDeDados, arrancarApp, entrarNoPainel, entrarPeloLink, esperar, esperarPor, executar, fazerPedido, obter, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

const linkDoEmail = (mensagem) => mensagem?.texto.match(/https?:\/\/[^\s"<]+\/meu\/entrar\?t=[A-Za-z0-9_-]+/)?.[0];
const caminho = (link) => new URL(link).pathname + new URL(link).search;

executar(async () => {
  const correio = await servicoDeEmail();
  const app = await arrancarApp({ env: correio.env });
  try {
    await fazerPedido({ nome: 'Ana Email', email: 'ana@exemplo.test' });
    await fazerPedido({ nome: 'Bruno Email', email: 'bruno@exemplo.test' });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [ana, bruno] = ['Ana Email', 'Bruno Email'].map((nome) => base.cliente(nome));
    const pedirLink = (email, ip) =>
      obter('/api/meu/link', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify({ email }) });
    const chegaram = (quantos) => esperarPor(() => correio.recebidos.length >= quantos, 8000);

    // A Ana já tem o link do painel e uma sessão aberta com ele
    const { link: linkDoPainel } = await (await obter(`/api/clientes/${ana.id}/link`, { method: 'POST', headers: { cookie: admin } })).json();
    const entradaDoPainel = await entrarPeloLink(linkDoPainel);
    const sessaoDoPainel = entradaDoPainel.sessao;

    // ---------- O ecrã de entrada ----------
    verificar('o ecrã de entrada oferece o código por email', (await texto('/meu/')).includes('Entrar com um código por email'));

    // ---------- Pedir ----------
    let r = await pedirLink('nao-existe@exemplo.test', '198.51.100.1');
    verificar('um email que não é de nenhum cliente tem a mesma resposta', r.status === 200 && (await r.json()).ok === true);
    verificar('um email inválido é recusado', (await pedirLink('isto não é um email', '198.51.100.2')).status === 400);
    await pedirLink('ines@example.com', '198.51.100.3');
    r = await pedirLink('  ANA@Exemplo.test ', '198.51.100.4');
    verificar('o email da Ana, com maiúsculas e espaços, também serve', r.status === 200 && (await r.json()).ok === true);
    verificar('chega um email, à Ana', (await chegaram(1)) && correio.recebidos[0].para.includes('ana@exemplo.test'));
    await esperar(1000);
    verificar('e só esse: nem para quem não é cliente, nem para o exemplo', correio.recebidos.length === 1, correio.recebidos.map((mensagem) => mensagem.para).join(' | '));
    const link = linkDoEmail(correio.recebidos[0]);
    verificar('com o código, o link e a explicação', Boolean(link) && correio.recebidos[0].texto.includes('Olá, Ana!') && correio.recebidos[0].texto.includes('O código e o link funcionam durante 30 minutos'));

    // ---------- Entrar ----------
    const abrir = async () => (await obter(caminho(link))).headers.get('location') ?? '';
    verificar('abrir o link (como os programas de email que o verificam) não o gasta', (await abrir()).startsWith('/meu/entrar/confirmar') && (await abrir()).startsWith('/meu/entrar/confirmar'));
    // No mesmo aparelho em que entrou pelo link do painel: sem o aviso de um aparelho novo
    const entrada = await entrarPeloLink(link, { aparelho: entradaDoPainel.aparelho });
    verificar('o link do email abre a app', entrada.estado === 303 && entrada.local === '/meu/');
    const sessaoDoEmail = entrada.sessao;
    verificar('com a sessão da Ana', (await texto('/meu/', sessaoDoEmail)).includes('Olá, Ana'));
    verificar('depois de entrar, já não serve', (await abrir()) === '/meu/?erro=link');
    verificar('a sessão aberta com o link do painel continua', (await texto('/meu/', sessaoDoPainel)).includes('Olá, Ana'));
    verificar('e o link do painel, já usado, também não serve outra vez', (await obter(caminho(linkDoPainel))).headers.get('location') === '/meu/?erro=link');

    // ---------- Quem nunca teve link do painel ----------
    await pedirLink('bruno@exemplo.test', '198.51.100.5');
    await chegaram(2);
    const linkDoBruno = linkDoEmail(correio.recebidos.find((mensagem) => mensagem.para.includes('bruno@exemplo.test')));
    const sessaoDoBruno = (await entrarPeloLink(linkDoBruno)).sessao;
    verificar('quem nunca recebeu link do painel também entra', (await texto('/meu/', sessaoDoBruno)).includes('Olá, Bruno'));

    // ---------- Fora do prazo ----------
    base.bd.prepare('UPDATE links_email SET expira = ? WHERE cliente_id = ?').run(Date.now() - 1000, bruno.id);
    r = await obter(caminho(linkDoBruno));
    verificar('passada a meia hora, o link já não entra', r.headers.get('location') === '/meu/?erro=link');
    verificar('e o ecrã de entrada diz para pedir outro', (await texto('/meu/?erro=link')).includes('Pede um novo aqui em baixo'));

    // ---------- Limites ----------
    await pedirLink('ana@exemplo.test', '198.51.100.6');
    await pedirLink('ana@exemplo.test', '198.51.100.7');
    await pedirLink('ana@exemplo.test', '198.51.100.8');
    await chegaram(4);
    await esperar(1000);
    const daAna = correio.recebidos.filter((mensagem) => mensagem.para.includes('ana@exemplo.test')).length;
    verificar('no máximo três emails por hora para o mesmo endereço', daAna === 3, `${daAna} emails para a Ana`);
    const respostas = [];
    for (let n = 0; n < 6; n++) respostas.push((await pedirLink('ninguem@exemplo.test', '198.51.100.9')).status);
    verificar('e cinco pedidos por quarto de hora em cada IP', respostas.slice(0, 5).every((estado) => estado === 200) && respostas[5] === 429, respostas.join(','));

    // ---------- Apagar o cliente ----------
    await obter(`/api/clientes/${ana.id}`, { method: 'DELETE', headers: { cookie: admin } });
    verificar('apagar o cliente apaga os links pedidos por email', !base.bd.prepare('SELECT 1 FROM links_email WHERE cliente_id = ?').get(ana.id));
    base.fechar();
  } finally {
    await app.parar();
    await correio.fechar();
  }
});
