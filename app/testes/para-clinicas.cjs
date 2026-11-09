// A página para clínicas e equipas (/clinicas, src/lib/publico/paginaDasClinicas.js) e a inscrição de clínicas na lista: antes de
// abrir, os botões levam à lista, com "É para uma clínica" já marcado, e o painel conta as clínicas; depois de abrir,
// levam ao pedido da clínica. A página principal liga para ela, e está no sitemap e nos endereços reservados.
const { abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, obter, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

executar(async () => {
  const correio = await servicoDeEmail();
  let app = await arrancarApp({ env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  let base;
  try {
    // ---------- Antes de abrir ----------
    let html = await texto('/clinicas?de=instagram-stories');
    verificar(
      'a página das clínicas: o título, a clínica de exemplo, o preço da clínica e as perguntas',
      html.includes('Um site para a clínica') && html.includes('href="/exemplos/nutricao"') && html.includes('499&nbsp;€') && html.includes('Temos profissionais de várias profissões'),
    );
    verificar('as secções entram no menu do cabeçalho', ['O que muda numa clínica', 'Como funciona', 'Preço', 'Perguntas'].every((seccao) => html.includes(`data-seccao="${seccao}"`)));
    verificar(
      'antes de abrir, os botões levam à lista, com "É para uma clínica" já marcado',
      html.includes('href="#lista"') && html.includes('A profissão principal da clínica') && /name="clinica" value="sim" checked/.test(html) && !html.includes('href="/comecar?para=clinica">Pedir'),
    );
    verificar('a visita conta como da página das clínicas, com a origem', html.includes('"pagina":"clinicas"') && html.includes('instagram-stories'));
    const principal = await texto('/');
    verificar('a página principal liga para ela (no cartão das clínicas e no rodapé), e a caixa da clínica vem desmarcada', (principal.match(/href="\/clinicas"/g) ?? []).length >= 2 && /name="clinica" value="sim">/.test(principal));
    verificar('está no sitemap', (await texto('/sitemap.xml')).includes('/clinicas</loc>'));

    // ---------- Inscrever uma clínica ----------
    const inscrever = (campos) => obter('/api/lancamento', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(campos).toString() });
    await inscrever({ email: 'geral@clinica.test', profissao: 'nutricao', clinica: 'sim', consentimento: 'sim', origem: 'clinicas' });
    await inscrever({ email: 'joana@exemplo.test', profissao: 'psicologia', consentimento: 'sim' });
    base = abrirBaseDeDados(app);
    const linha = (email) => base.bd.prepare('SELECT * FROM lista_lancamento WHERE email = ?').get(email);
    verificar('a inscrição guarda que é para uma clínica (e a outra, que não)', linha('geral@clinica.test')?.clinica === 1 && linha('joana@exemplo.test')?.clinica === 0);
    for (const email of ['geral@clinica.test', 'joana@exemplo.test']) await texto(`/lancamento/confirmar?t=${linha(email).token}`);
    const admin = await entrarNoPainel();
    html = await texto('/painel/lancamento', admin);
    verificar('o painel conta as clínicas confirmadas e lembra o pedido da clínica', html.includes('1 é para uma clínica') && html.includes('/comecar?para=clinica'));
    const csv = await (await obter('/painel/lancamento/lista.csv', { headers: { cookie: admin } })).text();
    verificar('e o CSV tem a coluna', csv.includes('"geral@clinica.test","Nutrição","sim"'));
    base.fechar();
    base = null;
    await app.parar();

    // ---------- Depois de abrir ----------
    app = await arrancarApp({ env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'nao' } });
    html = await texto('/clinicas');
    verificar('depois de abrir, os botões levam ao pedido da clínica, sem a lista', html.includes('href="/comecar?para=clinica"') && html.includes('Pedir o site da clínica') && !html.includes('name="clinica"'));
    verificar('e "clinicas" não pode ser o endereço de um cliente', (await obter('/clinicas')).headers.get('content-type').includes('text/html'));
  } finally {
    base?.fechar();
    await app.parar();
    await correio.fechar();
  }
});
