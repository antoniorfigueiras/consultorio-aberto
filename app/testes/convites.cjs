// Links de convite: cada cliente com o site publicado tem o seu link; quem entra por ele fica ligado a quem convidou,
// e os dois têm um desconto na anuidade seguinte, que o painel já sugere nos pagamentos
const { abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, executar, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const configDaPagina = (html) => JSON.parse(html.match(/const config = (\{.*?\});/)?.[1] ?? 'null');
const valorSugerido = (html) => html.match(/id="pagamento-valor"[^>]*value="([^"]*)"/)?.[1];

executar(async () => {
  const app = await arrancarApp();
  try {
    await fazerPedido({ nome: 'Ana Convida' });
    await fazerPedido({ nome: 'Rita Por Rever' });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Convida');
    const rita = base.cliente('Rita Por Rever');
    const pagar = (cliente, pagamento) => obter(`/api/clientes/${cliente.id}/pagamentos`, { method: 'POST', ...json(pagamento, admin) });
    await publicar(admin, ana.id);
    await pagar(ana, { dia: diaLisboa(-300), tipo: 'entrada', valor: '149' });

    // ---------- O link na app ----------
    const sessao = await entrarComoCliente(admin, ana.id);
    let html = await texto('/meu/', sessao);
    const codigo = html.match(/\/\?convite=([a-z0-9]{8})/)?.[1];
    verificar('a app mostra o link de convite', html.includes('Convida um colega') && Boolean(codigo));
    verificar('o link é sempre o mesmo', (await texto('/meu/', sessao)).includes(`/?convite=${codigo}`));
    verificar('ainda ninguém entrou por ele', html.includes('Ainda nenhum colega entrou pelo teu link.'));
    verificar('com a mensagem pronta para o WhatsApp', html.includes('https://wa.me/?text=') && html.includes(encodeURIComponent(`?convite=${codigo}`)));
    const sessaoRita = await entrarComoCliente(admin, rita.id);
    verificar('quem ainda não tem o site publicado não tem link', !(await texto('/meu/', sessaoRita)).includes('Convida um colega'));

    // ---------- Quem chega pelo link ----------
    html = await texto(`/?convite=${codigo}`);
    verificar('a página principal diz quem convidou e o desconto', html.includes('Ana Convida convidou-te.') && html.includes('20 € de desconto na primeira anuidade'));
    verificar('e passa o convite às ligações para o /comecar', configDaPagina(html)?.convite === codigo && configDaPagina(html)?.de === 'convite');
    verificar('um código que não existe não mostra nada', !(await texto('/?convite=abcdefgh')).includes('convidou-te'));
    base.bd.prepare('INSERT INTO convites (codigo, cliente_id, criado_em) VALUES (?, ?, ?)').run('rrrrrrrr', rita.id, new Date().toISOString());
    verificar('quem não tem o site publicado não convida', !(await texto('/?convite=rrrrrrrr')).includes('convidou-te'));
    verificar('o /comecar também diz quem convidou', (await texto(`/comecar?convite=${codigo}`)).includes('Convite de Ana Convida.'));

    await fazerPedido({ nome: 'Bruno Convidado' }, { campos: { convite: codigo, origem: 'convite' } });
    await fazerPedido({ nome: 'Carlos Falso' }, { campos: { convite: 'rrrrrrrr' } });
    const ligacao = (nome) => base.bd.prepare('SELECT origem, convidado_por FROM clientes WHERE id = ?').get(base.cliente(nome).id);
    verificar('o pedido fica ligado a quem convidou', ligacao('Bruno Convidado').convidado_por === ana.id && ligacao('Bruno Convidado').origem === 'convite');
    verificar('um convite inválido não liga a ninguém', ligacao('Carlos Falso').convidado_por === null && ligacao('Carlos Falso').origem === 'direto');
    const bruno = base.cliente('Bruno Convidado');

    // ---------- O painel ----------
    html = await texto(`/painel/${bruno.id}`, admin);
    verificar('o painel diz de onde veio e quem convidou', html.includes('Convites de clientes') && html.includes(`Veio pelo convite de <a href="/painel/${ana.id}">Ana Convida</a>`));
    html = await texto(`/painel/${ana.id}`, admin);
    verificar('e, em quem convidou, quem entrou pelo link dela', html.includes('Bruno Convidado') && html.includes('Ainda não pagou a entrada'));
    verificar('sem desconto enquanto o colega não pagar a entrada', valorSugerido(html) === '119' && !html.includes('Desconto dos convites'), valorSugerido(html));

    // ---------- O colega paga a entrada ----------
    await pagar(bruno, { dia: diaLisboa(-10), tipo: 'entrada', valor: '149' });
    html = await texto(`/painel/${ana.id}`, admin);
    verificar('quem convidou tem o desconto na próxima anuidade', valorSugerido(html) === '99' && html.includes('Desconto dos convites na próxima anuidade: 20,00'), valorSugerido(html));
    verificar('o colega também, na primeira anuidade dele', valorSugerido(await texto(`/painel/${bruno.id}`, admin)) === '99');
    html = await texto('/meu/', sessao);
    verificar('a app mostra quantos entraram e o desconto', html.includes('Já entrou 1 colega pelo teu link.') && html.includes('Tens 20,00'));

    // ---------- O desconto gasta-se na anuidade seguinte ----------
    await pagar(ana, { dia: diaLisboa(0), tipo: 'anuidade', valor: '99' });
    verificar('depois da anuidade, o desconto está gasto', valorSugerido(await texto(`/painel/${ana.id}`, admin)) === '119');

    // Seis colegas de uma vez (6 × 20 € passa os 119 € da anuidade): o desconto não passa do valor da anuidade, e uma anuidade a 0 € regista-se na mesma
    for (const n of [1, 2, 3, 4, 5, 6]) {
      await fazerPedido({ nome: `Colega ${n}` }, { campos: { convite: codigo } });
      await pagar(base.cliente(`Colega ${n}`), { dia: diaLisboa(0), tipo: 'entrada', valor: '149' });
    }
    html = await texto(`/painel/${ana.id}`, admin);
    verificar('seis convites dão o ano todo, e não mais', valorSugerido(html) === '0' && html.includes('Desconto dos convites na próxima anuidade: 119,00'), valorSugerido(html));
    const r = await pagar(ana, { dia: diaLisboa(0), tipo: 'anuidade', valor: '0', nota: 'Paga com os convites' });
    verificar('a anuidade a 0 € regista-se e conta o ano', r.status === 200 && (await r.json()).pagamentos.some((pagamento) => pagamento.valorCentimos === 0));

    // ---------- Apagar quem convidou ----------
    await obter(`/api/clientes/${ana.id}`, { method: 'DELETE', headers: { cookie: admin } });
    verificar('apagar quem convidou apaga o link e desliga os convidados', !base.bd.prepare('SELECT 1 FROM convites WHERE cliente_id = ?').get(ana.id) && ligacao('Bruno Convidado').convidado_por === null);
    verificar('e o link deixa de mostrar o convite', !(await texto(`/?convite=${codigo}`)).includes('convidou-te'));
    base.fechar();
  } finally {
    await app.parar();
  }
});
