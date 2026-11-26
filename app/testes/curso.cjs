// O guia «Abrir consultório» por email (lib/publico/cursoEmail.js): o formulário no guia, a confirmação por email, o
// primeiro email logo a seguir, o seguinte nas tarefas (um por dia), e sair pela ligação de cada email.
const { BASE, abrirBaseDeDados, arrancarApp, esperarPor, executar, obter, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

const ligacao = (mensagem, caminho) => mensagem?.texto.match(new RegExp(`https?://[^\\s"<]+${caminho}\\?t=[A-Za-z0-9_-]+`))?.[0];
const relativo = (link) => new URL(link).pathname + new URL(link).search;

executar(async () => {
  const correio = await servicoDeEmail();
  const chegaram = (quantos) => esperarPor(() => correio.recebidos.length >= quantos, 8000);
  let app = await arrancarApp({ env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  let base;
  // A app só cria a base de dados quando precisa dela: até lá, ainda não há pedidos
  const inscritos = () => {
    if (!base) {
      try {
        base = abrirBaseDeDados(app);
      } catch {
        return [];
      }
    }
    return base.bd.prepare('SELECT * FROM curso_email ORDER BY id').all();
  };
  try {
    // ---------- O formulário, no guia «Abrir consultório» (e só nesse) ----------
    let html = await texto('/guias/abrir-consultorio-de-psicologia?de=instagram');
    verificar('o guia tem o formulário do guia por email, com a caixa a aceitar', html.includes('action="/api/curso"') && html.includes('name="consentimento"') && html.includes('Recebe esta lista por email'));
    verificar('com a origem da visita', html.includes('name="origem" value="instagram"'));
    verificar('os outros guias não o têm', !(await texto('/guias/google-maps-para-psicologos')).includes('action="/api/curso"'));

    const pedir = (campos, ip) =>
      obter('/api/curso', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-forwarded-for': ip }, body: new URLSearchParams(campos).toString() });
    let r = await pedir({ email: 'bea@exemplo.test', origem: 'instagram' }, '198.51.100.1');
    verificar('sem marcar a caixa, não inscreve', r.status === 303 && r.headers.get('location') === '/curso/obrigado?erro=1' && inscritos().length === 0);
    r = await pedir({ email: 'robo@exemplo.test', consentimento: 'sim', empresa: 'Robôs, Lda.' }, '198.51.100.2');
    verificar('o campo escondido trava os robôs, sem o dizer', r.headers.get('location') === '/curso/obrigado' && inscritos().length === 0);

    // ---------- Pedir, confirmar e o primeiro email ----------
    r = await pedir({ email: 'Bea@Exemplo.test', consentimento: 'sim', origem: 'instagram' }, '198.51.100.3');
    verificar('pedir leva à página de obrigado, que pede para confirmar', r.headers.get('location') === '/curso/obrigado' && (await texto('/curso/obrigado')).includes('Falta só confirmar'));
    verificar('e chega o email de confirmação', (await chegaram(1)) && correio.recebidos[0].para.includes('bea@exemplo.test') && correio.recebidos[0].texto.includes('/curso/confirmar?t='));
    verificar('o pedido fica por confirmar, com a origem', inscritos().length === 1 && inscritos()[0].origem === 'instagram' && !inscritos()[0].confirmado_em && inscritos()[0].enviados === 0);
    verificar('não entra na lista de lançamento', base.bd.prepare('SELECT COUNT(*) AS n FROM lista_lancamento').get().n === 0);

    const confirmar = relativo(ligacao(correio.recebidos[0], '/curso/confirmar'));
    html = await texto(confirmar);
    verificar('o link confirma', html.includes('Confirmado: o primeiro email vai a caminho') && Boolean(inscritos()[0].confirmado_em));
    // O assunto vem codificado nos cabeçalhos (tem acentos): basta o texto
    verificar('e o primeiro email chega logo', (await chegaram(2)) && correio.recebidos[1].texto.includes('1010'));
    verificar(
      'com a ligação para o guia (medida) e para deixar de receber, também no botão do programa de email',
      correio.recebidos[1].texto.includes('de=curso-email') && correio.recebidos[1].texto.includes('/curso/sair?t=') && /List-Unsubscribe:[\s\S]*?\/api\/curso\/sair\?t=/i.test(correio.recebidos[1].cabecalhos),
    );
    await esperarPor(() => inscritos()[0].enviados === 1, 5000);
    verificar('fica contado', inscritos()[0].enviados === 1 && Boolean(inscritos()[0].ultimo_em));
    html = await texto(confirmar);
    verificar('abrir o link outra vez não manda outro', html.includes('Já estavas confirmado') && correio.recebidos.length === 2);
    verificar('um link inventado não confirma nada', (await texto('/curso/confirmar?t=inventado')).includes('Este link já não é válido'));

    // Para o email seguinte (abaixo): o primeiro saiu há 25 horas
    base.bd.prepare('UPDATE curso_email SET ultimo_em = ?').run(new Date(Date.now() - 25 * 3_600_000).toISOString());
    // E outra pessoa, já no último email (o 5.º), para ver que acaba aí
    base.bd
      .prepare("INSERT INTO curso_email (email, origem, token, criado_em, confirmado_em, enviados, ultimo_em) VALUES ('carla@exemplo.test', 'guia', 'token-carla', ?, ?, 4, ?)")
      .run(new Date().toISOString(), new Date().toISOString(), new Date(Date.now() - 25 * 3_600_000).toISOString());
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- As tarefas: o email seguinte, um por dia ----------
  app = await arrancarApp({ pasta: app.pasta, env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'sim', URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
  try {
    base = abrirBaseDeDados(app);
    verificar('as tarefas mandam o segundo email e o último', (await chegaram(4)) && await esperarPor(() => inscritos().every((i) => i.enviados === (i.email === 'carla@exemplo.test' ? 5 : 2)), 8000));
    const segundo = correio.recebidos.find((m) => m.para.includes('bea@exemplo.test') && m.texto.includes('Segurança Social') && m.texto.includes('12 meses'));
    const ultimo = correio.recebidos.find((m) => m.para.includes('carla@exemplo.test'));
    verificar('o segundo é o da Segurança Social', Boolean(segundo));
    verificar('o último fala do site e da lista, e diz que é o último', Boolean(ultimo?.texto.includes('Ver o meu site em segundos') && ultimo.texto.includes('último email do guia')));

    // ---------- Sair ----------
    const sair = relativo(ligacao(segundo, '/curso/sair'));
    verificar('a ligação mostra um botão, sem sair logo', (await texto(sair)).includes('Deixar de receber') && inscritos().some((i) => i.email === 'bea@exemplo.test'));
    const token = new URL(BASE + sair).searchParams.get('t');
    const r = await obter(`/api/curso/sair?t=${token}`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'List-Unsubscribe=One-Click' });
    verificar('o botão «Cancelar subscrição» do programa de email apaga o pedido', r.status === 200 && !inscritos().some((i) => i.email === 'bea@exemplo.test'));
    verificar('o aviso de privacidade fala do guia por email', (await texto('/privacidade')).includes('O guia «Abrir consultório» por email'));

    // ---------- Depois de abrir: o último email aponta para /comecar e não diz «Ainda não abrimos» ----------
    base.bd
      .prepare("INSERT INTO curso_email (email, origem, token, criado_em, confirmado_em, enviados, ultimo_em) VALUES ('diana@exemplo.test', 'guia', 'token-diana', ?, ?, 4, ?)")
      .run(new Date().toISOString(), new Date().toISOString(), new Date(Date.now() - 25 * 3_600_000).toISOString());
  } catch (erro) {
    await correio.fechar?.();
    throw erro;
  } finally {
    base?.fechar();
    base = null;
    await app.parar();
  }

  app = await arrancarApp({ pasta: app.pasta, env: { ...correio.env, CONSULTORIO_PRE_LANCAMENTO: 'nao', URL_PUBLICO: BASE, CONSULTORIO_TAREFAS_INICIO: '1' } });
  try {
    base = abrirBaseDeDados(app);
    verificar('com o serviço aberto, o 5.º email sai sem texto de pré-lançamento', (await chegaram(5)) && await esperarPor(() => inscritos().some((i) => i.email === 'diana@exemplo.test' && i.enviados === 5), 8000));
    const aberto = correio.recebidos.find((m) => m.para.includes('diana@exemplo.test'));
    verificar('leva ao /comecar e não diz «Ainda não abrimos»', Boolean(aberto?.texto.includes('/comecar?de=curso-email') && !aberto.texto.includes('Ainda não abrimos') && !aberto.texto.includes('lista de lançamento')), aberto?.texto);
  } finally {
    base?.fechar();
    await app.parar();
    await correio.fechar?.();
  }
});
