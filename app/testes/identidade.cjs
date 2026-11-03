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
  verificar('há as 3 famílias da fase 1', ['editorial', 'atelier', 'mosaico'].every((familia) => FAMILIAS_COM_PALETA.includes(familia)));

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
