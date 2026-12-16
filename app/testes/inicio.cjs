// O painel: o Início (antes de abrir, a lista a caminho dos 110 psicólogos; depois, a faturação face ao plano), as metas de cada
// mês, o menu, a lista de clientes em /painel/clientes e as definições. E as contas do plano (lib/numeros/meta.js).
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
  const { euros, faturacaoEsperada, clientesEsperados, listaEsperada } = await import(pathToFileURL(path.join(APP, 'src/lib/numeros/meta.js')).href);
  // O calendário antecipado de 10/11/2026 (pesquisa/17): a página no ar sem anúncio a 23 de novembro, as conversas, o
  // arranque discreto de 1 a 19 de dezembro, a pausa do Natal e a campanha de 4 de janeiro a 28 de fevereiro, só para
  // psicólogos
  const caminho = [
    ['2026-11-10', 0], ['2026-11-23', 0], ['2026-11-30', 5], ['2026-12-19', 15], ['2026-12-25', 15], ['2027-01-03', 15], ['2027-01-24', 41],
    ['2027-01-31', 55], ['2027-02-14', 80], ['2027-02-28', 110], ['2027-04-20', 110],
  ];
  verificar(
    'o caminho da lista: 0 até 23 de novembro, 5 com as conversas, 15 no arranque discreto, parada no Natal, 41 três semanas depois e as etapas (55, 80 e 110)',
    caminho.every(([dia, total]) => Math.round(listaEsperada(dia)) === total),
    JSON.stringify(caminho.map(([dia]) => [dia, Math.round(listaEsperada(dia))])),
  );
  verificar(
    'a faturação e os clientes do plano: o lançamento nas duas primeiras semanas e, a 31 de dezembro, os 15 000 € e os 73 clientes',
    faturacaoEsperada('2027-04-19', '2027-05-03') === 2978 &&
      faturacaoEsperada('2027-04-19', '2027-12-31') === 15000 &&
      faturacaoEsperada('2027-04-19', '2028-04-19') === 15000 &&
      Math.round(clientesEsperados('2027-04-19', '2027-05-03')) === 22 &&
      Math.round(clientesEsperados('2027-04-19', '2027-12-31')) === 73,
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
    // E uma nutricionista confirmada hoje, que não conta para a meta (só os psicólogos contam)
    inscrever.run('nutri@exemplo.test', 'nutricao', 'instagram', 'token-nutri', `${diaLisboa(0)}T10:00:00.000Z`, `${diaLisboa(0)}T10:00:00.000Z`, 'nutri@exemplo.test');
    // 60 visitas nos últimos 7 dias
    const visitar = base.bd.prepare('INSERT INTO visitas_principal (dia, pagina, origem, total) VALUES (?, ?, ?, ?)');
    for (let n = 0; n < 6; n++) visitar.run(diaLisboa(-n), 'inicio', 'instagram', 10);

    let html = await pagina('/painel/', admin);
    verificar(
      'o Início abre com o menu de todas as páginas, e o Início marcado',
      marcada(html, 'Início') && ['/painel/clientes', '/painel/metas', '/painel/lancamento', '/painel/origens', '/painel/definicoes'].every((ligacao) => html.includes(`href="${ligacao}"`)),
    );
    verificar(
      'antes de abrir, conta os psicólogos confirmados contra os 110, sem a nutricionista',
      /Psicólogos confirmados<\/p><p class="numero__valor">6 <span class="numero__de">de 110<\/span>/.test(html) && html.includes('Só contam os psicólogos, como a meta'),
    );
    verificar(
      'e os dos últimos 7 dias, face aos 7 anteriores, e quantos visitantes confirmaram',
      /Confirmados nos últimos 7 dias<\/p><p class="numero__valor">3<\/p>/.test(html) && html.includes('▲ +2 face aos 7 dias anteriores') && html.includes('5 % confirmaram a inscrição'),
    );
    verificar('o gráfico mostra o real e o plano', html.includes('A caminho dos 110 psicólogos confirmados') && html.includes('class="tendencia__real"') && html.includes('class="tendencia__plano"'));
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
    verificar('a página das metas tem o formulário dos próximos meses e o plano', html.includes('Guardar as metas de') && html.includes('O plano') && html.includes('Lista de lançamento (psicólogos confirmados):') && html.includes('55 até 31 de janeiro · 80 até 14 de fevereiro · 110 até 28 de fevereiro'));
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
    verificar('depois de abrir, o faturado em 2027, face ao plano', /Faturado em 2027<\/p><p class="numero__valor">149\s€ <span class="numero__de">de 15\s000\s€<\/span>/u.test(html) && html.includes('atrás do plano'));
    verificar('os clientes contra os 73, e os pedidos do mês', /class="numero__valor">1 <span class="numero__de">de 73<\/span>/.test(html) && /Pedidos este mês<\/p><p class="numero__valor">3<\/p>/.test(html));
    verificar('o que há por receber: o Bruno ainda sem a entrada', html.includes('1 sem a entrada'));
    verificar(
      'o que pede uma ação liga à lista já filtrada',
      html.includes('href="/painel/clientes?ver=por_rever">1 pedido por rever') && html.includes('href="/painel/clientes?ver=a_cobrar">1 cliente a cobrar'),
    );
    verificar('o menu diz quantos pedidos estão por rever', html.includes('class="menu-painel__conta">1<span class="escondido"> por rever</span>'));
    verificar('o gráfico da faturação e o funil', html.includes('Faturação de 2027') && html.includes('De quem visita a quem paga') && /Pediram o site<\/span><span class="partes__valor">3</.test(html));

    html = await pagina('/painel/clientes', admin);
    verificar('a lista de clientes está em /painel/clientes, com os filtros', marcada(html, 'Clientes') && html.includes('Todos (4)') && html.includes('Por rever (1)'));
    html = await pagina(`/painel/${ana.id}`, admin);
    verificar('a página de um cliente volta à lista', /<a(?=[^>]*class="voltar")(?=[^>]*href="\/painel\/clientes")/.test(html) && marcada(html, 'Clientes'));

    // ---------- Os sites sem contactos há 60 dias ----------
    const contar = base.bd.prepare('INSERT INTO estatisticas (cliente_id, dia, tipo, total) VALUES (?, ?, ?, 1)');
    const semContactos = async () => {
      const lista = await pagina('/painel/clientes?ver=sem_contactos', admin);
      return ['Ana Inicio', 'Bruno Inicio', 'Carla Rever'].filter((nome) => lista.includes(nome)).join(', ');
    };
    verificar('um site novo ainda não conta como "sem contactos"', (await semContactos()) === '' && !(await pagina('/painel/', admin)).includes('sem contactos há'));
    contar.run(ana.id, diaLisboa(-70), 'visita');
    contar.run(ana.id, diaLisboa(-1), 'visita');
    contar.run(bruno.id, diaLisboa(-70), 'visita');
    contar.run(bruno.id, diaLisboa(-59), 'whatsapp');
    verificar('com visitas há mais de 60 dias e nenhum contacto, aparece; com um contacto há 59, não', (await semContactos()) === 'Ana Inicio', await semContactos());
    verificar('o Início avisa e liga à lista', (await pagina('/painel/', admin)).includes('href="/painel/clientes?ver=sem_contactos">1 site sem contactos há 60 dias'));
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.vagas', 'nao') WHERE id = ?").run(ana.id);
    verificar('quem está sem vagas não conta', (await semContactos()) === '');
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.vagas', 'sim') WHERE id = ?").run(ana.id);
    contar.run(ana.id, diaLisboa(0), 'telefone');
    verificar('com um contacto, sai da lista', (await semContactos()) === '');

    html = await pagina('/painel/definicoes', admin);
    // (O telemóvel e as notificações só aparecem no browser, depois de se saber o que o aparelho permite)
    verificar('as definições têm publicar todos e as cópias de segurança', ['Sites publicados', 'Cópias de segurança'].every((parte) => html.includes(parte)));

    // ---------- A isenção de IVA: o faturado no ano, perto e depois dos 15 000 € e dos 18 750 € ----------
    const pagar = (valor) => obter(`/api/clientes/${ana.id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(0), tipo: 'anuidade', valor }, admin) });
    verificar('longe dos 15 000 €, nada sobre o IVA', !(await pagina('/painel/', admin)).includes('isenção de IVA'));
    await pagar('13400');
    html = await pagina('/painel/', admin);
    verificar('a 90% do limite, avisa quanto falta para os 15 000 €', /Faltam 1\s451\s€ para os 15\s000\s€ da isenção de IVA/u.test(html));
    await pagar('1500');
    html = await pagina('/painel/', admin);
    verificar('passados os 15 000 €, o IVA começa a 1 de janeiro', /Passaste os 15\s000\s€ em \d{4}: a isenção de IVA dura até 31 de dezembro/u.test(html));
    await pagar('4000');
    html = await pagina('/painel/', admin);
    verificar('passados os 18 750 €, a isenção acaba logo', /Passaste os 18\s750\s€ em \d{4}: a isenção de IVA acabou/u.test(html));
    const semSessao = await obter('/painel/metas', { redirect: 'manual' });
    verificar('sem sessão, as páginas do painel levam à entrada', semSessao.status === 307 && semSessao.headers.get('location').includes('/painel/entrar'));
    base.fechar();
  } finally {
    await app.parar();
  }
});
