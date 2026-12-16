// Línguas, marcação online, guardar contacto, aviso no site, horários livres, textos, estatísticas,
// notificações da app do cliente e o lembrete da semana
const fs = require('node:fs');
const path = require('node:path');
const {
  BASE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, esperarPor, executar, fazerPedido, fotografia, guardarNoPainel,
  horaLisboa, json, obter, publicar, servicoDeNotificacoes, subscreverAdmin, texto, verificar,
} = require('./ajudas.cjs');

executar(async () => {
  const push = await servicoDeNotificacoes();
  // As tarefas periódicas (o lembrete da semana) ficam paradas até ao fim: testam-se ao arrancar outra vez
  let app = await arrancarApp({ env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '3600' } });
  const lerFicheiro = (...partes) => fs.readFileSync(path.join(...partes), 'utf8');
  const existe = (...partes) => fs.existsSync(path.join(...partes));
  let base;
  try {
    // ---------- Preparação: três pedidos, a Joana com fotografia ----------
    const foto = await fotografia();
    for (const nome of ['Joana Silva', 'Rui Costa', 'Rita Rever']) await fazerPedido({ nome, onde: 'ambos' }, { foto: nome === 'Joana Silva' ? foto : null });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    subscreverAdmin(base, push.subscricao('/admin'));
    const [joana, rui, rita] = ['Joana Silva', 'Rui Costa', 'Rita Rever'].map((nome) => base.cliente(nome));
    const site = (pessoa, ficheiro = 'index.html') => lerFicheiro(app.publicar, pessoa.slug, ficheiro);

    // ---------- Línguas e marcação online (painel) ----------
    let g = await guardarNoPainel(admin, base, 'Joana Silva', { linguas: ['Inglês', 'Português', 'Klingon'], marcacaoOnline: 'https://calendly.com/joana-silva' });
    verificar('o painel guarda as línguas, pela ordem das opções e sem as inventadas', g.status === 200 && JSON.stringify(base.cliente('Joana Silva').dados.linguas) === '["Português","Inglês"]');
    g = await guardarNoPainel(admin, base, 'Rui Costa', { marcacaoOnline: 'calendly.com/rui' });
    verificar('link de marcação sem https:// é recusado', g.status === 400 && Boolean(g.corpo.erros?.marcacaoOnline));
    await publicar(admin, joana.id);
    await publicar(admin, rui.id);
    let html = site(joana);
    verificar('o site mostra as línguas no selo e no cartão', html.includes('Consultas em português e inglês') && html.includes('<dt>Línguas</dt>'));
    verificar('o site tem a frase em inglês', html.includes('<span lang="en">Sessions also available in English.</span>'));
    verificar('dados estruturados com as línguas', html.includes('"availableLanguage":["pt","en"]'));
    verificar('com marcação online, o botão principal é «Marcar online»', (html.match(/href="https:\/\/calendly\.com\/joana-silva" data-contacto="marcacao">Marcar online</g) ?? []).length === 4);
    verificar('e a mensagem fica como segunda opção', html.includes('data-contacto="whatsapp">Enviar mensagem</a>'));

    // ---------- Guardar contacto (vCard) ----------
    const vcf = site(joana, 'contacto.vcf');
    const linhas = vcf.split('\r\n');
    verificar('contacto.vcf publicado', vcf.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n') && vcf.trimEnd().endsWith('END:VCARD'));
    verificar(
      'com nome, título, telefone, email e cédula',
      ['N:Silva;Joana;;;', 'FN:Joana Silva', 'TITLE:Psicóloga clínica', 'TEL;TYPE=CELL,VOICE:+351912345678', 'EMAIL;TYPE=INTERNET:teste@example.com', 'Cédula profissional n.º 11111 (Ordem dos Psicólogos Portugueses)'].every((parte) => vcf.includes(parte)),
    );
    verificar('com a fotografia', vcf.includes('PHOTO;ENCODING=b;TYPE=JPEG:'));
    verificar('linhas com 75 bytes no máximo', linhas.every((linha) => Buffer.byteLength(linha) <= 75));
    // O site já não tem a ligação "Guardar nos contactos" (pesquisa/08): o contacto.vcf fica para o QR do cartão
    let r = await obter(`/${joana.slug}/contacto.vcf`);
    verificar('o site serve o contacto como vCard', r.status === 200 && r.headers.get('content-type') === 'text/vcard; charset=utf-8');
    r = await obter('/exemplo/contacto.vcf');
    verificar('o exemplo também tem contacto', r.status === 200 && (await r.text()).includes('FN:Inês Exemplo'));

    // ---------- App do cliente ----------
    const sessao = await entrarComoCliente(admin, joana.id);
    const meu = async (mudanca) => {
      const resposta = await obter('/api/meu', { method: 'PATCH', ...json(mudanca, sessao) });
      return { status: resposta.status, corpo: await resposta.json() };
    };

    // ---------- Horários livres ----------
    const amanha = diaLisboa(1);
    let m = await meu({
      horariosLivres: [
        { dia: amanha, hora: '18:30', onde: 'online' },
        { dia: diaLisboa(-1), hora: '10:00', onde: 'online' },
        { dia: amanha, hora: '18:30', onde: 'consultorio' },
        { dia: diaLisboa(3), hora: '09:00', onde: 'consultorio' },
      ],
    });
    verificar('horários guardados: os passados e os repetidos saem', m.status === 200 && m.corpo.horariosLivres.length === 2 && m.corpo.horariosLivres[0].dia === amanha, JSON.stringify(m.corpo.horariosLivres));
    m = await meu({ horariosLivres: [{ dia: amanha, hora: '25:00', onde: 'online' }] });
    verificar('hora inválida é recusada', m.status === 400 && /sem dia, hora ou local/.test(m.corpo.erro));
    m = await meu({ horariosLivres: [{ dia: diaLisboa(120), hora: '10:00', onde: 'online' }] });
    verificar('mais de três meses à frente é recusado', m.status === 400 && /três meses/.test(m.corpo.erro));
    m = await meu({ horariosLivres: [{ dia: '2026-02-30', hora: '10:00', onde: 'online' }] });
    verificar('um dia que não existe é recusado', m.status === 400);
    html = site(joana);
    verificar('o site mostra os horários livres', (html.match(/data-quando="/g) ?? []).length === 2 && html.includes(`data-quando="${amanha}T18:30"`) && html.includes('data-com-horarios'));
    verificar('cada horário abre o WhatsApp com o pedido escrito', html.includes(encodeURIComponent('às 18:30 (consulta online). Gostava de o marcar.')));
    verificar('e há uma ligação para eles no início', html.includes('<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>'));
    await meu({ vagas: 'nao' });
    verificar('sem vagas, os horários saem do site', !site(joana).includes('data-quando='));
    await meu({ vagas: 'sim' });
    verificar('com vagas, voltam', site(joana).includes('data-quando='));

    // ---------- Aviso no site ----------
    m = await meu({ aviso: { texto: 'Estou de férias até dia 3. Respondo depois.', de: diaLisboa(0), ate: diaLisboa(3) } });
    verificar('aviso guardado', m.status === 200 && m.corpo.aviso?.ate === diaLisboa(3));
    html = site(joana);
    verificar('o site mostra o aviso já hoje', html.includes(`<div class="aviso-site" data-de="${diaLisboa(0)}" data-ate="${diaLisboa(3)}">`) && html.includes('Estou de férias até dia 3.'));
    verificar('também junto aos contactos', /<p class="(cartao-)?contactos__aviso"/.test(html));
    await meu({ aviso: { texto: 'Ausente na próxima semana.', de: diaLisboa(5), ate: diaLisboa(9) } });
    verificar('um aviso que começa mais tarde fica escondido até lá', site(joana).includes(`data-ate="${diaLisboa(9)}" hidden>`));
    m = await meu({ aviso: { texto: 'X', de: diaLisboa(5), ate: diaLisboa(2) } });
    verificar('fim antes do início é recusado', m.status === 400 && /depois do primeiro/.test(m.corpo.erro));
    verificar('aviso sem texto é recusado', (await meu({ aviso: { texto: '', ate: diaLisboa(2) } })).status === 400);
    verificar('aviso com mais de 160 caracteres é recusado', (await meu({ aviso: { texto: 'a'.repeat(161), ate: diaLisboa(2) } })).status === 400);
    m = await meu({ aviso: null });
    verificar('tirar o aviso', m.status === 200 && m.corpo.aviso === null && !site(joana).includes('aviso-site'));
    await meu({ aviso: { texto: 'De férias até dia 3.', ate: diaLisboa(3) } });

    // ---------- O painel não apaga o que o cliente fez na app ----------
    g = await guardarNoPainel(admin, base, 'Joana Silva', { frase: 'Psicologia para adultos, em Braga e online.' });
    const depois = base.cliente('Joana Silva').dados;
    verificar('guardar no painel mantém os horários e o aviso', g.status === 200 && depois.horariosLivres?.length === 2 && depois.aviso?.texto === 'De férias até dia 3.');

    // ---------- Textos ----------
    const novoTexto = async (titulo, corpo) => {
      const resposta = await obter('/api/meu/textos', { method: 'POST', ...json({ titulo, corpo }, sessao) });
      return { status: resposta.status, corpo: await resposta.json() };
    };
    const antesAdmin = push.recebidas('/admin').length;
    let t = await novoTexto('Ansiedade nos exames', 'O primeiro parágrafo explica o que é.\nContinua na mesma linha.\n\n## O que fazer\n\n- Dormir bem\n- Fazer pausas\n\nUm último parágrafo.');
    verificar('texto novo guardado', t.status === 200 && t.corpo.texto.slug === 'ansiedade-nos-exames');
    const primeiro = t.corpo.texto;
    const paginaTexto = site(joana, path.join('textos', 'ansiedade-nos-exames.html'));
    verificar('página do texto publicada, com subtítulo e lista', paginaTexto.includes('<h1 id="t-artigo">Ansiedade nos exames</h1>') && paginaTexto.includes('<h2>O que fazer</h2>') && paginaTexto.includes('<ul><li>Dormir bem</li><li>Fazer pausas</li></ul>'));
    verificar('as linhas seguidas juntam-se no mesmo parágrafo', paginaTexto.includes('<p>O primeiro parágrafo explica o que é. Continua na mesma linha.</p>'));
    verificar('a página do texto usa os ficheiros da pasta de cima', paginaTexto.includes('href="../base.css"') && paginaTexto.includes('href="../#textos"'));
    verificar('a página do texto conta as leituras', paginaTexto.includes('"texto":"ansiedade-nos-exames"'));
    html = site(joana);
    verificar('a página inicial mostra o texto e o menu leva lá', html.includes('href="textos/ansiedade-nos-exames.html"') && html.includes('<a href="#textos">Textos</a>'));
    verificar(
      'tu recebes um aviso do texto novo',
      (await esperarPor(() => push.recebidas('/admin').length > antesAdmin)) && push.recebidas('/admin').at(-1).texto === 'Escreveu um texto: «Ansiedade nos exames».',
    );
    t = await novoTexto('Ansiedade nos exames', 'Outro.');
    verificar('o mesmo título ganha outro endereço', t.corpo.texto?.slug === 'ansiedade-nos-exames-2');
    t = await novoTexto('Perturbações alimentares na adolescência: sinais a que os pais devem estar atentos', 'Texto.');
    verificar('título comprido: o endereço acaba numa palavra inteira', t.corpo.texto?.slug === 'perturbacoes-alimentares-na-adolescencia-sinais-a-que-os', t.corpo.texto?.slug);
    t = await novoTexto('<script>alert(1)</script>', 'Texto com <b>tags</b> & coisas.');
    const perigoso = t.corpo.texto;
    const paginaPerigosa = site(joana, path.join('textos', `${perigoso.slug}.html`));
    verificar('HTML no título e no texto fica escapado', !paginaPerigosa.includes('<script>alert') && paginaPerigosa.includes('&lt;script&gt;alert(1)&lt;/script&gt;') && paginaPerigosa.includes('&lt;b&gt;tags&lt;/b&gt; &amp; coisas'));
    t = await novoTexto('', '');
    verificar('texto sem título nem corpo é recusado', t.status === 400 && t.corpo.erros?.titulo && t.corpo.erros?.corpo);
    r = await obter(`/api/meu/textos/${primeiro.id}`, { method: 'PUT', ...json({ titulo: 'Ansiedade em época de exames', corpo: 'Novo texto.' }, sessao) });
    const mudado = (await r.json()).texto;
    verificar('mudar o título mantém o endereço', r.status === 200 && mudado.slug === 'ansiedade-nos-exames' && site(joana, path.join('textos', 'ansiedade-nos-exames.html')).includes('<h1 id="t-artigo">Ansiedade em época de exames</h1>'));
    r = await obter(`/api/meu/textos/${perigoso.id}`, { method: 'DELETE', headers: { cookie: sessao } });
    verificar('apagar um texto tira a página do site', r.status === 200 && !existe(app.publicar, joana.slug, 'textos', `${perigoso.slug}.html`));
    verificar('apagar um texto que não existe dá 404', (await obter('/api/meu/textos/naoexiste', { method: 'DELETE', headers: { cookie: sessao } })).status === 404);
    verificar('sem sessão não se escreve', (await obter('/api/meu/textos', { method: 'POST', ...json({ titulo: 'x', corpo: 'y' }) })).status === 401);
    let pagina = await texto('/meu/textos', sessao);
    verificar('a app lista os textos', pagina.includes('Ansiedade em época de exames') && pagina.includes('Escrever um texto'));
    r = await obter(`/meu/textos/${primeiro.id}`, { headers: { cookie: sessao } });
    verificar('o editor abre o texto', r.status === 200 && (await r.text()).includes('Ansiedade em época de exames'));
    verificar('o editor de um texto novo abre', (await obter('/meu/textos/novo', { headers: { cookie: sessao } })).status === 200);
    verificar('um texto que não existe dá 404 na app', (await obter('/meu/textos/zzz', { headers: { cookie: sessao } })).status === 404);
    r = await obter(`/pre-visualizar/${joana.id}/textos/ansiedade-nos-exames.html`, { headers: { cookie: admin } });
    verificar('a pré-visualização do painel mostra o texto', r.status === 200 && (await r.text()).includes('Ansiedade em época de exames'));
    r = await obter('/exemplo/textos/ansiedade-quando-pedir-ajuda.html');
    verificar('o exemplo tem um texto', r.status === 200 && (await r.text()).includes('Ansiedade: quando vale a pena pedir ajuda'));
    html = await texto('/exemplo');
    verificar('o exemplo tem horários livres nos próximos dias e inglês', (html.match(/data-quando="/g) ?? []).length === 4 && html.includes('lang="en"'));

    // ---------- O script dos sites só vai quando faz falta ----------
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: {} }) });
    html = await r.text();
    verificar('a pré-visualização do assistente funciona, sem o script', r.status === 200 && html.includes('Marcar consulta') && !html.includes('<script>\n'));

    // ---------- Sitemap com domínio próprio ----------
    await guardarNoPainel(admin, base, 'Joana Silva', { dominio: 'joana.test' });
    await publicar(admin, joana.id);
    const sitemap = site(joana, 'sitemap.xml');
    verificar('com domínio, há sitemap.xml com os textos', sitemap.includes('<loc>https://joana.test/</loc>') && sitemap.includes('<loc>https://joana.test/textos/ansiedade-nos-exames.html</loc>'));
    verificar('e robots.txt a apontar para ele', site(joana, 'robots.txt').includes('Sitemap: https://joana.test/sitemap.xml'));
    verificar('o texto tem endereço canónico', site(joana, path.join('textos', 'ansiedade-nos-exames.html')).includes('<link rel="canonical" href="https://joana.test/textos/ansiedade-nos-exames.html">'));
    verificar('sem domínio, não há sitemap', !existe(app.publicar, rui.slug, 'sitemap.xml'));

    // ---------- Estatísticas ----------
    const evento = (corpo, ip, ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1') =>
      obter('/api/estatisticas', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8', 'x-forwarded-for': ip, 'user-agent': ua }, body: JSON.stringify(corpo) });
    const s = joana.slug;
    await evento({ site: s, tipo: 'visita', de: 'www.google.com/' }, '198.51.100.1');
    await evento({ site: s, tipo: 'visita', de: 'www.google.com/' }, '198.51.100.1');
    await evento({ site: s, tipo: 'visita', de: 'l.instagram.com/' }, '198.51.100.2');
    await evento({ site: s, tipo: 'visita', de: '' }, '198.51.100.3');
    await evento({ site: s, tipo: 'visita', de: '127.0.0.1/psicologos' }, '198.51.100.4');
    await evento({ site: s, tipo: 'texto', texto: 'ansiedade-nos-exames', de: 'interno' }, '198.51.100.1');
    await evento({ site: s, tipo: 'texto', texto: 'nao-existe' }, '198.51.100.1');
    await evento({ site: s, tipo: 'whatsapp' }, '198.51.100.1');
    await evento({ site: s, tipo: 'whatsapp' }, '198.51.100.1');
    await evento({ site: s, tipo: 'horario' }, '198.51.100.2');
    await evento({ site: s, tipo: 'telefone' }, '198.51.100.3');
    await evento({ site: s, tipo: 'rede' }, '198.51.100.3');
    await evento({ site: s, tipo: 'inventado' }, '198.51.100.5');
    await evento({ site: s, tipo: 'visita' }, '198.51.100.6', 'Googlebot/2.1 (+http://www.google.com/bot.html)');
    await evento({ site: rita.slug, tipo: 'visita' }, '198.51.100.7');
    verificar('a rota das estatísticas responde sempre 204', (await evento('não é json', '198.51.100.8')).status === 204);
    const totais = Object.fromEntries(base.bd.prepare('SELECT tipo, SUM(total) AS n FROM estatisticas WHERE cliente_id = ? GROUP BY tipo').all(joana.id).map((linha) => [linha.tipo, Number(linha.n)]));
    verificar('visitas contadas uma vez por pessoa', totais.visita === 4, JSON.stringify(totais));
    verificar('de onde vieram', totais['de:google'] === 1 && totais['de:instagram'] === 1 && totais['de:direto'] === 1 && totais['de:diretorio'] === 1 && !totais['de:interno']);
    verificar('leituras do texto', totais['texto:ansiedade-nos-exames'] === 1 && !totais['texto:nao-existe']);
    verificar('toques nos contactos, sem repetições', totais.whatsapp === 1 && totais.horario === 1 && totais.telefone === 1 && totais.rede === 1);
    verificar('robôs, tipos inventados e sites por publicar não contam', !totais.inventado && base.bd.prepare('SELECT COUNT(*) AS n FROM estatisticas WHERE cliente_id = ?').get(rita.id).n === 0);
    verificar('nada sobre quem visitou fica na base de dados', !JSON.stringify(base.bd.prepare('SELECT * FROM estatisticas').all()).includes('198.51.100'));
    pagina = await texto('/meu/', sessao);
    verificar('a app não mostra as visitas nem os contactos', pagina.includes('O teu site') && !/numero__valor|Visitas por dia|"visitas"|variacaoVisitas/.test(pagina));
    const noPainel = await texto(`/painel/${joana.id}`, admin);
    verificar('o painel mostra-os, em cada cliente', noPainel.includes('O site nos últimos 30 dias') && /numero__valor">5</.test(noPainel) && /numero__valor">3</.test(noPainel));
    verificar('com as origens, os contactos e os textos', ['Google', 'Diretório do Consultório Aberto', 'Pedidos de horário', 'Ansiedade em época de exames'].every((parte) => noPainel.includes(parte)));
    verificar('e quem foi ver colegas', noPainel.includes('1 pessoa foi ver colegas com vagas'));
    verificar('a app tem as secções novas', ['Como te marcam consulta', 'Vais estar fora?', 'Os meus textos'].every((parte) => pagina.includes(parte)));

    // ---------- Diretório: línguas e próximo horário (os filtros só aparecem com 6 ou mais: juntam-se mais quatro) ----------
    for (const nome of ['Ana Quatro', 'Bia Cinco', 'Carlos Seis', 'Dora Sete']) {
      verificar(`pedido de ${nome}`, (await fazerPedido({ nome, email: `${nome.split(' ')[0].toLowerCase()}@example.com` })).status === 200);
      await publicar(admin, base.cliente(nome).id);
    }
    pagina = await texto('/psicologos');
    verificar('o diretório tem o filtro das línguas', pagina.includes('aria-label="Língua das consultas"') && pagina.includes('lingua=Ingl%C3%AAs'));
    verificar('o cartão mostra as línguas e o próximo horário', pagina.includes('Também em inglês') && pagina.includes('Próximo horário livre:'));
    pagina = await texto(`/psicologos?lingua=${encodeURIComponent('Inglês')}`);
    // Pelos títulos dos cartões: os dados para o Google listam todos, como a página sem filtros (a canónica)
    verificar('o filtro mostra só quem dá consultas em inglês', pagina.includes('<h3>Joana Silva</h3>') && !pagina.includes('<h3>Rui Costa</h3>'));
    pagina = await texto(`/psicologos?lingua=${encodeURIComponent('Italiano')}`);
    verificar('uma língua sem ninguém explica e leva de volta', pagina.includes('Ainda não há psicólogos com consultas em italiano aqui.') && pagina.includes('Ver todas as línguas'));

    // ---------- Vagas: confirmar sem mudar ----------
    const vagasAntigas = () => base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.vagasAtualizadoEm', '2026-01-01T00:00:00.000Z') WHERE id = ?").run(joana.id);
    vagasAntigas();
    verificar('passados 30 dias, a app pergunta se as vagas continuam certas', (await texto('/meu/', sessao)).includes('Sim, continuam certas'));
    m = await meu({ vagas: 'sim' });
    verificar('confirmar atualiza a data', m.status === 200 && Date.now() - Date.parse(m.corpo.vagasAtualizadoEm) < 60_000);
    vagasAntigas();

    // ---------- Notificações do cliente ----------
    const subscricao = push.subscricao('/joana');
    verificar('ativar notificações sem sessão é recusado', (await obter('/api/meu/notificacoes', { method: 'POST', ...json(subscricao) })).status === 401);
    verificar('subscrição inválida é recusada', (await obter('/api/meu/notificacoes', { method: 'POST', ...json({ endpoint: 'http://inseguro' }, sessao) })).status === 400);
    verificar('o cliente ativa as notificações', (await obter('/api/meu/notificacoes', { method: 'POST', ...json(subscricao, sessao) })).status === 200);
    r = await obter('/api/meu/notificacoes/teste', { method: 'POST', headers: { cookie: sessao } });
    verificar('a notificação de teste chega ao aparelho do cliente', r.status === 200 && (await esperarPor(() => push.recebidas('/joana').length > 0)) && push.recebidas('/joana')[0].titulo === 'Notificações ativas');
    base.fechar();
    base = null;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- Lembrete da semana: a app arranca outra vez, com o relógio das tarefas a dar a primeira volta logo ----------
  // À segunda-feira antes das 9h (hora de Lisboa), o lembrete ainda não sai
  const segundaCedo = new Date(`${diaLisboa(0)}T12:00:00Z`).getUTCDay() === 1 && horaLisboa() < '09:00';
  app = await arrancarApp({ pasta: app.pasta, env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
  try {
    const chegou = await esperarPor(() => push.recebidas('/joana').some((n) => n.titulo === 'Um minuto para o teu site'), 10000);
    const resumo = push.recebidas('/joana').find((n) => n.titulo === 'Um minuto para o teu site');
    if (segundaCedo) {
      verificar('à segunda-feira antes das 9h, o lembrete ainda não sai', !chegou);
    } else {
      verificar('o lembrete da semana chega', chegou);
      verificar('com o lembrete das vagas, sem as visitas nem os contactos', resumo?.texto?.startsWith('As tuas vagas continuam certas?') && !/visita|contacto/.test(resumo.texto), resumo?.texto);
      const base2 = abrirBaseDeDados(app);
      verificar('e só sai uma vez por semana', base2.bd.prepare("SELECT COUNT(*) AS n FROM tarefas WHERE nome LIKE 'resumo-%'").get().n === 1);
      base2.fechar();
    }
  } finally {
    await app.parar();
    await push.fechar();
  }
});
