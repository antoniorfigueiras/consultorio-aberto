// Fundadores: o preço combinado no painel e, com autorização, o nome, a fotografia, uma frase e o site na página principal.
// O cliente pode retirar a autorização na app, e sai logo da página.
const {
  abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, esperarPor, executar, fazerPedido, fotografia, json, obter, publicar,
  servicoDeNotificacoes, subscreverAdmin, texto, verificar,
} = require('./ajudas.cjs');

const FRASE = 'Em dois dias tinha o site no ar, e mudo as vagas no telemóvel entre consultas.';

executar(async () => {
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp();
  try {
    const foto = await fotografia();
    await fazerPedido({ nome: 'Carla Fundadora', cidade: 'Coimbra' }, { foto });
    await fazerPedido({ nome: 'Duarte Sem Foto', cidade: 'Faro' });
    await fazerPedido({ nome: 'Eva Por Rever', cidade: 'Évora' }, { foto });
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [carla, duarte, eva] = ['Carla Fundadora', 'Duarte Sem Foto', 'Eva Por Rever'].map((nome) => base.cliente(nome));
    await publicar(admin, carla.id);
    await publicar(admin, duarte.id);
    subscreverAdmin(base, push.subscricao('/admin'));
    const guardar = (id, corpo, cookie = admin) => obter(`/api/clientes/${id}/fundador`, { method: 'PUT', ...json(corpo, cookie) });
    const seccao = (html) => html.match(/<section class="[^"]*" id="fundadores"[\s\S]*?<\/section>/)?.[0] ?? '';

    verificar('sem fundadores autorizados, a página principal não tem a secção', !(await texto('/')).includes('id="fundadores"'));

    // ---------- Guardar no painel ----------
    verificar('guardar sem sessão é recusado', (await guardar(carla.id, { fundador: true }, '')).status === 401);
    verificar('o exemplo não pode ser fundador', (await guardar(base.bd.prepare("SELECT id FROM clientes WHERE estado = 'exemplo'").get().id, { fundador: true })).status === 404);
    let r = await guardar(carla.id, { fundador: true, entrada: 'muito', anuidade: '79' });
    verificar('um preço que não é um valor é recusado', r.status === 400 && Boolean((await r.json()).erros.entrada));
    r = await guardar(carla.id, { fundador: true, autorizado: true, frase: '' });
    verificar('autorizar sem frase é recusado', r.status === 400 && Boolean((await r.json()).erros.frase));
    r = await guardar(carla.id, { fundador: true, frase: 'x'.repeat(241) });
    verificar('uma frase com mais de 240 caracteres é recusada', r.status === 400);

    r = await guardar(carla.id, { fundador: true, entrada: '99', anuidade: '79 €', frase: `  ${FRASE}  `, autorizado: true });
    const guardado = (await r.json()).fundador;
    verificar('guardar o acordo de fundador', r.status === 200 && guardado.anuidade === '79' && guardado.frase === FRASE && Boolean(guardado.autorizadoEm));
    let html = await texto(`/painel/${carla.id}`, admin);
    verificar('o painel mostra que aparece na página principal', html.includes('Aparece na página principal desde'));
    verificar('o novo pagamento já vem com o preço combinado', /id="pagamento-valor"[^>]*value="99"/.test(html));
    html = await texto('/painel/clientes', admin);
    verificar('a lista marca o fundador', /Carla Fundadora<\/span><span class="cartao-cliente__fundador">Fundador<\/span>/.test(html));

    // ---------- Página principal ----------
    html = seccao(await texto('/'));
    verificar('a página principal mostra o fundador, com a frase', html.includes('Quem já abriu o consultório') && html.includes(FRASE) && html.includes('Carla Fundadora'));
    verificar('com a ligação para o site', html.includes(`href="/${carla.slug}/?de=principal"`));
    const daCarla = base.cliente('Carla Fundadora').dados.fotografia;
    const webp = daCarla.replace('.jpg', '-480.webp');
    verificar('e a fotografia leve (WebP)', html.includes(`srcset="/api/fotografias/${webp}"`) && html.includes(`src="/api/fotografias/${daCarla}"`));
    r = await obter(`/api/fotografias/${webp}`);
    verificar('a fotografia WebP abre', r.status === 200 && r.headers.get('content-type') === 'image/webp');

    await guardar(eva.id, { fundador: true, frase: 'Ainda não publicado.', autorizado: true });
    await guardar(duarte.id, { fundador: true, frase: 'Uma frase com <script>alert(1)</script> no meio.', autorizado: true });
    html = seccao(await texto('/'));
    verificar('quem não tem o site publicado não aparece', !html.includes('Eva Por Rever'));
    verificar('sem fotografia, aparecem as iniciais', html.includes('fundador__foto--iniciais" aria-hidden="true">DF<'));
    verificar('a frase é escapada', html.includes('&lt;script&gt;') && !html.includes('<script>alert'));
    verificar('pela ordem em que autorizaram', html.indexOf('Carla Fundadora') < html.indexOf('Duarte Sem Foto'));
    const daEva = base.cliente('Eva Por Rever').dados.fotografia;
    verificar('a fotografia WebP de quem não está publicado não abre', (await obter(`/api/fotografias/${daEva.replace('.jpg', '-480.webp')}`)).status === 404);

    // ---------- Retirar a autorização na app ----------
    const sessao = await entrarComoCliente(admin, carla.id);
    html = await texto('/meu/', sessao);
    verificar('a app mostra ao fundador o que está na página principal', html.includes('Na página principal') && html.includes(FRASE) && html.includes('Deixar de aparecer'));
    verificar('retirar sem sessão é recusado', (await obter('/api/meu/fundador', { method: 'DELETE' })).status === 401);
    r = await obter('/api/meu/fundador', { method: 'DELETE', headers: { cookie: sessao } });
    verificar('o cliente retira a autorização', r.status === 200);
    verificar(
      'e tu és avisado',
      (await esperarPor(() => push.recebidas('/admin').length > 0)) && push.recebidas('/admin')[0].titulo === 'Carla Fundadora saiu da página principal',
    );
    verificar('sai logo da página principal', !seccao(await texto('/')).includes('Carla Fundadora'));
    verificar('e a app deixa de mostrar a secção', !(await texto('/meu/', sessao)).includes('Deixar de aparecer'));
    html = await texto(`/painel/${carla.id}`, admin);
    verificar('o painel diz que retirou a autorização', html.includes('Retirou na app a autorização'));
    verificar('o preço combinado fica', /id="pagamento-valor"[^>]*value="99"/.test(html));

    // ---------- Voltar a autorizar e deixar de ser fundador ----------
    await guardar(carla.id, { fundador: true, entrada: '99', anuidade: '79', frase: FRASE, autorizado: true });
    html = seccao(await texto('/'));
    verificar('com nova autorização, volta à página, depois de quem autorizou antes', html.includes('Carla Fundadora') && html.indexOf('Duarte Sem Foto') < html.indexOf('Carla Fundadora'));
    r = await guardar(carla.id, { fundador: false });
    verificar('deixar de ser fundador', r.status === 200 && (await r.json()).fundador === null);
    html = await texto(`/painel/${carla.id}`, admin);
    verificar('sai da página principal e volta ao preço normal', !seccao(await texto('/')).includes('Carla Fundadora') && /id="pagamento-valor"[^>]*value="199"/.test(html));

    verificar('o aviso de privacidade fala da página principal e do consentimento', (await texto('/privacidade')).includes('Para apareceres na página principal, o teu consentimento'));
    base.fechar();
  } finally {
    await app.parar();
    await push.fechar();
  }
});
