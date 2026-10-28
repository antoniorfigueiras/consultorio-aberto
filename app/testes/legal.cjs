// Os textos legais revistos (termos, acordo de dados, avisos de privacidade e documentos para os pacientes),
// o consentimento no /comecar e a limpeza dos pedidos parados há mais de um ano, que o aviso de privacidade promete
const fs = require('node:fs');
const path = require('node:path');
const {
  BASE, abrirBaseDeDados, arrancarApp, diaLisboa, entrarComoCliente, entrarNoPainel, esperarPor, executar, fazerPedido, fotografia, json, obter, publicar,
  servicoDeNotificacoes, subscreverAdmin, texto, verificar,
} = require('./ajudas.cjs');

// O que ficou entre parênteses retos nos rascunhos, para decidir
const PENDENTES = /\[(Por confirmar|cidade|30\]|nome do fornecedor)/;

executar(async () => {
  const push = await servicoDeNotificacoes();
  let app = await arrancarApp();
  let base;
  try {
    // ---------- Termos e acordo de dados ----------
    let html = await texto('/termos');
    verificar('os termos já não têm decisões por tomar', !PENDENTES.test(html), html.match(PENDENTES)?.[0]);
    verificar('identificam quem presta o serviço (nome, NIF e morada)', html.includes('[O teu nome], com o número de identificação fiscal [O teu NIF] e morada em [A tua morada]'));
    verificar('dizem que o serviço é para profissionais', html.includes('O serviço é para profissionais, para a sua atividade profissional.'));
    verificar('os preços são finais, com o IVA', html.includes('Os preços são finais.') && html.includes('artigo 53.º do Código do IVA'));
    verificar('com as regras dos convites e dos preços combinados', html.includes('tens 20 € de desconto na anuidade seguinte') && html.includes('por exemplo como fundador'));
    verificar('a limitação de responsabilidade respeita a lei', html.includes('Estes limites não se aplicam quando houver dolo ou culpa grave'));
    verificar('e o foro segue a lei geral', html.includes('tribunais portugueses competentes'));
    html = await texto('/acordo-dados');
    verificar('o acordo de dados nomeia o fornecedor do servidor', html.includes('Hetzner Online GmbH (Alemanha)') && !PENDENTES.test(html));
    verificar('e tem o que o artigo 28.º pede', ['dura enquanto durar o serviço', 'avisamos-te', 'avaliação de impacto', 'auditorias e inspeções', 'nunca é gravado em disco'].every((parte) => html.includes(parte)));

    // ---------- Aviso de privacidade do Consultório Aberto ----------
    html = await texto('/privacidade');
    verificar('o aviso diz o que se faz com os pagamentos, as origens e os convites', ['Os pagamentos (datas e valores)', 'De onde veio o teu pedido', 'quem te convidou'].every((parte) => html.includes(parte)));
    verificar('com o fundamento de cada coisa', ['alínea b)', 'alínea c)', 'alínea f)', 'alínea a)'].every((parte) => html.includes(parte)));
    verificar('diz quanto tempo ficam os pedidos que não avançam', html.includes('apagamo-lo ao fim de um ano sem novidades'));
    verificar('com quem são partilhados e as transferências', html.includes('Hetzner Online GmbH (Alemanha)') && html.includes('Quadro de Privacidade de Dados UE-EUA'));
    verificar('e explica o cookie da sessão e as respostas guardadas no browser', html.includes('usam um cookie para manter a sessão iniciada') && html.includes('as respostas ficam guardadas no teu browser'));
    verificar('com todos os direitos', ['a portabilidade', 'opor-te', 'retirá-lo'].every((parte) => html.includes(parte)));

    // ---------- O consentimento no /comecar (a caixa só aparece no último passo, no browser) ----------
    const formulario = new FormData();
    formulario.append('respostas', JSON.stringify({ nome: 'Sem Consentimento' }));
    const r = await obter('/api/pedidos', { method: 'POST', body: formulario });
    verificar('sem a caixa marcada, o pedido não segue', r.status === 400 && (await r.json()).erros.enviar.includes('confirma que leste os termos'));

    // ---------- Os sites dos clientes e os documentos para os pacientes ----------
    await fazerPedido({ nome: 'Joana Legal', onde: 'ambos', morada: 'Rua A, 1, 4700-001 Braga' });
    const admin = await entrarNoPainel();
    base = abrirBaseDeDados(app);
    const joana = base.cliente('Joana Legal');
    await publicar(admin, joana.id);
    html = fs.readFileSync(path.join(app.publicar, joana.slug, 'privacidade.html'), 'utf8');
    verificar(
      'o aviso do site do psicólogo tem os fundamentos e os direitos todos',
      ['artigo 29.º da Lei n.º 58/2019', 'alínea f)', 'portabilidade', 'trata estes dados só por minha conta'].every((parte) => html.includes(parte)),
    );
    const sessao = await entrarComoCliente(admin, joana.id);
    const documento = async (peca) => texto(`/meu/imprimir/${peca}`, sessao);
    verificar('consentimento: os dois pais assinam pelos menores', (await documento('consentimento')).includes('em regra, os dois pais'));
    verificar('consentimento: remete para o aviso de privacidade', (await documento('consentimento')).includes('como explica o aviso de privacidade que lhe entreguei'));
    html = await documento('privacidade-pacientes');
    verificar('aviso aos pacientes: fundamentos, portabilidade e o que é obrigatório', ['artigo 6.º, n.º 1, alínea b)', 'artigo 29.º da Lei n.º 58/2019', 'portabilidade', 'Não tomo decisões automatizadas'].every((parte) => html.includes(parte)));
    html = await documento('registo-tratamentos');
    verificar('registo de tratamentos: com as estatísticas do site e as transferências', html.includes('4. Estatísticas do site') && html.includes('Fora da UE'));
    verificar('contrato: as faltas podem ser cobradas, como no consentimento', (await documento('contrato')).includes('pode ser cobrada'));

    // ---------- Pedidos parados há mais de um ano ----------
    const foto = await fotografia();
    await fazerPedido({ nome: 'Velho Sem Pagar' }, { foto });
    await fazerPedido({ nome: 'Velho Com Pagamento' });
    await fazerPedido({ nome: 'Recente Por Rever' });
    await fazerPedido({ nome: 'Velho Publicado' });
    await publicar(admin, base.cliente('Velho Publicado').id);
    await obter(`/api/clientes/${base.cliente('Velho Com Pagamento').id}/pagamentos`, { method: 'POST', ...json({ dia: diaLisboa(-400), tipo: 'entrada', valor: '149' }, admin) });
    const envelhecer = (nome, dias) =>
      base.bd.prepare('UPDATE clientes SET atualizado_em = ?, criado_em = ? WHERE id = ?').run(`${diaLisboa(-dias)}T10:00:00.000Z`, `${diaLisboa(-dias)}T10:00:00.000Z`, base.cliente(nome).id);
    for (const nome of ['Velho Sem Pagar', 'Velho Com Pagamento', 'Velho Publicado']) envelhecer(nome, 400);
    envelhecer('Recente Por Rever', 100);
    subscreverAdmin(base, push.subscricao('/admin'));
    base.fechar();
    base = null;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // A app arranca outra vez, com as tarefas ligadas: a limpeza corre logo
  app = await arrancarApp({ pasta: app.pasta, env: { URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
  try {
    base = abrirBaseDeDados(app);
    const apagou = await esperarPor(() => !base.cliente('Velho Sem Pagar'), 10000);
    verificar('o pedido parado há mais de um ano, sem pagamentos, é apagado', apagou);
    verificar('com a fotografia', !fs.readdirSync(path.join(app.dados, 'fotografias')).some((nome) => nome.startsWith('velho-sem-pagar')));
    verificar('os que pagaram, os recentes e os publicados ficam', ['Velho Com Pagamento', 'Recente Por Rever', 'Velho Publicado'].every((nome) => base.cliente(nome)));
    verificar(
      'e tu és avisado',
      (await esperarPor(() => push.recebidas('/admin').some((aviso) => aviso.titulo === 'Pedidos antigos apagados'))) &&
        push.recebidas('/admin').find((aviso) => aviso.titulo === 'Pedidos antigos apagados').texto.startsWith('1 pedido sem novidades'),
    );
  } finally {
    base?.fechar();
    await app.parar();
    await push.fechar();
  }
});
