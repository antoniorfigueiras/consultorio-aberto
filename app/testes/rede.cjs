// A rede de colegas (lib/publico/rede.js): a página dos colegas com vagas e os colegas que cada um escolhe indicar na app
// (/api/meu/rede): só da rede e da mesma profissão, até 3; na página, primeiro os indicados com vagas, e depois os
// outros, automáticos, sem repetir, com o aviso de que não são uma recomendação.
const { abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

executar(async () => {
  // Com um mínimo de 3 para um diretório abrir: os psicólogos (5) chegam, a nutrição (1) não
  const app = await arrancarApp({ env: { CONSULTORIO_MINIMO_DIRETORIO: '3' } });
  let base;
  try {
    const comuns = { onde: 'ambos', cidade: 'Braga', rede: 'sim', paraQuem: ['Adultos'] };
    const pedidos = [
      { nome: 'Ana Cheia', cedula: '20001', areas: ['Ansiedade', 'Luto'], vagas: 'nao', email: 'ana@example.com' },
      { nome: 'Bruno Vagas', cedula: '20002', areas: ['Luto'], vagas: 'sim', email: 'bruno@example.com' },
      { nome: 'Cármen Vagas', cedula: '20003', areas: ['Ansiedade'], vagas: 'poucas', email: 'carmen@example.com', cidade: 'Porto' },
      { nome: 'Duarte Cheio', cedula: '20004', areas: ['Ansiedade'], vagas: 'nao', email: 'duarte@example.com' },
      { nome: 'Eva Fora', cedula: '20005', areas: ['Ansiedade'], rede: 'nao', vagas: 'sim', email: 'eva@example.com' },
      { profissao: 'nutricao', nome: 'Nuno Nutri', titulo: 'Nutricionista', cedula: '1234N', areas: ['Perda de peso'], vagas: 'sim', email: 'nuno@example.com' },
    ];
    for (const pedido of pedidos) {
      const r = await fazerPedido({ ...comuns, ...pedido });
      verificar(`pedido de ${pedido.nome}`, r.status === 200, JSON.stringify(r.corpo));
    }
    base = abrirBaseDeDados(app);
    const [ana, bruno, carmen, duarte, eva, nuno] = pedidos.map(({ nome }) => base.cliente(nome));
    const admin = await entrarNoPainel();
    for (const cliente of [ana, bruno, carmen, duarte, eva, nuno]) await publicar(admin, cliente.id);

    // ---------- Na app: procurar e escolher ----------
    const sessao = await entrarComoCliente(admin, ana.id);
    const procurar = async (q, cookie = sessao) => {
      const resposta = await obter(`/api/meu/rede?q=${encodeURIComponent(q)}`, { headers: { cookie } });
      return resposta.status === 200 ? (await resposta.json()).colegas.map((colega) => colega.nome) : resposta.status;
    };
    verificar('procura-se pelo nome, sem acentos nem maiúsculas', (await procurar('CARMEN')).join() === 'Cármen Vagas');
    verificar('só colegas da mesma profissão, na rede, e nunca a própria', (await procurar('nuno')).length === 0 && (await procurar('eva')).length === 0 && (await procurar('ana')).length === 0);
    verificar('quem está sem vagas também se pode escolher (aparece quando tiver)', (await procurar('duarte')).join() === 'Duarte Cheio');
    verificar('com menos de 2 letras, nada', (await procurar('c')).length === 0);
    verificar('sem sessão, nada', (await obter('/api/meu/rede?q=bruno')).status === 401);

    const guardar = async (ids, cookie = sessao) => {
      const resposta = await obter('/api/meu/rede', { method: 'PUT', ...json({ colegasIndicados: ids }, cookie) });
      return { status: resposta.status, corpo: await resposta.json() };
    };
    verificar('não se indica um colega de outra profissão', (await guardar([nuno.id])).status === 400);
    verificar('nem quem não está na rede', (await guardar([eva.id])).status === 400);
    verificar('nem mais de 3, nem quem não existe', (await guardar([bruno.id, carmen.id, duarte.id, eva.id])).status === 400 && (await guardar([99999])).status === 400);
    let g = await guardar([carmen.id, duarte.id]);
    verificar(
      'indicar dois colegas: fica a ordem, e a app sabe quem aparece e quem não',
      g.status === 200 && JSON.stringify(base.cliente('Ana Cheia').dados.colegasIndicados) === JSON.stringify([carmen.id, duarte.id]) && g.corpo.indicados.map((colega) => colega.estado).join() === 'aparece,sem-vagas',
      JSON.stringify(g.corpo),
    );
    let html = await texto('/meu/', sessao);
    verificar('a app mostra os colegas indicados, e porque é que um não aparece', html.includes('Colegas que indicas') && html.includes('Cármen Vagas') && html.includes('Sem vagas de momento: não aparece até ter vagas'));

    // ---------- Na página da rede ----------
    // Só a parte visível (o Next junta no fim os dados da página), sem os comentários que o React põe entre textos
    const pagina = async (caminho) => (await texto(caminho)).split('</main>')[0].replaceAll('<!-- -->', '');
    html = await pagina(`/rede/${ana.slug}`);
    const indicados = html.slice(html.indexOf('id="t-indicados"'), html.indexOf('id="t-outros"'));
    verificar('primeiro os indicados com vagas (a Cármen, mesmo noutra cidade), e não os que estão sem vagas', indicados.includes('Indicados por Ana Cheia') && indicados.includes('Cármen Vagas') && !indicados.includes('Duarte Cheio'));
    const outros = html.slice(html.indexOf('id="t-outros"'));
    verificar('depois os outros, automáticos, com o aviso, e sem repetir os indicados', outros.includes('Bruno Vagas') && !outros.includes('Cármen Vagas') && outros.includes('Não é uma recomendação pessoal de Ana Cheia'));
    verificar('o aviso não fica por cima dos indicados', !indicados.includes('Não é uma recomendação pessoal'));

    g = await guardar([]);
    html = await pagina(`/rede/${ana.slug}`);
    verificar('sem indicados, só a lista automática, com o aviso', g.status === 200 && !html.includes('t-indicados') && html.includes('Cármen Vagas') && html.includes('Bruno Vagas') && html.includes('Não é uma recomendação pessoal'));

    // ---------- Quem não está na rede ----------
    const sessaoEva = await entrarComoCliente(admin, eva.id);
    verificar('quem não está na rede não indica ninguém', (await guardar([bruno.id], sessaoEva)).status === 400);
    verificar('e a app não lhe mostra a escolha', !(await texto('/meu/', sessaoEva)).includes('Colegas que indicas'));

    // ---------- Um diretório só se mostra com profissionais suficientes (lib/publico/diretorio.js, diretorioAberto) ----------
    const sitemap = await texto('/sitemap.xml');
    verificar('o diretório com profissionais suficientes entra no sitemap.xml, o quase vazio não', sitemap.includes('/psicologos<') && !sitemap.includes('/nutricionistas'));
    const semIndexar = (pagina) => pagina.includes('<meta name="robots" content="noindex"');
    verificar('e o quase vazio não se mostra ao Google', semIndexar(await texto('/nutricionistas')) && !semIndexar(await texto('/psicologos')));
    html = await texto('/');
    verificar('o rodapé da página principal só leva aos abertos', html.includes('Encontrar um psicólogo') && !html.includes('Encontrar um nutricionista'));
    verificar('a página da rede só leva ao diretório aberto', (await pagina(`/rede/${ana.slug}`)).includes('Ver todos os psicólogos') && !(await pagina(`/rede/${nuno.slug}`)).includes('Ver todos os nutricionistas'));
  } finally {
    base?.fechar();
    await app.parar();
  }
});
