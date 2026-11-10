// A calculadora "Quanto cobrar por consulta?" (/quanto-cobrar): as contas de lib/publico/calculadora.js com os valores de
// modelos/fiscal.json, comparadas com contas feitas à mão, e a página (as duas perguntas e as ligações partilhadas).
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, arrancarApp, executar, texto, verificar } = require('./ajudas.cjs');

const FISCAL = JSON.parse(fs.readFileSync(path.join(APP, 'modelos/fiscal.json'), 'utf8'));
const CONFIG = JSON.parse(fs.readFileSync(path.join(APP, 'modelos/principal/config.json'), 'utf8'));
const perto = (valor, esperado, margem = 0.01) => Math.abs(valor - esperado) <= margem;
const SEM_SALARIO = { salarioMes: 0, anoAtividade: 3, irsJovemAno: 0 };
const NUMEROS = { consultasSemana: 15, semanasAno: 44, faltas: 0, custosMes: 250 };

executar(async () => {
  const contas = await import(pathToFileURL(path.join(APP, 'src/lib/publico/calculadora.js')).href);
  const { contasDoAno, irsDoAno, liquidoPorPreco, parametrosDaLigacao, precoPorConsulta, salarioEquivalente, segurancaSocialDoAno, valoresDaLigacao } = contas;

  // A Segurança Social: 21,4 % sobre 70 %, o mínimo de 20 € por mês, o teto de 12 IAS e as isenções
  verificar('Segurança Social: 21,4 % sobre 70 % (20 000 € dão 2996 €)', perto(segurancaSocialDoAno(20000, SEM_SALARIO, FISCAL), 2996));
  verificar('com o mínimo de 20 € por mês', perto(segurancaSocialDoAno(1000, SEM_SALARIO, FISCAL), 240));
  verificar('e o teto de 12 IAS por mês', perto(segurancaSocialDoAno(200000, SEM_SALARIO, FISCAL), 12 * 537.13 * 0.214 * 12));
  verificar('nada no 1.º ano', segurancaSocialDoAno(20000, { ...SEM_SALARIO, anoAtividade: 1 }, FISCAL) === 0);
  const comSalario = { ...SEM_SALARIO, salarioMes: 1000 };
  verificar('com salário, nada até 4 IAS de rendimento relevante por mês', segurancaSocialDoAno(36000, comSalario, FISCAL) === 0);
  verificar('e só sobre o que passa', perto(segurancaSocialDoAno(48000, comSalario, FISCAL), (2800 - 4 * 537.13) * 0.214 * 12));
  verificar('um salário abaixo de 1 IAS não isenta', perto(segurancaSocialDoAno(20000, { ...SEM_SALARIO, salarioMes: 500 }, FISCAL), 2996));

  // O IRS
  verificar('IRS de 20 000 € com 3000 € de custos, sem salário: 1706,28 €', perto(contasDoAno(20000, 3000, SEM_SALARIO, FISCAL).irs, 1706.28));
  verificar('12 000 € não pagam IRS (mínimo de existência)', contasDoAno(12000, 0, SEM_SALARIO, FISCAL).irs === 0);
  verificar('nem um salário mínimo (920 € × 14)', perto(irsDoAno({ salarioAno: 920 * 14 }, FISCAL), 0));
  verificar('no 1.º ano conta 37,5 % e no 2.º 56,25 %: menos IRS', (() => {
    const [primeiro, segundo, terceiro] = [1, 2, 3].map((anoAtividade) => contasDoAno(20000, 3000, { ...SEM_SALARIO, anoAtividade }, FISCAL).irs);
    return perto(primeiro, 665) && primeiro < segundo && segundo < terceiro;
  })());
  verificar('o desconto do início não conta para quem tem salário', perto(
    contasDoAno(10000, 0, { ...comSalario, anoAtividade: 1 }, FISCAL).irs,
    contasDoAno(10000, 0, { ...comSalario, anoAtividade: 3 }, FISCAL).irs,
  ));
  verificar('com salário, o IRS das consultas é o que acrescentam', (() => {
    const salarioAno = 1000 * 14;
    const total = irsDoAno({ salarioAno, faturacao: 10000, custos: 1800 }, FISCAL) - irsDoAno({ salarioAno }, FISCAL);
    return perto(contasDoAno(10000, 1800, comSalario, FISCAL).irs, total) && total > 1000;
  })());
  verificar('a regra dos 15 %: sem despesas, mais IRS', irsDoAno({ faturacao: 60000, anoAtividade: 1 }, FISCAL) > irsDoAno({ faturacao: 60000, custos: 9000, anoAtividade: 1 }, FISCAL));
  verificar('IRS Jovem no 1.º ano: 20 000 € isentos', contasDoAno(20000, 3000, { ...SEM_SALARIO, irsJovemAno: 1 }, FISCAL).irs === 0);
  verificar('mas só até 55 IAS', contasDoAno(40000, 3000, { ...SEM_SALARIO, irsJovemAno: 1 }, FISCAL).irs > 0);
  verificar('e menos isento nos anos seguintes', [1, 2, 5, 8, 0].map((irsJovemAno) => contasDoAno(30000, 3000, { ...SEM_SALARIO, irsJovemAno }, FISCAL).irs).every((irs, i, todos) => !i || irs > todos[i - 1]));

  // O que fica cresce sempre com a faturação: é o que deixa procurar o preço por divisões sucessivas
  const situacoes = [SEM_SALARIO, { ...SEM_SALARIO, anoAtividade: 1 }, comSalario, { ...SEM_SALARIO, salarioMes: 2500 }, { ...SEM_SALARIO, irsJovemAno: 1 }, { ...comSalario, irsJovemAno: 2, anoAtividade: 1 }];
  const crescente = situacoes.every((situacao) => {
    let antes = -Infinity;
    for (let faturacao = 25; faturacao <= 150000; faturacao += 25) {
      const { liquido } = contasDoAno(faturacao, 3000, situacao, FISCAL);
      if (liquido < antes) return false;
      antes = liquido;
    }
    return true;
  });
  verificar('o que fica cresce sempre com a faturação, em todas as situações', crescente);

  // As duas perguntas
  const preco = precoPorConsulta({ ...NUMEROS, liquidoMes: 1200, ...SEM_SALARIO }, FISCAL);
  verificar('1200 € por mês, 15 consultas por semana, 44 semanas e 250 € de custos: 35 € (o exemplo do guia)', Math.ceil(preco.preco) === 35 && perto(preco.liquido, 14400));
  const fica = liquidoPorPreco({ ...NUMEROS, preco: preco.preco, ...SEM_SALARIO }, FISCAL);
  verificar('e a esse preço ficam 1200 € por mês', perto(fica.liquidoMes, 1200));
  verificar('as faltas sobem o preço', precoPorConsulta({ ...NUMEROS, faltas: 0.1, liquidoMes: 1200, ...SEM_SALARIO }, FISCAL).preco > preco.preco);
  verificar('um número em falta não dá contas', precoPorConsulta({ ...NUMEROS, consultasSemana: NaN, liquidoMes: 1200, ...SEM_SALARIO }, FISCAL) === null && liquidoPorPreco({ ...NUMEROS, preco: -1, ...SEM_SALARIO }, FISCAL) === null);

  // A comparação com um emprego: 1281,94 € brutos (× 14 = 17 947,16 €) deixam 14 400 €, depois de 1974,19 € de
  // Segurança Social (11 %) e 1572,99 € de IRS (sobre 17 947,16 € − 4587,09 €, menos os 250 € das despesas gerais)
  verificar('1200 € por mês a recibos verdes são 1282 € brutos num emprego', perto(salarioEquivalente(14400, SEM_SALARIO, FISCAL), 1281.94));
  verificar('e o salário mínimo dá o salário mínimo', perto(salarioEquivalente(920 * 14 * 0.89, SEM_SALARIO, FISCAL), 920));
  verificar('com IRS Jovem, o mesmo dinheiro pede menos salário', salarioEquivalente(14400, { irsJovemAno: 2 }, FISCAL) < salarioEquivalente(14400, SEM_SALARIO, FISCAL));

  // As ligações partilhadas
  const valores = { modo: 'fica', liquidoMes: '1200', preco: '50', consultasSemana: '15', semanasAno: '44', faltas: '10', custosMes: '250,5', salario: 'sim', salarioMes: '1 000', inicio: '2', jovem: 'sim', anoJovem: '3' };
  const ligacao = parametrosDaLigacao(valores);
  verificar('a ligação leva os números', ligacao === 'modo=fica&preco=50&consultas=15&semanas=44&faltas=10&custos=250.5&salario=1000&inicio=2&jovem=3', ligacao);
  const lidos = valoresDaLigacao(Object.fromEntries(new URLSearchParams(ligacao)));
  verificar('e volta a dar os mesmos', lidos.preco === '50' && lidos.custosMes === '250,5' && lidos.salario === 'sim' && lidos.anoJovem === '3' && lidos.inicio === '2' && !lidos.liquidoMes);
  verificar('o que não é um número fica de fora', Object.keys(valoresDaLigacao({ preco: '<b>1</b>', modo: 'outro', inicio: '9', jovem: '12' })).length === 0);
  // A profissão: a psicologia é a predefinida e não vai na ligação; uma que não existe fica de fora
  verificar(
    'a ligação leva a profissão, se não for psicologia',
    parametrosDaLigacao({ ...valores, profissao: 'fisioterapia' }).includes('profissao=fisioterapia') && !parametrosDaLigacao({ ...valores, profissao: 'psicologia' }).includes('profissao'),
  );
  verificar('e lê-a de volta, só se existir', valoresDaLigacao({ profissao: 'nutricao' }).profissao === 'nutricao' && !('profissao' in valoresDaLigacao({ profissao: 'astrologia' })));

  // Antes de abrir: a inscrição na lista fica no fim da calculadora
  let app = await arrancarApp({ env: { CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  try {
    let html = await texto('/quanto-cobrar?de=grupo-psicologos');
    verificar('a página abre na pergunta do preço, já com as contas', html.includes('Cobra pelo menos') && html.includes('Para onde vai cada consulta') && html.includes('Quanto me fica?'));
    verificar('com o endereço canónico e a pré-visualização para as redes', /rel="canonical" href="[^"?]+\/quanto-cobrar"/.test(html) && html.includes('<meta property="og:title"'));
    verificar('e as regras do ano, com as fontes', html.includes(`Regras de ${FISCAL.ano}, verificadas a`) && html.includes('Lei n.º 73-A/2025'));
    verificar('compara com um salário', html.includes('É como ganhar') && html.includes('brutos por mês'));
    verificar('e leva o preço ao consentimento grátis', /href="\/consentimento-informado\?preco=\d+"/.test(html));
    verificar(
      'o cabeçalho (escuro, como a abertura verde) fica no topo, com o menu da página principal (a calculadora marcada e o regresso ao início), e as secções estão marcadas',
      html.includes('<header class="topo topo--escuro">') &&
        html.includes('class="abertura-pinho abertura-pinho--pousada"') &&
        html.includes('class="topo__menu"') &&
        html.includes('href="/quanto-cobrar" aria-current="page"') &&
        html.includes('Voltar ao início') &&
        ['numeros', 'situacao', 'resultado', 'reparticao', 'avisa-me', 'contas', 'como-fazemos'].every((id) => html.includes(`id="${id}" data-seccao="`)),
    );
    verificar(
      'e inscreve na lista ali mesmo, com a origem e a profissão (antes de abrir, só psicólogos: a psicologia, escondida, e sem a escolha da profissão)',
      html.includes('action="/api/lancamento"') &&
        html.includes('<input type="hidden" name="profissao" value="psicologia"/>') &&
        !html.includes('Terapia da fala') &&
        !html.includes('nutricionistas') &&
        !html.includes('A tua profissão') &&
        html.includes('name="origem" value="grupo-psicologos"') &&
        !html.includes('href="/comecar"'),
    );
    verificar('logo a seguir ao resultado, antes das contas', html.indexOf('action="/api/lancamento"') < html.indexOf('id="t-contas"'));
    verificar('com o preço de lançamento de quem está na lista', html.includes(`${CONFIG.precoLancamento} € em vez de ${CONFIG.preco} €`) && html.includes(`nos ${CONFIG.diasPrecoLancamento} dias a seguir à abertura`));
    verificar('o resultado vê-se sem dar o email', html.indexOf('Cobra pelo menos') < html.indexOf('action="/api/lancamento"'));
    verificar('e o cartão do resultado aponta para a inscrição', html.includes('com preço de lançamento para quem está na lista') && html.includes('href="#avisa-me"'));
    html = await texto('/quanto-cobrar?modo=fica&preco=50&consultas=15&semanas=44&faltas=10&custos=250&inicio=3&de=calculadora-partilha');
    verificar('uma ligação partilhada abre com os números dela', html.includes('Ficas com') && html.includes('1588 €') && html.includes('value="50"'));
    verificar('quem passa recibos há anos não vê os próximos anos (nada muda)', !html.includes('E nos próximos anos?'));
    html = await texto('/quanto-cobrar?profissao=fisioterapia');
    verificar(
      'antes de abrir, uma ligação com outra profissão abre na psicologia (só para psicólogos)',
      !html.includes('Sessões por semana') && !html.includes('144 € por ano') && html.includes('<input type="hidden" name="profissao" value="psicologia"/>'),
    );
    html = await texto('/quanto-cobrar?modo=fica&preco=5');
    verificar('um preço que não paga as contas diz quanto falta', html.includes('não sobra nada') && html.includes('Ver o preço mínimo'));
    html = await texto('/quanto-cobrar?inicio=1');
    verificar('no 1.º ano, mostra o preço nos próximos anos e porquê', html.includes('E nos próximos anos?') && html.includes(`${FISCAL.ano + 2}`) && html.includes('Começas a pagar Segurança Social'));
    html = await texto('/quanto-cobrar?salario=1000');
    verificar('com salário, não compara com um emprego', !html.includes('É como ganhar'));
  } finally {
    await app.parar();
  }

  // Depois de abrir: leva ao /comecar
  app = await arrancarApp({ pasta: app.pasta, env: { CONSULTORIO_PRE_LANCAMENTO: 'nao' } });
  try {
    const html = await texto('/quanto-cobrar');
    verificar('depois de abrir, o fim leva ao /comecar', html.includes('href="/comecar"') && !html.includes('action="/api/lancamento"'));
    verificar('e o cartão do resultado já não fala do lançamento', !html.includes('preço de lançamento'));
    verificar('e volta a escolha da profissão, com as quatro', html.includes('A tua profissão') && html.includes('Terapia da fala'));
    const daFisioterapia = await texto('/quanto-cobrar?profissao=fisioterapia');
    verificar(
      'uma ligação com a profissão abre com ela: sessões e a quota da Ordem dela',
      /name="profissao" checked="" value="fisioterapia"/.test(daFisioterapia) && daFisioterapia.includes('Sessões por semana') && daFisioterapia.includes('a quota da Ordem (144 € por ano)'),
    );
    verificar('na terapia da fala, sem quota de Ordem', (await texto('/quanto-cobrar?profissao=terapia-da-fala')).includes('Não há quota de Ordem.'));
  } finally {
    await app.parar();
  }
});
