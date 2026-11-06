// Nunca dois sites iguais na mesma cidade (src/lib/sites/identidade/unicidade.js): as contas, 300 sites na mesma cidade
// sem nenhum igual, o pedido que se desvia, a rota que o /comecar consulta (sem nomes) e o aviso no painel e na app.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, abrirBaseDeDados, guardarNoPainel, obter, texto, verificar } = require('./ajudas.cjs');

const modulo = (nome) => import(pathToFileURL(path.join(APP, 'src', 'lib', 'sites', 'identidade', `${nome}.js`)).href);

executar(async () => {
  const { conflitos, desviar, distanciaDeTom, propostasLivres, TOM_NA_CIDADE } = await modulo('unicidade');
  const { propostasPara, SENTIR, CORES_DO_GOSTO } = await modulo('propostas');
  const { gerador } = await modulo('aleatorio');

  // ---------- As contas ----------
  const base = { familia: 'atelier', semente: 'teste', matiz: 30, croma: 0.1, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio: 'retrato' } };
  const em = (identidade, cidade) => ({ identidade, cidade });
  verificar('a roda das cores dá a volta (350° e 10° estão a 20°)', distanciaDeTom(350, 10) === 20);
  verificar('na mesma cidade, o mesmo desenho com um tom a 10° confunde-se', conflitos(base, 'Braga', [em({ ...base, matiz: 40 }, 'braga ')]).length === 1);
  verificar('a 30°, não', conflitos(base, 'Braga', [em({ ...base, matiz: 60 }, 'Braga')]).length === 0);
  verificar('noutra família, noutra abertura, noutra intensidade ou noutra estratégia, não', [{ familia: 'mosaico' }, { variantes: { inicio: 'sala' } }, { intensidade: 'viva' }, { estrategia: 'neutra' }].every((muda) => !conflitos(base, 'Braga', [em({ ...base, ...muda }, 'Braga')]).length));
  verificar('noutra cidade, só o tom quase igual conta', conflitos(base, 'Braga', [em({ ...base, matiz: 40 }, 'Faro')]).length === 0 && conflitos(base, 'Braga', [em({ ...base, matiz: 32 }, 'Faro')]).length === 1);
  verificar('livre, fica a mesma', desviar(base, 'Braga', [em({ ...base, familia: 'mosaico' }, 'Braga')]) === base);
  const desviada = desviar(base, 'Braga', [em(base, 'Braga')]);
  verificar(
    'em conflito, o tom desvia-se o mínimo, e a família, a abertura e a semente ficam',
    distanciaDeTom(desviada.matiz, base.matiz) === TOM_NA_CIDADE && desviada.familia === base.familia && desviada.variantes.inicio === 'retrato' && desviada.semente === base.semente,
    JSON.stringify(desviada),
  );
  verificar('a mesma entrada dá sempre a mesma saída', JSON.stringify(desviar(base, 'Braga', [em(base, 'Braga')])) === JSON.stringify(desviada));

  // ---------- 300 sites na mesma cidade: cada um escolhe uma das três propostas, com aberturas variadas ----------
  const ocupadas = [];
  const desvios = [];
  for (let i = 0; i < 300; i++) {
    const acaso = gerador(`gosto-${i}`);
    const gosto = { sentir: SENTIR[Math.floor(acaso() * 3)].valor, cores: CORES_DO_GOSTO[Math.floor(acaso() * 5)].valor, intensidade: acaso() < 0.5 ? 'suave' : 'viva' };
    const inicio = ['retrato', 'sala', 'tipografico'][Math.floor(acaso() * 3)];
    const brutas = propostasPara({ semente: `c${i}`, gosto, inicio });
    const escolhida = propostasLivres(brutas, 'Lisboa', ocupadas)[i % 3];
    const bruta = brutas[i % 3];
    if (escolhida.estrategia === bruta.estrategia && escolhida.intensidade === bruta.intensidade) desvios.push(distanciaDeTom(escolhida.matiz, bruta.matiz));
    ocupadas.push(em(escolhida, 'Lisboa'));
  }
  const repetidos = ocupadas.filter((ocupada, i) => conflitos(ocupada.identidade, 'Lisboa', ocupadas.filter((_, j) => j !== i)).length);
  verificar('300 sites na mesma cidade: nenhum se confunde com outro', repetidos.length === 0, `${repetidos.length} repetidos`);
  desvios.sort((a, b) => a - b);
  verificar('e o tom quase sempre fica perto do escolhido (a mediana dos que se desviaram, no máximo 24°)', (desvios.filter((d) => d > 0)[Math.floor(desvios.filter((d) => d > 0).length / 2)] ?? 0) <= 24);
  verificar(
    'todas continuam válidas (o tom na roda, a estratégia e a intensidade das que existem)',
    ocupadas.every(({ identidade }) => identidade.matiz >= 0 && identidade.matiz < 360 && ['analoga', 'complementar', 'neutra'].includes(identidade.estrategia) && ['suave', 'viva'].includes(identidade.intensidade)),
  );

  // ---------- Na app: o pedido, a rota do /comecar e o aviso no painel e na app ----------
  const app = await arrancarApp();
  try {
    const igual = { ...base, semente: 'igual', matiz: 210 };
    await fazerPedido({ nome: 'Ana Primeira Braga', onde: 'ambos', cidade: 'Braga', identidade: igual });
    let r = await fazerPedido({ nome: 'Bia Segunda Braga', onde: 'ambos', cidade: 'Braga', identidade: igual });
    const banco = abrirBaseDeDados(app);
    const ana = banco.cliente('Ana Primeira Braga');
    const bia = banco.cliente('Bia Segunda Braga');
    verificar(
      'o segundo pedido da mesma cidade com o mesmo aspeto fica com o tom desviado',
      r.status === 200 && ana.dados.identidade.matiz === 210 && distanciaDeTom(bia.dados.identidade.matiz, 210) >= TOM_NA_CIDADE,
      `${ana.dados.identidade.matiz} e ${bia.dados.identidade.matiz}`,
    );
    r = await fazerPedido({ nome: 'Carla Faro', onde: 'ambos', cidade: 'Faro', identidade: igual });
    const carla = banco.cliente('Carla Faro');
    const deCarla = distanciaDeTom(carla.dados.identidade.matiz, 210);
    verificar('noutra cidade, o mesmo aspeto exato também se desvia, mas pouco', deCarla >= 4 && deCarla <= 8, String(deCarla));

    const lista = await (await obter('/api/identidades-ocupadas?cidade=Braga')).json();
    verificar(
      'a rota do /comecar dá só o aspeto: sem nomes, e a cidade só quando é a pedida',
      lista.length === 3 && lista.filter((ocupada) => ocupada.cidade === 'Braga').length === 2 && lista.some((ocupada) => ocupada.cidade === '') && lista.every((ocupada) => !('nome' in ocupada) && ocupada.identidade.familia),
      JSON.stringify(lista),
    );

    // A Bia volta ao aspeto da Ana: o painel avisa com o nome; a app, sem ele
    const admin = await entrarNoPainel();
    r = await guardarNoPainel(admin, banco, 'Bia Segunda Braga', { identidade: igual });
    let html = await texto(`/painel/${bia.id}`, admin);
    verificar('o painel avisa que o aspeto é parecido com o de outro site da cidade, com o nome', r.status === 200 && html.includes('Parecido com Ana Primeira Braga, em Braga') && html.includes('Variar a cor'));
    const sessao = await entrarComoCliente(admin, bia.id);
    html = await texto('/meu/site/aspeto', sessao);
    verificar('a app também, sem o nome do outro', html.includes('Outro site em Braga já tem o desenho Atelier com uma cor muito parecida') && !html.includes('Ana Primeira Braga'));
    html = await texto(`/painel/${carla.id}`, admin);
    verificar('quem não se confunde com ninguém não vê o aviso', !html.includes('Parecido com'));
    banco.fechar();
  } finally {
    await app.parar();
  }
});
