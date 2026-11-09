// O desenho do site fora dele: a imagem das vagas da app (componentes/app/ImagemParaPartilhar.js), os cartões de visita e o
// cartaz (lib/documentos/imprimir.js). Saem a família, as cores do modo claro, o monograma e os padrões com as cores escritas (o
// canvas e o papel não leem as variáveis do site) e as letras da família. Assim, mudar o aspeto do site muda também
// estas peças. Só no servidor.
import { clienteComIdentidade, ler } from './modelo';
import { glifosDaFamilia, identidadeDoSite } from './identidade/index.js';
import { monogramaSvg } from './identidade/monograma.js';
import { cssDaPaleta } from './identidade/paleta.js';
import { azulejos, filetes, forma, onda, sublinhado } from './identidade/padroes.js';

// Onde o browser vai buscar as letras (a rota /recursos/sites/ serve as do novo desenho)
export const RAIZ_DAS_LETRAS = '/recursos/sites/letras/';

// O peso dos títulos em cada família, como no site
const PESO_DOS_TITULOS = { editorial: 400, atelier: 400, mosaico: 700, essencial: 700, caderno: 600, sala: 400 };

/** As letras de uma família, tiradas do @font-face do CSS dela: [{ familia, ficheiro, peso, estilo, intervalo }] */
function letrasDaFamilia(familia) {
  const css = ler(`sites/familias/${familia}.css`);
  return [...css.matchAll(/@font-face\s*{([^}]*)}/g)]
    .map(([, bloco]) => {
      const valor = (nome) => new RegExp(`${nome}:\\s*([^;]+);`).exec(bloco)?.[1].trim() ?? '';
      return {
        familia: valor('font-family').replace(/['"]/g, ''),
        ficheiro: /url\('\.\.\/letras\/([^']+)'\)/.exec(bloco)?.[1] ?? '',
        peso: valor('font-weight') || '400',
        estilo: valor('font-style') || 'normal',
        intervalo: valor('unicode-range'),
      };
    })
    .filter((letra) => letra.ficheiro);
}

// O primeiro nome de uma pilha de letras do CSS ('Newsreader', Georgia, serif → Newsreader)
const primeiraLetra = (css, variavel) => new RegExp(`${variavel}:\\s*'([^']+)'`).exec(css)?.[1] ?? 'system-ui';

/** As classes p1, p2 e p3 dos padrões (identidade/padroes.js) passam a cores escritas; os traços ficam com contorno */
export function comCores(svg, cores, { traco } = {}) {
  const deClasse = { p1: cores.padrao1, p2: cores.padrao2, p3: cores.padrao3 };
  return svg
    .replace(/ class="padrao[^"]*"/, '')
    .replace(/class="(p[123]) traco"/g, (_, classe) => `fill="none" stroke="${traco ?? deClasse[classe]}" stroke-width="3" vector-effect="non-scaling-stroke"`)
    .replace(/class="(p[123])"/g, (_, classe) => `fill="${deClasse[classe]}"`);
}

// O monograma em contorno (o gigante da Editorial): as letras sem preenchimento, com um traço fino
const emContorno = (svg, cor) =>
  svg.replace(/<g fill="[^"]*">/, `<g fill="none" stroke="${cor}" stroke-width="2.5">`).replace(/<path /g, '<path vector-effect="non-scaling-stroke" ');

// O que as duas peças partilham: a identidade (a da migração, se o cliente ainda não tiver uma), os glifos e as letras
function base(cliente) {
  const { dados } = clienteComIdentidade(cliente);
  const identidade = identidadeDoSite(dados);
  const css = ler(`sites/familias/${identidade.familia}.css`);
  return { identidade, glifos: glifosDaFamilia(identidade.familia), letras: letrasDaFamilia(identidade.familia), titulos: primeiraLetra(css, '--letra-titulos'), texto: primeiraLetra(css, '--letra-texto') };
}

/**
 * Para a imagem das vagas (lib/imagens/imagemDasVagas.js, no canvas): { familia, cores, monograma, monogramaGrande, contorno,
 * forma, sublinhado, azulejos, letras, titulos, texto }, com os SVG nas cores escritas.
 */
export function desenhoDasPecas(cliente) {
  const { identidade, glifos, letras, titulos, texto } = base(cliente);
  const { familia, cores, iniciais, semente } = identidade;
  const monograma = (cor) => monogramaSvg({ iniciais, estilo: familia, glifos, cores: cor, semente }).svg;

  // O monograma como no cabeçalho do site (faz de logótipo) e, sem fotografia, o grande que a ocupa
  const DO_CABECALHO = {
    editorial: { letras: cores.acentoTexto },
    atelier: { letras: cores.acentoTexto, fundo: cores.acentoClaro },
    mosaico: { letras: cores.sobreBloco1, letras2: cores.sobreBloco2, fundo: cores.bloco1, fundo2: cores.bloco2 },
    essencial: { letras: cores.sobreAcento, fundo: cores.acento },
    caderno: { letras: cores.acentoTexto, fundo: cores.postIt },
    sala: { letras: cores.texto, fundo: cores.latao, filete: cores.lataoEscuro },
  };
  const GRANDE = { ...DO_CABECALHO, atelier: { letras: cores.sobreAcentoClaro, fundo: cores.acentoClaro } };

  return {
    familia,
    cores,
    monograma: monograma(DO_CABECALHO[familia]),
    monogramaGrande: monograma(GRANDE[familia]),
    // Na cor do texto do acento (com os acentos claros, o próprio acento quase não se via no papel)
    contorno: familia === 'editorial' ? emContorno(monograma({ letras: cores.acentoTexto }), cores.acentoTexto) : '',
    forma: familia === 'atelier' ? comCores(forma(semente), cores) : '',
    sublinhado: familia === 'atelier' ? comCores(sublinhado(semente), cores, { traco: cores.acento }) : '',
    azulejos: familia === 'mosaico' ? comCores(azulejos(semente, { colunas: 9, linhas: 2 }), cores) : '',
    letras: letras.map((letra) => ({ ...letra, url: `${RAIZ_DAS_LETRAS}${letra.ficheiro}` })),
    titulos,
    texto,
  };
}

/**
 * Para os cartões de visita e o cartaz (lib/documentos/imprimir.js, em HTML): { familia, css, monograma, padroes }. O css traz as
 * letras (@font-face), as cores da paleta e as letras de títulos e de texto, em variáveis, como no site; o monograma e
 * os padrões usam essas variáveis (as classes p1, p2 e p3 dos padrões pintam-se em imprimir.css).
 */
export function desenhoParaPapel(cliente) {
  const { identidade, letras, titulos, texto } = base(cliente);
  const { familia, cores, semente } = identidade;
  const faces = letras
    .map(({ familia: nome, ficheiro, peso, estilo, intervalo }) => `@font-face{font-family:'${nome}';src:url('${RAIZ_DAS_LETRAS}${ficheiro}') format('woff2');font-weight:${peso};font-style:${estilo};font-display:block;${intervalo ? `unicode-range:${intervalo};` : ''}}`)
    .join('');
  return {
    familia,
    css: `${faces}${cssDaPaleta(cores)}:root{--letra-titulos:'${titulos}',Georgia,serif;--letra-texto:'${texto}',system-ui,sans-serif;--peso-titulos:${PESO_DOS_TITULOS[familia]}}`,
    monograma: identidade.monograma,
    padroes: {
      forma: forma(semente),
      onda: onda(semente, { largura: 1000, altura: 60 }),
      // Os azulejos numa coluna (a faixa do cartão) e numa faixa (o cartaz)
      coluna: azulejos(semente, { colunas: 2, linhas: 7 }),
      faixa: azulejos(semente, { colunas: 14, linhas: 1 }),
      filetes: filetes(semente, { largura: 100, altura: 100 }),
    },
  };
}
