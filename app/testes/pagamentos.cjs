// Pagamentos e renovações: até quando está pago, avisos no painel e no telemóvel, e o lembrete por WhatsApp
const {
  BASE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarNoPainel, esperarPor, executar, fazerPedido, horaLisboa, json, obter, publicar,
  servicoDeNotificacoes, subscreverAdmin, texto, verificar,
} = require('./ajudas.cjs');

// A data por extenso, como a app a escreve ("28 de outubro de 2027")
const porExtenso = (dia) => new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${dia}T12:00:00Z`));
const umAnoDepois = (dia) => `${Number(dia.slice(0, 4)) + 1}${dia.slice(4)}`;

executar(async () => {
  const push = await servicoDeNotificacoes();
  // As tarefas periódicas (os avisos de renovação) ficam paradas: testam-se no fim, ao arrancar outra vez
  let app = await arrancarApp({ env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '3600' } });
  const pessoas = ['Ana Paga', 'Bruno Renova', 'Carla Atrasada', 'Eva Bissexta', 'Dina Rever'];
  let base;
  try {
    for (const nome of pessoas) await fazerPedido({ nome });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const [ana, bruno, carla, eva, dina] = pessoas.map((nome) => base.cliente(nome));
    for (const cliente of [ana, bruno, carla, eva]) await publicar(admin, cliente.id);

    const pagar = async (cliente, pagamento, cookie = admin) => {
      const resposta = await obter(`/api/clientes/${cliente.id}/pagamentos`, { method: 'POST', ...json(pagamento, cookie) });
      return { status: resposta.status, corpo: await resposta.json() };
    };

    // ---------- Registar e validar ----------
    verificar('registar sem sessão é recusado', (await obter(`/api/clientes/${ana.id}/pagamentos`, { method: 'POST', ...json({}) })).status === 401);
    let p = await pagar(ana, { dia: diaLisboa(0), tipo: 'entrada', valor: '149', nota: 'MB Way, FT 2026/1' });
    const anaAte = umAnoDepois(diaLisboa(0));
    verificar('a entrada inclui o primeiro ano', p.status === 200 && p.corpo.estado.estado === 'pago' && p.corpo.estado.ate === anaAte, JSON.stringify(p.corpo.estado));
    verificar('o pagamento fica com o valor em cêntimos e a nota', p.corpo.pagamentos[0].valorCentimos === 14900 && p.corpo.pagamentos[0].nota === 'MB Way, FT 2026/1');
    p = await pagar(ana, { dia: diaLisboa(0), tipo: 'anuidade', valor: 'abc' });
    verificar('valor inválido é recusado', p.status === 400 && Boolean(p.corpo.erros?.valor));
    p = await pagar(ana, { dia: diaLisboa(5), tipo: 'anuidade', valor: '99' });
    verificar('pagamento no futuro é recusado', p.status === 400 && Boolean(p.corpo.erros?.dia));
    p = await pagar(ana, { dia: '2026-02-30', tipo: 'anuidade', valor: '99' });
    verificar('dia que não existe é recusado', p.status === 400 && Boolean(p.corpo.erros?.dia));
    p = await pagar(ana, { dia: diaLisboa(0), tipo: 'oferta', valor: '99' });
    verificar('tipo desconhecido é recusado', p.status === 400 && Boolean(p.corpo.erros?.tipo));
    p = await pagar(ana, { dia: diaLisboa(0), tipo: 'anuidade', valor: '99', nota: 'x'.repeat(201) });
    verificar('nota com mais de 200 caracteres é recusada', p.status === 400 && Boolean(p.corpo.erros?.nota));

    // ---------- Renovar, atraso e os anos bissextos ----------
    p = await pagar(bruno, { dia: diaLisboa(-360), tipo: 'entrada', valor: '149' });
    verificar('a 5 dias do fim do ano: renova', p.corpo.estado.estado === 'renova' && [5, 6].includes(p.corpo.estado.dias), JSON.stringify(p.corpo.estado));
    p = await pagar(carla, { dia: diaLisboa(-400), tipo: 'entrada', valor: '149,00' });
    verificar('passado o ano: em atraso', p.corpo.estado.estado === 'atraso' && p.corpo.estado.texto.startsWith('Em atraso desde'), JSON.stringify(p.corpo.estado));
    p = await pagar(eva, { dia: '2024-02-29', tipo: 'entrada', valor: '1.234,50' });
    verificar('29 de fevereiro mais um ano é 1 de março', p.corpo.estado.ate === '2025-03-01' && p.corpo.pagamentos[0].valorCentimos === 123450, JSON.stringify(p.corpo.estado));
    p = await pagar(eva, { dia: '2025-03-10', tipo: 'anuidade', valor: '99' });
    verificar('pagar depois do fim: o ano conta do dia do pagamento', p.corpo.estado.ate === '2026-03-10');
    p = await pagar(eva, { dia: '2026-01-10', tipo: 'anuidade', valor: '99' });
    verificar('pagar antes do fim: o ano conta do fim do anterior', p.corpo.estado.ate === '2027-03-10' && p.corpo.estado.estado === 'pago');
    const ultimo = p.corpo.pagamentos.at(-1);
    let r = await obter(`/api/clientes/${eva.id}/pagamentos/${ultimo.id}`, { method: 'DELETE', headers: { cookie: admin } });
    let corpo = await r.json();
    verificar('apagar um pagamento volta atrás', r.status === 200 && corpo.estado.ate === '2026-03-10' && corpo.pagamentos.length === 2);
    verificar('apagar um pagamento de outro cliente não dá', (await obter(`/api/clientes/${ana.id}/pagamentos/${ultimo.id}`, { method: 'DELETE', headers: { cookie: admin } })).status === 404);
    await pagar(eva, { dia: diaLisboa(0), tipo: 'anuidade', valor: '99' });

    // ---------- O painel ----------
    let pagina = await texto('/painel/clientes', admin);
    verificar('o painel resume as renovações e os atrasos', pagina.includes('1 renovação nos próximos 30 dias e 1 pagamento em atraso.'));
    verificar('cada cliente publicado mostra o pagamento', pagina.includes('Pago até') && pagina.includes('Renova a') && pagina.includes('Em atraso desde'));
    pagina = await texto(`/painel/${ana.id}`, admin);
    verificar('na página do cliente: até quando está pago e os pagamentos', pagina.includes(`Pago até ${porExtenso(anaAte)}`) && pagina.includes('MB Way, FT 2026/1') && pagina.includes('149,00'));
    verificar('sem lembrete para quem tem tudo pago', !pagina.includes('Lembrar por WhatsApp'));
    pagina = await texto(`/painel/${carla.id}`, admin);
    verificar('para quem está em atraso, um lembrete pronto para o WhatsApp', pagina.includes('Lembrar por WhatsApp') && pagina.includes('https://wa.me/351912345678?text=') && pagina.includes('dados%20para%20o%20pagamento'));
    pagina = await texto(`/painel/${dina.id}`, admin);
    verificar('quem está por rever ainda não paga', pagina.includes('O site ainda não está publicado'));

    // ---------- O preço de lançamento: a entrada e as duas primeiras renovações; a partir da terceira, o normal (10/11/2026) ----------
    // A anuidade que a página do cliente sugere para o próximo pagamento (nos dados do componente dos pagamentos)
    const anuidadeSugerida = async (cliente) => (await texto(`/painel/${cliente.id}`, admin)).match(/anuidade\\?"\s*:\s*\\?"(\d+)/)?.[1];
    await fazerPedido({ nome: 'Lia Lancamento' });
    const lia = base.cliente('Lia Lancamento');
    await publicar(admin, lia.id);
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.precoLancamento', 'sim') WHERE id = ?").run(lia.id);
    await pagar(lia, { dia: '2025-01-10', tipo: 'entrada', valor: '149' });
    verificar('com o preço de lançamento, a primeira renovação é a 99 €', (await anuidadeSugerida(lia)) === '99', await anuidadeSugerida(lia));
    await pagar(lia, { dia: '2026-01-10', tipo: 'anuidade', valor: '99' });
    verificar('e a segunda também', (await anuidadeSugerida(lia)) === '99', await anuidadeSugerida(lia));
    await pagar(lia, { dia: diaLisboa(0), tipo: 'anuidade', valor: '99' });
    verificar('a terceira já é a anuidade normal (119 €)', (await anuidadeSugerida(lia)) === '119', await anuidadeSugerida(lia));

    subscreverAdmin(base, push.subscricao('/admin'));
    base.fechar();
    base = null;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- Avisos no telemóvel: a app arranca outra vez, e as tarefas correm logo ----------
  // Antes das 9h (hora de Lisboa), os avisos esperam
  const cedo = horaLisboa() < '09:00';
  for (const volta of [1, 2]) {
    app = await arrancarApp({ pasta: app.pasta, env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
    try {
      if (volta === 1) {
        const chegaram = await esperarPor(() => push.recebidas('/admin').length >= 2, 10000);
        const avisos = push.recebidas('/admin');
        if (cedo) {
          verificar('antes das 9h, os avisos de renovação esperam', !chegaram);
        } else {
          verificar('aviso da renovação a chegar', avisos.some((aviso) => aviso.titulo === 'Renovação a chegar' && aviso.texto.startsWith('Bruno Renova: Renova a')), JSON.stringify(avisos));
          verificar('aviso do pagamento em atraso', avisos.some((aviso) => aviso.titulo === 'Pagamento em atraso' && aviso.texto.startsWith('Carla Atrasada: Em atraso desde')));
          verificar('só para esses dois', avisos.length === 2);
        }
      } else {
        await new Promise((resolver) => setTimeout(resolver, 4000));
        if (!cedo) verificar('ao arrancar outra vez, os avisos não se repetem', push.recebidas('/admin').length === 2);
      }
    } finally {
      await app.parar();
    }
  }
  await push.fechar();
});
