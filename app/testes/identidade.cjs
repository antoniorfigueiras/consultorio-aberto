// A identidade gerada de cada site (src/lib/sites/identidade/): as paletas cumprem o contraste em todas as famílias,
// tons e intensidades; as cores das fotografias; o acaso que se repete. Não precisa da app a correr.
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, executar, verificar } = require('./ajudas.cjs');

const modulo = (nome) => import(pathToFileURL(path.join(APP, 'src', 'lib', 'sites', 'identidade', `${nome}.js`)).href);

executar(async () => {
  const { paletaDe, FAMILIAS_COM_PALETA, cssDaPaleta } = await modulo('paleta');
  const { contraste, oklchParaHex, rgbParaOklch, hexParaRgb } = await modulo('cor');
  const { coresDaImagem, corBase } = await modulo('fotografia');
  const { gerador, resumo } = await modulo('aleatorio');

  // ---------- As contas de cor ----------
  verificar('o contraste da WCAG: preto no branco dá 21:1', Math.abs(contraste('#000000', '#FFFFFF') - 21) < 0.01);
  const ida = rgbParaOklch(hexParaRgb('#6E5BA8'));
  verificar('de sRGB para OKLCH e de volta dá a mesma cor', oklchParaHex(ida) === '#6E5BA8', oklchParaHex(ida));
  verificar('uma cor fora do sRGB volta para dentro, sem mudar de tom', /^#[0-9A-F]{6}$/.test(oklchParaHex([0.7, 0.4, 150])));

  // ---------- As paletas: todas as famílias × 72 tons × 3 cromas × 3 estratégias × 2 intensidades ----------
  let total = 0;
  const falhas = [];
  for (const familia of FAMILIAS_COM_PALETA)
    for (let matiz = 0; matiz < 360; matiz += 5)
      for (const croma of [0.03, 0.1, 0.2])
        for (const estrategia of ['analoga', 'complementar', 'neutra'])
          for (const intensidade of ['suave', 'viva']) {
            total++;
            const paleta = paletaDe({ familia, matiz, croma, estrategia, intensidade });
            for (const par of paleta.pares) if (par.contraste < par.minimo) falhas.push(`${familia} ${matiz}° ${estrategia}: ${par.frente} em ${par.fundo} ${par.contraste.toFixed(2)}`);
          }
  verificar(`as ${total} paletas cumprem o contraste em todos os pares com texto e ícones`, falhas.length === 0, falhas.slice(0, 5).join('; '));
  verificar('há as 3 famílias da fase 1, a Essencial, o Caderno e a Sala', ['editorial', 'atelier', 'mosaico', 'essencial', 'caderno', 'sala'].every((familia) => FAMILIAS_COM_PALETA.includes(familia)));

  const uma = paletaDe({ familia: 'atelier', matiz: 200, croma: 0.12, estrategia: 'complementar', intensidade: 'viva' });
  const outra = paletaDe({ familia: 'atelier', matiz: 200, croma: 0.12, estrategia: 'complementar', intensidade: 'viva' });
  verificar('a mesma identidade dá sempre as mesmas cores', JSON.stringify(uma.cores) === JSON.stringify(outra.cores));
  verificar(
    'as estratégias dão acentos diferentes',
    new Set(['analoga', 'complementar', 'neutra'].map((estrategia) => paletaDe({ familia: 'editorial', matiz: 30, croma: 0.1, estrategia }).cores.acento)).size === 3,
  );
  verificar('as cores saem como variáveis de CSS', cssDaPaleta(uma.cores).startsWith(':root{--fundo:#') && cssDaPaleta(uma.cores).includes('--texto-suave:#'));

  // ---------- As cores das fotografias ----------
  // Uma imagem de 64×64: um quarto azul forte, o resto bege
  const imagem = (cor, resto, quanto) => {
    const pixeis = new Uint8ClampedArray(64 * 64 * 4);
    for (let i = 0; i < 64 * 64; i++) pixeis.set([...(i < 64 * 64 * quanto ? cor : resto), 255], i * 4);
    return pixeis;
  };
  const cores = coresDaImagem(imagem([30, 80, 200], [225, 215, 195], 0.25));
  const base = corBase(cores);
  verificar('a cor base de uma sala com uma parede azul é o azul', base && base.matiz > 240 && base.matiz < 280, JSON.stringify(base));
  verificar('uma sala só de brancos e cinzentos não tem cor base', corBase(coresDaImagem(imagem([240, 240, 240], [120, 120, 120], 0.5))) === null);
  verificar(
    'no retrato, os tons de pele não contam',
    corBase(coresDaImagem(imagem([224, 172, 140], [230, 230, 230], 0.6), { retrato: true })) === null &&
      corBase(coresDaImagem(imagem([224, 172, 140], [230, 230, 230], 0.6))) !== null,
  );
  verificar('a mesma imagem dá sempre as mesmas cores', JSON.stringify(cores) === JSON.stringify(coresDaImagem(imagem([30, 80, 200], [225, 215, 195], 0.25))));

  // ---------- O acaso que se repete ----------
  const a = gerador('ines-exemplo');
  const b = gerador('ines-exemplo');
  verificar('a mesma semente dá a mesma sequência', [a(), a(), a()].join() === [b(), b(), b()].join());
  verificar('sementes diferentes dão sequências diferentes', gerador('ines')() !== gerador('rita')());
  verificar('o resumo de um texto é estável', resumo('Consultório Aberto') === resumo('Consultório Aberto') && resumo('a') !== resumo('b'));

  // ---------- As propostas do /comecar ----------
  const { propostasPara, outraCor, outroPadrao, corDoGosto, SENTIR, CORES_DO_GOSTO, TONS } = await modulo('propostas');
  const { distancia } = await modulo('cor');
  const acento = (identidade) => paletaDe(identidade).cores.acento;
  const casos = [];
  for (const sentir of SENTIR.map((opcao) => opcao.valor))
    for (const cores of CORES_DO_GOSTO.map((opcao) => opcao.valor))
      for (const intensidade of ['suave', 'viva'])
        for (let ronda = 0; ronda < 3; ronda++)
          casos.push({ semente: `teste-${casos.length}`, gosto: { sentir, cores, intensidade, corDasFotografias: { matiz: (casos.length * 37) % 360, croma: 0.09 } }, ronda });
  const repetidas = [];
  const parecidas = [];
  const foraDoTom = [];
  for (const caso of casos) {
    const tres = propostasPara(caso);
    if (new Set(tres.map((proposta) => proposta.familia)).size !== 3) repetidas.push(JSON.stringify(caso.gosto));
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (distancia(acento(tres[i]), acento(tres[j])) < (TONS[caso.gosto.cores] ? 0.05 : 0.1)) parecidas.push(`${caso.gosto.sentir}/${caso.gosto.cores} ${tres[i].familia}-${tres[j].familia}`);
    const intervalo = TONS[caso.gosto.cores];
    if (intervalo && tres.some((proposta) => proposta.estrategia === 'complementar' || proposta.matiz < intervalo[0] || proposta.matiz > intervalo[1])) foraDoTom.push(`${caso.gosto.cores}: ${tres.map((proposta) => proposta.matiz).join(', ')}`);
  }
  verificar(`as 3 propostas têm sempre famílias diferentes (${casos.length} gostos)`, repetidas.length === 0, repetidas.slice(0, 3).join('; '));
  verificar('e acentos bem diferentes uns dos outros', parecidas.length === 0, parecidas.slice(0, 5).join('; '));
  verificar('com cores quentes, frias ou da natureza, as três ficam nesses tons (sem o acento do lado oposto)', foraDoTom.length === 0, foraDoTom.slice(0, 5).join('; '));
  const caso = { semente: 'marta', gosto: { sentir: 'casa', cores: 'quentes' } };
  verificar('o mesmo gosto e a mesma semente dão as mesmas propostas', JSON.stringify(propostasPara(caso)) === JSON.stringify(propostasPara(caso)));
  verificar('"em casa" começa pelo Atelier, "com energia" pelo Mosaico', propostasPara(caso)[0].familia === 'atelier' && propostasPara({ ...caso, gosto: { sentir: 'energia' } })[0].familia === 'mosaico');
  const rondas = [0, 1, 2].map((ronda) => propostasPara({ ...caso, ronda }).map((proposta) => proposta.familia).join());
  verificar('"Ver outras três" muda as famílias da primeira posição', new Set(rondas.map((lista) => lista.split(',')[0])).size === 3, rondas.join(' | '));
  verificar('as cores quentes ficam nos tons quentes', [0, 1, 2, 3].every((ronda) => { const { matiz } = corDoGosto({ cores: 'quentes' }, 'x', ronda); return matiz >= TONS.quentes[0] && matiz <= TONS.quentes[1]; }));
  verificar('a cor das fotografias passa para as propostas', corDoGosto({ cores: 'fotografias', corDasFotografias: { matiz: 210, croma: 0.08 } }).matiz === 210);
  const [primeira] = propostasPara(caso);
  verificar('"Outra cor" muda a cor e mais nada', outraCor(primeira).matiz !== primeira.matiz && outraCor(primeira).familia === primeira.familia && outraCor(primeira).semente === primeira.semente);

  // ---------- O Caderno (9/11/2026): a ordem nas propostas, o peso com crianças, as cores fixas e o monograma ----------
  const { ordemDasFamilias, comCriancas, FAMILIAS_DAS_PROPOSTAS, APRESENTACAO } = await modulo('propostas');
  verificar(
    'o Caderno vem logo a seguir ao Atelier no "Em casa", em segundo no "Com energia" e no fim do "Em boas mãos"',
    ordemDasFamilias('casa').slice(0, 2).join() === 'atelier,caderno' && ordemDasFamilias('energia')[1] === 'caderno' && ordemDasFamilias('maos').at(-1) === 'caderno',
    ['casa', 'energia', 'maos'].map((sentir) => ordemDasFamilias(sentir).join()).join(' | '),
  );
  verificar(
    'com crianças no "Para quem", ou na terapia da fala, o Caderno sobe duas posições (e entra nas três primeiras do "Em boas mãos")',
    comCriancas({ paraQuem: ['Adultos', 'Crianças'] }) &&
      comCriancas({ profissao: 'terapia-da-fala' }) &&
      !comCriancas({ paraQuem: ['Adultos', 'Casais'], profissao: 'psicologia' }) &&
      ordemDasFamilias('casa', { criancas: true })[0] === 'caderno' &&
      propostasPara({ semente: 'criancas', gosto: { sentir: 'maos' }, criancas: true }).some((proposta) => proposta.familia === 'caderno') &&
      !propostasPara({ semente: 'criancas', gosto: { sentir: 'maos' } }).some((proposta) => proposta.familia === 'caderno'),
  );
  verificar(
    'o Caderno está nas propostas e no aspeto, com as três palavras',
    FAMILIAS_DAS_PROPOSTAS.includes('caderno') && APRESENTACAO.caderno.palavras.join() === 'Cuidada,Familiar,Organizada' && FAMILIAS_COM_PALETA.includes('caderno'),
  );
  const { PAPEIS_DO_CADERNO } = await modulo('paleta');
  const doCaderno = paletaDe({ familia: 'caderno', matiz: 140, croma: 0.1, estrategia: 'complementar', intensidade: 'viva' }).cores;
  verificar(
    'os papéis do Caderno têm cores fixas, iguais em todos os tons, e saem como variáveis (só no Caderno)',
    doCaderno.postIt === PAPEIS_DO_CADERNO.postIt &&
      paletaDe({ familia: 'caderno', matiz: 20 }).cores.separador3 === PAPEIS_DO_CADERNO.separador3 &&
      cssDaPaleta(doCaderno).includes(`--post-it-rosa:${PAPEIS_DO_CADERNO.postItRosa}`) &&
      cssDaPaleta(doCaderno).includes('--separador-1:') &&
      !('postIt' in paletaDe({ familia: 'essencial', matiz: 140 }).cores),
  );
  const { monogramaSvg } = await modulo('monograma');
  const fredoka = JSON.parse(require('node:fs').readFileSync(path.join(APP, 'modelos', 'sites', 'glifos', 'fredoka.json'), 'utf8'));
  const noPostIt = monogramaSvg({ iniciais: 'ME', estilo: 'caderno', glifos: { normal: fredoka } }).svg;
  verificar(
    'o monograma do Caderno: as iniciais na Fredoka, a caneta, num post-it rodado',
    fredoka.fonte === 'Fredoka SemiBold' && noPostIt.includes('<g transform="rotate(-4 50 50)"><rect x="9" y="9" width="82" height="82" rx="2" fill="var(--post-it)"/><g fill="var(--acento-texto)"><path') && (noPostIt.match(/<path /g) ?? []).length === 2,
  );
  // ---------- A Sala (9/11/2026): só da psicologia, primeiro nas propostas, as peças fixas e o monograma ----------
  const { EXCLUSIVAS, exclusivasPara, familiaServe, familiasPara, feitaPara, profissoesDe, profissaoDaFamilia } = await modulo('propostas');
  verificar(
    'a Sala é a família exclusiva da psicologia (e não está nas famílias para todos)',
    EXCLUSIVAS.psicologia.join() === 'sala' && profissaoDaFamilia('sala') === 'psicologia' && profissaoDaFamilia('caderno') === '' && !ordemDasFamilias('maos').includes('sala') && FAMILIAS_DAS_PROPOSTAS.includes('sala'),
  );
  verificar(
    'as profissões de um site: a de quem trabalha sozinho, ou as da equipa de uma clínica (sem profissão, a da clínica; sem nenhuma, a psicologia)',
    profissoesDe({ profissao: 'nutricao' }).join() === 'nutricao' &&
      profissoesDe({}).join() === 'psicologia' &&
      profissoesDe({ tipo: 'clinica', profissao: 'psicologia', equipa: [{ profissao: 'nutricao' }, {}] }).join() === 'nutricao,psicologia' &&
      profissoesDe({ tipo: 'clinica', profissao: 'psicologia', equipa: [{}, { profissao: 'psicologia' }] }).join() === 'psicologia',
  );
  verificar(
    'a Sala serve só um site todo de psicologia (numa clínica com várias profissões, não); as famílias para todos servem sempre',
    familiaServe('sala', ['psicologia']) && !familiaServe('sala', ['nutricao']) && !familiaServe('sala', ['psicologia', 'nutricao']) && familiaServe('atelier', ['nutricao', 'psicologia']) && exclusivasPara(['fisioterapia']).length === 0,
  );
  const naPsicologia = [];
  const foraDela = [];
  for (const caso of casos) {
    const tres = propostasPara({ ...caso, profissoes: ['psicologia'] });
    if (caso.ronda === 0 && (tres[0].familia !== 'sala' || tres.slice(1).some((proposta) => proposta.familia === 'sala'))) naPsicologia.push(`${caso.gosto.sentir}: ${tres.map((p) => p.familia).join()}`);
    if (new Set(tres.map((proposta) => proposta.familia)).size !== 3) naPsicologia.push(`repetidas: ${tres.map((p) => p.familia).join()}`);
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (distancia(acento(tres[i]), acento(tres[j])) < (TONS[caso.gosto.cores] ? 0.05 : 0.1)) naPsicologia.push(`parecidas: ${tres[i].familia}-${tres[j].familia}`);
    for (const profissoes of [['nutricao'], ['fisioterapia'], ['terapia-da-fala'], ['psicologia', 'nutricao'], []]) {
      if (propostasPara({ ...caso, profissoes }).some((proposta) => proposta.familia === 'sala')) foraDela.push(`${profissoes.join('+') || 'sem profissão'}, ${caso.gosto.sentir}`);
    }
  }
  verificar(
    `na psicologia, a Sala é sempre a primeira proposta e as outras duas vêm das famílias para todos, pelo gosto, com acentos bem diferentes (${casos.length} gostos)`,
    naPsicologia.length === 0,
    naPsicologia.slice(0, 5).join('; '),
  );
  verificar('nas outras profissões, numa clínica com várias e na página principal (sem profissão), nunca a Sala', foraDela.length === 0, foraDela.slice(0, 5).join('; '));
  const rondasNaPsicologia = [0, 1, 2].map((ronda) => propostasPara({ semente: 'sala', gosto: { sentir: 'casa' }, ronda, profissoes: ['psicologia'] }).map((proposta) => proposta.familia).join());
  verificar(
    '"Ver outras três" na psicologia continua pelas famílias para todos, e a Sala volta depois de as mostrar todas',
    rondasNaPsicologia.join(' | ') === 'sala,atelier,caderno | essencial,editorial,mosaico | sala,atelier,caderno',
    rondasNaPsicologia.join(' | '),
  );
  verificar(
    'o cartão diz «Feita para a psicologia», e «O aspeto do site» mostra a Sala em primeiro só na psicologia',
    feitaPara('sala') === 'Feita para a psicologia' && feitaPara('atelier') === '' && familiasPara(['psicologia'])[0] === 'sala' && familiasPara(['psicologia']).length === 6 && !familiasPara(['nutricao']).includes('sala'),
  );
  verificar('a Sala nas propostas, com as três palavras e sem "Outro padrão"', APRESENTACAO.sala.palavras.join() === 'Serena,Acolhedora,Discreta' && APRESENTACAO.sala.padrao === false);
  const { PECAS_DA_SALA } = await modulo('paleta');
  const daSala = paletaDe({ familia: 'sala', matiz: 250, croma: 0.2, estrategia: 'complementar', intensidade: 'viva' }).cores;
  verificar(
    'a areia, o latão e a madeira da Sala são fixos em todos os tons, e saem como variáveis (só na Sala); o acento muda',
    daSala.fundo === '#EEE6DA' &&
      paletaDe({ familia: 'sala', matiz: 20 }).cores.fundo === '#EEE6DA' &&
      daSala.latao === PECAS_DA_SALA.latao &&
      daSala.bloco2 === PECAS_DA_SALA.latao &&
      cssDaPaleta(daSala).includes(`--latao-escuro:${PECAS_DA_SALA.lataoEscuro}`) &&
      cssDaPaleta(daSala).includes('--lombada-3:') &&
      !('latao' in paletaDe({ familia: 'caderno', matiz: 140 }).cores) &&
      daSala.acento !== paletaDe({ familia: 'sala', matiz: 30 }).cores.acento,
  );
  const spectral = JSON.parse(require('node:fs').readFileSync(path.join(APP, 'modelos', 'sites', 'glifos', 'spectral.json'), 'utf8'));
  const naPlaca = monogramaSvg({ iniciais: 'IE', estilo: 'sala', glifos: { normal: spectral } }).svg;
  verificar(
    'o monograma da Sala: as iniciais na Spectral, gravadas numa placa de latão com o filete',
    spectral.fonte === 'Spectral Regular' && naPlaca.includes('fill="var(--latao)"/><rect x="8" y="8"') && naPlaca.includes('stroke="var(--latao-escuro)"') && naPlaca.includes('<g fill="var(--texto)"><path') && (naPlaca.match(/<path /g) ?? []).length === 2,
  );

  // ---------- A passagem do desenho antigo (identidade/migracao.js) ----------
  const { identidadeDoAspetoAntigo } = await modulo('migracao');
  const doEscuro = identidadeDoAspetoAntigo({ estilo: 'escuro', cor: 'pinho', nome: 'Joana Silva', fotografia: 'joana.jpg' });
  verificar('o estilo antigo dá a família parecida, e a cor dá o tom', doEscuro.familia === 'editorial' && doEscuro.matiz > 140 && doEscuro.matiz < 190 && doEscuro.variantes.inicio === 'retrato', JSON.stringify(doEscuro));
  verificar('a letra "suave" vai para o Atelier; o minimal para a Essencial', identidadeDoAspetoAntigo({ estilo: 'minimal', letra: 'suave' }).familia === 'atelier' && identidadeDoAspetoAntigo({ estilo: 'minimal' }).familia === 'essencial');
  verificar('sem cor escolhida, usa a da profissão', identidadeDoAspetoAntigo({ estilo: 'claro' }, { corDaProfissao: '#B0503A' }).matiz < 60);
  verificar('a semente sai do nome, só com os caracteres que a identidade aceita', identidadeDoAspetoAntigo({ nome: 'Inês Exemplo' }).semente === 'InesExemplo');

  const comOutroPadrao = outroPadrao(outroPadrao(primeira), 2);
  verificar('"Outro padrão" muda a semente (sem a ir alongando) e mais nada', comOutroPadrao.semente === `${primeira.semente}-p2` && comOutroPadrao.matiz === primeira.matiz);
});
