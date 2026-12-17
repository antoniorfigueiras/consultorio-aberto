// A biblioteca de textos (modelos/textos/) e o verificador das palavras que os códigos das profissões não deixam usar
// (src/lib/textos/verificador.js): todas as áreas têm texto nos 3 tons, nenhum bloco falha o verificador, e o verificador
// apanha o que deve sem apanhar palavras parecidas. Não precisa da app a correr.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, executar, verificar } = require('./ajudas.cjs');

const modulo = (nome) => import(pathToFileURL(path.join(APP, 'src', 'lib', `${nome}.js`)).href);
const lerJson = (...partes) => JSON.parse(fs.readFileSync(path.join(APP, 'modelos', ...partes), 'utf8'));

executar(async () => {
  const { verificarTexto } = await modulo('textos/verificador');
  const { TONS, aberturas, textoDaArea, escolherVersao, ondeDaFrase } = await modulo('textos/biblioteca');
  const { PROFISSOES } = await modulo('pedido/profissao');

  // ---------- O verificador: o que bloqueia, o que avisa e o que deixa passar ----------
  const bloqueia = (texto, opcoes) => verificarTexto(texto, opcoes).bloqueios.length > 0;
  const avisa = (texto, opcoes) => verificarTexto(texto, opcoes).avisos.length > 0;
  const proibidas = [
    'Garantimos resultados desde a primeira consulta.',
    'Resultados garantidos.',
    'A cura para a ansiedade.',
    'Um tratamento eficaz.',
    'Somos a melhor clínica do Porto.',
    'O único fisioterapeuta da cidade com este método.',
    'Uma abordagem inovadora.',
    'Pioneiros em Portugal.',
    'Sem efeitos secundários.',
    '100% natural.',
    'Uma dieta milagrosa.',
    'Especialista em ansiedade.',
  ];
  const falharam = proibidas.filter((texto) => !bloqueia(texto));
  verificar(`bloqueia as ${proibidas.length} frases proibidas`, falharam.length === 0, falharam.join(' | '));
  verificar('com maiúsculas e sem acentos também', bloqueia('A ÚNICA CLÍNICA') && bloqueia('a unica clinica') && bloqueia('EFICÁCIA comprovada'));
  verificar('perder 10 kg bloqueia na nutrição', bloqueia('Ajudamos a perder 10 kg.', { profissao: 'nutricao' }) && bloqueia('Emagrecer até 5 quilos', { profissao: 'nutricao' }));
  verificar(
    'as palavras das dietas avisam, e a gestão do peso passa',
    ['Ajudo a perder peso.', 'Um plano para emagrecer.', 'Programa detox.', 'Os superalimentos da época.'].every((texto) => avisa(texto, { profissao: 'nutricao' }) && !bloqueia(texto, { profissao: 'nutricao' })) &&
      !avisa('Gestão do peso e alimentação saudável.', { profissao: 'nutricao' }),
  );
  verificar('a psicoterapia bloqueia na psicologia, sem o título', bloqueia('Consultas de psicoterapia.') && !bloqueia('Consultas de psicoterapia.', { especialidade: true }));
  verificar('"especialista" passa com o título declarado', !bloqueia('Especialista em Nutrição Clínica.', { profissao: 'nutricao', especialidade: true }));

  const permitidas = [
    'Procura ajuda? Escreva-me.',
    'Um espaço seguro e sem julgamentos.',
    'Fiz um curso de terapia manual.',
    'Garantimos a confidencialidade de tudo o que diz.',
    'Uma única consulta pode chegar para tirar dúvidas.',
    'Para melhorar a postura no trabalho.',
    'Os valores de referência das análises.',
    'O ovo é uma excelente fonte de proteína.',
    'A fisioterapia ajuda a recuperar o movimento.',
  ];
  const apanhadas = permitidas.filter((texto) => bloqueia(texto, { profissao: 'fisioterapia' }) || avisa(texto, { profissao: 'fisioterapia' }));
  verificar('deixa passar as palavras parecidas (procura, segura, curso, confidencialidade, única consulta…)', apanhadas.length === 0, apanhadas.join(' | '));
  verificar('avisa com "grátis", "desconto" e "promoção"', avisa('Primeira consulta grátis.') && avisa('10% de desconto') && avisa('Promoção de setembro'));
  verificar('avisa com testemunhos e elogios à competência', avisa('Leia os testemunhos dos nossos pacientes.') && avisa('Uma equipa de excelência.'));
  verificar('na fisioterapia, avisa com "fisio" abreviado', avisa('Marque a sua fisio.', { profissao: 'fisioterapia' }) && !avisa('Marque a sua fisio.', { profissao: 'nutricao' }));
  const resultado = verificarTexto('É a MELHOR opção.');
  verificar('devolve o trecho tal como está escrito, com o motivo', resultado.bloqueios[0]?.trecho === 'a MELHOR' && resultado.bloqueios[0]?.motivo.length > 10, JSON.stringify(resultado));

  // ---------- A biblioteca: as quatro profissões, todas as áreas nos 3 tons, e tudo aprovado pelo verificador ----------
  const tons = Object.keys(TONS);
  for (const [profissao, dados] of Object.entries(PROFISSOES)) {
    const ficheiro = path.join(APP, 'modelos', 'textos', `${profissao}.json`);
    verificar(`${profissao}: a biblioteca existe`, fs.existsSync(ficheiro));
    if (!fs.existsSync(ficheiro)) continue;
    const biblioteca = lerJson('textos', `${profissao}.json`);

    const semTexto = dados.areas.flatMap((area) => tons.filter((tom) => !textoDaArea(biblioteca, area, tom)).map((tom) => `${area} (${tom})`));
    verificar(`${profissao}: as ${dados.areas.length} áreas têm texto nos 3 tons`, semTexto.length === 0, semTexto.join(', '));
    const aMais = Object.keys(biblioteca.areas).filter((area) => !dados.areas.includes(area));
    verificar(`${profissao}: e não há textos de áreas que a profissão não tem`, aMais.length === 0, aMais.join(', '));

    const frases = ['individual', 'clinica'].flatMap((tipo) => tons.flatMap((tom) => biblioteca.aberturas[tipo]?.[tom] ?? []));
    const porTom = ['individual', 'clinica'].every((tipo) => tons.every((tom) => (biblioteca.aberturas[tipo]?.[tom] ?? []).length >= 2));
    verificar(`${profissao}: 2 frases de abertura em cada tom, para quem trabalha sozinho e para clínicas`, porTom);
    verificar(`${profissao}: todas as frases levam o "onde"`, frases.every((frase) => frase.includes('{onde}')), frases.find((frase) => !frase.includes('{onde}')));
    const repetidas = frases.filter((frase, i) => frases.indexOf(frase) !== i);
    verificar(`${profissao}: sem frases repetidas`, repetidas.length === 0, repetidas.join(' | '));

    const blocos = [...frases, ...Object.values(biblioteca.areas).flatMap((area) => Object.values(area))];
    const reprovados = blocos
      .map((bloco) => ({ bloco, resultado: verificarTexto(bloco, { profissao }) }))
      .filter(({ resultado }) => resultado.bloqueios.length || resultado.avisos.length);
    verificar(
      `${profissao}: os ${blocos.length} blocos passam no verificador, sem bloqueios nem avisos`,
      reprovados.length === 0,
      reprovados.map(({ bloco, resultado }) => `${bloco} → ${[...resultado.bloqueios, ...resultado.avisos].map((r) => r.trecho).join(', ')}`).join(' | '),
    );

    const preenchidas = tons.flatMap((tom) => aberturas(biblioteca, { tom, clinica: true, cidade: 'Viana do Castelo', presencial: true, online: true }));
    const longas = preenchidas.filter((frase) => frase.length > 120);
    verificar(`${profissao}: preenchidas, as frases cabem nos 120 caracteres da frase de abertura`, longas.length === 0, longas.join(' | '));
  }

  // ---------- Escolher e preencher ----------
  const psicologia = lerJson('textos', 'psicologia.json');
  verificar('o "onde" como no /comecar', ondeDaFrase({ cidade: 'Braga', online: true }) === 'em Braga e online' && ondeDaFrase({ cidade: 'Braga' }) === 'em Braga' && ondeDaFrase({ presencial: false, online: true }) === 'online');
  // As terras com artigo (lib/textos/cidades.js): «no Porto», «na Maia», e não «em Porto»
  const { emCidade } = await modulo('textos/cidades');
  verificar(
    '«no Porto», «na Maia», «na Póvoa de Varzim», mas «em Braga» (também sem acentos nem maiúsculas)',
    ondeDaFrase({ cidade: 'Porto', online: true }) === 'no Porto e online' &&
      emCidade('Maia') === 'na Maia' &&
      emCidade('Povoa de Varzim') === 'na Povoa de Varzim' &&
      emCidade(' porto ') === 'no porto' &&
      emCidade('Lisboa') === 'em Lisboa' &&
      emCidade('') === '',
  );
  const [primeira] = aberturas(psicologia, { tom: 'sobrio', cidade: 'Braga', online: true });
  verificar('preenche a frase', primeira === 'Consultas de psicologia em Braga e online.', primeira);
  const [semOnde] = aberturas(psicologia, { tom: 'proximo', presencial: false, online: false });
  verificar('sem "onde", a frase acaba antes dele', semOnde === 'Um espaço para falar do que pesa.', semOnde);
  const versoes = ['a', 'b', 'c'];
  verificar('escolhe a versão menos usada na cidade', escolherVersao(versoes, { usos: { a: 3, b: 1, c: 2 }, semente: 'x' }) === 'b');
  verificar('e, entre as menos usadas, sempre a mesma para o mesmo site', escolherVersao(versoes, { semente: 'marta' }) === escolherVersao(versoes, { semente: 'marta' }));
  const escolhidas = new Set(Array.from({ length: 30 }, (_, i) => escolherVersao(versoes, { semente: `site-${i}` })));
  verificar('e sites diferentes ficam com versões diferentes', escolhidas.size === 3);

  // ---------- Os exemplos do novo desenho passam no verificador ----------
  for (const nome of fs.readdirSync(path.join(APP, 'modelos', 'exemplos')).filter((ficheiro) => ficheiro.endsWith('.json'))) {
    const { dados } = lerJson('exemplos', nome);
    const textos = [
      dados.frase,
      dados.apresentacao,
      dados.primeiraConsulta,
      ...(dados.comoTrabalho ?? []),
      ...(dados.sobre ?? []),
      ...(dados.naoAcompanho ?? []),
      ...(dados.comoOnline ?? []),
      ...(dados.servicos ?? []).flatMap((servico) => [servico.nome, servico.nota]),
      ...(dados.equipa ?? []).map((membro) => membro.sobre),
      ...(dados.textos ?? []).flatMap((texto) => [texto.titulo, texto.corpo]),
    ].filter(Boolean);
    const problemas = textos.flatMap((texto) => {
      const { bloqueios, avisos } = verificarTexto(texto, { profissao: dados.profissao });
      return [...bloqueios, ...avisos].map((r) => r.trecho);
    });
    verificar(`o exemplo ${nome} passa no verificador`, problemas.length === 0, problemas.join(', '));
  }

  // ---------- Os seis exemplos da página principal soam a seis pessoas (17/12/2026): antes, os «Sobre mim» começavam todos
  // da mesma maneira e quatro repetiam a mesma frase ----------
  const seis = ['sofia', 'ines', 'duarte', 'marta', 'beatriz', 'carolina'].map((nome) => [nome, lerJson('exemplos', `${nome}.json`).dados]);
  const vistas = new Map();
  for (const [nome, dados] of seis) {
    const frases = [...dados.sobre, ...dados.comoTrabalho, dados.primeiraConsulta, ...dados.naoAcompanho, ...(dados.comoOnline ?? [])].flatMap((texto) => texto.split(/(?<=[.?!])\s+/));
    for (const frase of new Set(frases.map((f) => f.toLowerCase().replace(/[.?!]$/, '')))) vistas.set(frase, [...(vistas.get(frase) ?? []), nome]);
  }
  const repetidas = [...vistas].filter(([, nomes]) => nomes.length > 1);
  verificar('nenhuma frase se repete entre os seis exemplos', repetidas.length === 0, repetidas.map(([frase, nomes]) => `${frase} (${nomes.join(', ')})`).join(' | '));
  const inicios = (campo) => new Set(seis.map(([, dados]) => [dados[campo]].flat()[0].split(' ').slice(0, 3).join(' ').toLowerCase())).size;
  verificar('e cada um começa o «Sobre», o «Como trabalho» e a primeira consulta à sua maneira', ['sobre', 'comoTrabalho', 'primeiraConsulta'].every((campo) => inicios(campo) === 6));
});
