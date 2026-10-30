// O painel: o Início (antes de abrir, a lista a caminho dos 180; depois, a faturação face ao plano), as metas de cada
// mês, o menu, a lista de clientes em /painel/clientes e as definições. E as contas do plano (lib/meta.js).
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, abrirBaseDeDados, arrancarApp, diaLisboa, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

// O React separa os textos com <!-- -->: fora, para comparar
const limpo = (html) => html.replace(/<!-- -->/g, '');
const pagina = async (caminho, admin) => limpo(await texto(caminho, admin));
// A ligação marcada (aria-current), com os atributos em qualquer ordem
const marcada = (html, nome) => new RegExp(`<a[^>]*aria-current="page"[^>]*>${nome}`).test(html);

executar(async () => {
  // ---------- As contas do plano ----------
  const { euros, faturacaoEsperada, clientesEsperados, listaEsperada } = await import(pathToFileURL(path.join(APP, 'src/lib/meta.js')).href);
  verificar(
    'o caminho da lista: 0 a 28 de novembro, 68 antes do Natal, parado na pausa e as etapas de janeiro',
    [['2026-11-28', 0], ['2026-12-20', 68], ['2027-01-03', 68], ['2027-01-10', 90], ['2027-01-24', 135], ['2027-01-31', 180], ['2027-03-01', 180]].every(([dia, total]) => Math.round(listaEsperada(dia)) === total),
  );
  verificar(
    'a faturação e os clientes do plano: o lançamento nas duas primeiras semanas e o ano inteiro',
    faturacaoEsperada('2027-02-01', '2027-02-15') === 2978 && faturacaoEsperada('2027-02-01', '2028-02-01') === 12000 && Math.round(clientesEsperados('2027-02-01', '2027-02-15')) === 22,
  );
  verificar('os euros têm sempre o separador dos milhares', /^3\s804\s€$/u.test(euros(3804)) && /^12\s000\s€$/u.test(euros(12000)), euros(3804));

  // ---------- Antes de abrir ----------
  let app = await arrancarApp({ env: { CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  try {
    const admin = await entrarNoPainel();
    // A base de dados só nasce na primeira página que a lê
    await texto('/painel/', admin);
    const base = abrirBaseDeDados(app);
    // 6 confirmados (3 nos últimos 7 dias, 1 nos 7 anteriores) e 1 por confirmar
    const inscrever = base.bd.prepare('INSERT INTO lista_lancamento (email, profissao, origem, token, criado_em, confirmado_em, email_base) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const confirmados = [[-20, 'instagram'], [-16, 'instagram'], [-9, 'google'], [-3, 'instagram'], [-1, 'colega'], [0, 'instagram']];
    confirmados.forEach(([dias, origem], i) => {
      const momento = `${diaLisboa(dias)}T12:00:00.000Z`;
      inscrever.run(`pessoa${i}@exemplo.test`, 'psicologia', origem, `token-${i}`, momento, momento, `pessoa${i}@exemplo.test`);
    });
    inscrever.run('falta@exemplo.test', 'psicologia', '', 'token-falta', `${diaLisboa(0)}T09:00:00.000Z`, null, 'falta@exemplo.test');
    // 60 visitas nos últimos 7 dias
    const visitar = base.bd.prepare('INSERT INTO visitas_principal (dia, pagina, origem, total) VALUES (?, ?, ?, ?)');
    for (let n = 0; n < 6; n++) visitar.run(diaLisboa(-n), 'inicio', 'instagram', 10);

    let html = await pagina('/painel/', admin);
    verificar(
      'o Início abre com o menu de todas as páginas, e o Início marcado',
      marcada(html, 'Início') && ['/painel/clientes', '/painel/metas', '/painel/lancamento', '/painel/origens', '/painel/definicoes'].every((ligacao) => html.includes(`href="${ligacao}"`)),
    );
    verificar('antes de abrir, conta os confirmados contra os 180', /class="numero__valor">6 <span class="numero__de">de 180<\/span>/.test(html));
    verificar(
      'e os dos últimos 7 dias, face aos 7 anteriores, e quantos visitantes confirmaram',
      /Confirmados nos últimos 7 dias<\/p><p class="numero__valor">3<\/p>/.test(html) && html.includes('▲ +2 face aos 7 dias anteriores') && html.includes('5 % confirmaram a inscrição'),
    );
    verificar('o gráfico mostra o real e o plano', html.includes('A caminho dos 180 confirmados') && html.includes('class="tendencia__real"') && html.includes('class="tendencia__plano"'));
    verificar('e de onde vêm os confirmados', /<span class="partes__nome">Instagram<\/span><span class="partes__valor">4<\/span>/.test(html));
    verificar('sem pedidos por rever nem clientes a cobrar, não há nada à espera', html.includes('Nada à tua espera'));

    // ---------- As metas ----------
    const mes = diaLisboa(0).slice(0, 7);
    const guardar = (alvos, cookie = admin) => obter('/api/metas', { method: 'PUT', ...json({ mes, alvos }, cookie) });
    verificar('marcar metas sem sessão é recusado', (await guardar({ inscritos: '1' }, '')).status === 401);
    let r = await guardar({ inscritos: 'muitos' });
    verificar('uma meta que não é um número é recusada', r.status === 400 && Boolean((await r.json()).erros?.inscritos));
    r = await guardar({ inscritos: '1', visitas: '1.000.000', pedidos: '0', clientes: '0', faturacao: '0' });
    const guardadas = () => Object.fromEntries(base.bd.prepare('SELECT indicador, alvo FROM metas WHERE mes = ? ORDER BY indicador').all(mes).map((linha) => [linha.indicador, Number(linha.alvo)]));
    verificar(
      'as metas do mês ficam guardadas, com 0 para "sem meta"',
      r.status === 200 && JSON.stringify(guardadas()) === JSON.stringify({ clientes: 0, faturacao: 0, inscritos: 1, pedidos: 0, visitas: 1000000 }),
      JSON.stringify(guardadas()),
    );
    html = await pagina('/painel/', admin);
    const noMes = confirmados.filter(([dias]) => diaLisboa(dias).startsWith(mes)).length;
    verificar(
      'o Início mostra as metas do mês: a cumprida e a que vai atrás (ou ainda é cedo), e não as de 0',
      html.includes(`<strong>${noMes}</strong> de 1`) && html.includes('✓</span> Cumprida') && /▼<\/span> Atrás|•<\/span> Ainda é cedo/.test(html) && !html.includes('Pedidos de site</span>'),
    );
    html = await pagina('/painel/metas', admin);
    verificar('a página das metas tem o formulário dos próximos meses e o plano', html.includes('Guardar as metas de') && html.includes('O plano') && html.includes('90 confirmados até 10 de janeiro'));
    await guardar({ inscritos: '1', visitas: '' , pedidos: '0', clientes: '0', faturacao: '0' });
    verificar('em branco, a meta marcada sai (volta a valer a sugerida pelo plano)', !('visitas' in guardadas()));
    base.fechar();
  } finally {
    await app.parar();
  }

  // ---------- Depois de abrir: há 20 dias ----------
  app = await arrancarApp({ env: { CONSULTORIO_PRE_LANCAMENTO: 'nao', CONSULTORIO_DATA_DO_LANCAMENTO: diaLisboa(-20) } });
  try {
    for (const [nome, cidade] of [['Ana Inicio', 'Braga'], ['Bruno Inicio', 'Porto'], ['Carla Rever', 'Faro']]) await fazerPedido({ nome, cidade });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [ana, bruno] = ['Ana Inicio', 'Bruno Inicio'].map((nome) => base.cliente(nome));
    await publicar(admin, ana.id);
    await publicar(admin, bruno.id);
    await obter(`/api/clientes/${ana.id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(0), tipo: 'entrada', valor: '149' }, admin) });

    let html = await pagina('/painel/', admin);
    verificar('depois de abrir, o faturado desde a abertura, face ao plano', /Faturado desde a abertura<\/p><p class="numero__valor">149\s€ <span class="numero__de">de 12\s000\s€<\/span>/u.test(html) && html.includes('atrás do plano'));
    verificar('os clientes contra os 63, e os pedidos do mês', /class="numero__valor">1 <span class="numero__de">de 63<\/span>/.test(html) && /Pedidos este mês<\/p><p class="numero__valor">3<\/p>/.test(html));
    verificar('o que há por receber: o Bruno ainda sem a entrada', html.includes('1 sem a entrada'));
    verificar(
      'o que pede uma ação liga à lista já filtrada',
      html.includes('href="/painel/clientes?ver=por_rever">1 pedido por rever') && html.includes('href="/painel/clientes?ver=a_cobrar">1 cliente a cobrar'),
    );
    verificar('o menu diz quantos pedidos estão por rever', html.includes('class="menu-painel__conta">1<span class="escondido"> por rever</span>'));
    verificar('o gráfico da faturação e o funil', html.includes('Faturação do 1.º ano') && html.includes('De quem visita a quem paga') && /Pediram o site<\/span><span class="partes__valor">3</.test(html));

    html = await pagina('/painel/clientes', admin);
    verificar('a lista de clientes está em /painel/clientes, com os filtros', marcada(html, 'Clientes') && html.includes('Todos (4)') && html.includes('Por rever (1)'));
    html = await pagina(`/painel/${ana.id}`, admin);
    verificar('a página de um cliente volta à lista', /<a(?=[^>]*class="voltar")(?=[^>]*href="\/painel\/clientes")/.test(html) && marcada(html, 'Clientes'));
    html = await pagina('/painel/definicoes', admin);
    // (O telemóvel e as notificações só aparecem no browser, depois de se saber o que o aparelho permite)
    verificar('as definições têm publicar todos e as cópias de segurança', ['Sites publicados', 'Cópias de segurança'].every((parte) => html.includes(parte)));
    const semSessao = await obter('/painel/metas', { redirect: 'manual' });
    verificar('sem sessão, as páginas do painel levam à entrada', semSessao.status === 307 && semSessao.headers.get('location').includes('/painel/entrar'));
    base.fechar();
  } finally {
    await app.parar();
  }
});
