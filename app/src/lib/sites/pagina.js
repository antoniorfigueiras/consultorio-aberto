// A página completa do novo desenho, igual em todas as famílias no que não pode mudar: os metadados, as letras e a
// paleta, o aviso, o rodapé com a identificação legal e a caixa de crise, a barra do telemóvel, o pedido de marcação e
// o script. A família desenha o cabeçalho e as secções (src/lib/sites/familias/).
import { atributos, cru, escapar, html } from './html.js';

// O tratamento das fotografias do espaço em duas cores (a variante "fotografias" da identidade): um filtro SVG que passa
// cada fotografia a tons de cinzento e os pinta do texto escuro do site (as sombras) ao acento claro (as luzes), passando
// pelo acento. Fica na página, escondido; base.css aplica-o às fotografias da secção do consultório. O retrato, as caras
// da equipa e a fotografia da abertura ficam ao natural (as caras têm a sua opção: a variante "equipa", em base.css).
const canalDe = (hex, i) => (parseInt(String(hex).slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3);
function filtroDuasCores(cores) {
  const paragens = [cores.texto, cores.acento, cores.acentoClaro];
  const tabela = (i) => paragens.map((cor) => canalDe(cor, i)).join(' ');
  return `<svg class="filtro-duas-cores" aria-hidden="true" focusable="false" width="0" height="0"><filter id="duas-cores" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues="${tabela(0)}"/><feFuncG type="table" tableValues="${tabela(1)}"/><feFuncB type="table" tableValues="${tabela(2)}"/></feComponentTransfer></filter></svg>`;
}

export const CALENDARIO = cru(
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect><path d="M3.5 10h17M8 3v4M16 3v4"></path></svg>',
);

// Um botão de contacto: data-contacto diz às estatísticas (site.js) em que botão tocaram
export const botao = (classe, { texto, link, contacto }) => html`<a class="botao ${classe}" href="${link}"${atributos({ 'data-contacto': contacto })}>${texto}</a>`;

/** O aviso com datas (férias, ausências): aparece já certo no dia em que o site é gerado; o script acerta o resto */
export const atributosDoAviso = (aviso) => atributos({ 'data-de': aviso.de, 'data-ate': aviso.ate, hidden: !aviso.visivel });
export const avisoHtml = (ctx) =>
  ctx.aviso
    ? html`<div class="aviso-site"${atributosDoAviso(ctx.aviso)}><div class="contentor aviso-site__linha">${CALENDARIO}<p>${ctx.aviso.texto}</p></div></div>`
    : '';

// Uma secção com o título ligado (aria-labelledby) e o marcador do ritmo, que a montagem troca pelo tom de cada uma
export const MARCA_DO_TOM = '__TOM__';
export const seccao = (id, conteudo, { classe = '', extra = {} } = {}) =>
  html`<section class="seccao seccao--${id}${classe ? ` ${classe}` : ''}" id="${id}" aria-labelledby="t-${id}" data-tom="${MARCA_DO_TOM}"${atributos(extra)}>${conteudo}</section>`;

// O que se diz sobre urgências: igual em todos os sites, sem interruptor, nunca escrito pela biblioteca nem por IA.
// Fica junto dos botões de contacto (todas as famílias o põem nos contactos; o teste familias verifica): é aí que
// alguém em crise escreveria uma mensagem, e protege também o psicólogo, que não lê mensagens a toda a hora. Só nos
// sites com psicologia (ctx.urgencias, desde 3/11/2026): nas outras profissões não faz sentido.
export const TEXTO_DAS_URGENCIAS = 'As mensagens não são lidas a toda a hora. Em situação de crise ou de urgência, ligue 112 ou o SNS 24 (808 24 24 24).';
export const urgenciasHtml = () => html`<p class="urgencias">${TEXTO_DAS_URGENCIAS}</p>`;

/**
 * O rodapé: a identificação legal em ficha (quem é e, em cada linha, a cédula, a ERS, o NIF, a morada e as regras da
 * profissão; tudo com 12 px ou mais) e, por baixo, o aviso de privacidade e o Livro de Reclamações
 */
export const rodapeHtml = (ctx) => html`<footer class="rodape">
  <div class="contentor">
    <div class="rodape__identificacao" data-legal>
      <p class="rodape__titular">${ctx.legal.titular}</p>
      <dl class="rodape__ficha">${ctx.legal.identificacao.map(({ rotulo, valor }) => html`<div><dt>${rotulo}</dt><dd>${cru(valor)}</dd></div>`)}</dl>
    </div>
    <div class="rodape__linha">
      <p>© ${ctx.ano} ${ctx.nome}</p>
      <nav class="rodape__links" aria-label="Informação legal">
        <a href="${ctx.legal.linkPrivacidade}">Aviso de privacidade</a>
        <a class="rodape__reclamacoes" href="https://www.livroreclamacoes.pt" rel="noopener">Livro de Reclamações Eletrónico</a>
      </nav>
      <a class="assinatura" href="https://consultorioaberto.pt/?de=assinatura" rel="noopener">${cru(ctx.legal.simboloSvg)}<span>Site feito por Consultório Aberto</span></a>
    </div>
  </div>
</footer>`;

// A barra do telemóvel; uma família pode ter a sua (familia.barra), com data-sempre se não sai do ecrã (site.js)
const barraMovel = (ctx) => html`<div class="barra-movel">${botao('botao--acento', ctx.botoes.principal)}</div>`;

// O favicon vai dentro da página (data: URI), para não haver mais um ficheiro a pedir
const faviconHref = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

/**
 * O documento HTML completo. familia: o módulo da família (cabecalho, fontes); corpo: o HTML do <main> (sem o aviso);
 * opcoes: { titulo, descricao, partilhaHtml, jsonLd, scriptTexto, classe }. Os tons das secções alternam pela ordem
 * em que aparecem, com a sequência de cada família (familia.ritmo).
 */
export function documento(ctx, familia, corpo, opcoes = {}) {
  const raiz = ctx.ligacoes.raizSites ?? '';
  const { identidade } = ctx;
  let principal = String(corpo);
  const ritmo = familia.ritmo ?? ['claro', 'tom'];
  let i = 0;
  principal = principal.replaceAll(`data-tom="${MARCA_DO_TOM}"`, () => `data-tom="${ritmo[i++ % ritmo.length]}"`);
  const titulo = opcoes.titulo ?? `${ctx.nome} · ${ctx.titulo}`;
  const descricao = opcoes.descricao ?? ctx.descricao;

  return `<!doctype html>
<html lang="pt-PT" data-familia="${familia.nome}" data-inicio="${escapar(opcoes.inicio ?? identidade.variantes.inicio)}"${identidade.variantes.fotografias === 'duas-cores' ? ' data-fotografias="duas-cores"' : ''}${ctx.clinica && identidade.variantes.equipa === 'mesmo-tom' ? ' data-equipa="mesmo-tom"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapar(titulo)}</title>
<meta name="description" content="${escapar(descricao)}">
<meta property="og:type" content="${opcoes.tipoOg ?? 'website'}">
<meta property="og:title" content="${escapar(titulo)}">
<meta property="og:description" content="${escapar(descricao)}">
${opcoes.partilhaHtml ?? ctx.partilhaHtml}
<meta name="theme-color" content="${identidade.cores.fundo}">
<link rel="icon" type="image/svg+xml" href="${faviconHref(identidade.favicon)}">
${familia.preload.map((ficheiro) => `<link rel="preload" href="${escapar(`${raiz}letras/${ficheiro}`)}" as="font" type="font/woff2" crossorigin>`).join('\n')}
<link rel="stylesheet" href="${escapar(`${raiz}base.css`)}">
<link rel="stylesheet" href="${escapar(`${raiz}familias/${familia.nome}.css`)}">
<style id="identidade">${identidade.css}</style>
<script type="application/ld+json">${opcoes.jsonLd ?? ctx.jsonLd}</script>
</head>
<body${opcoes.classe ? ` class="${opcoes.classe}"` : ''}>
<a class="saltar" href="#conteudo">Saltar para o conteúdo</a>
${identidade.variantes.fotografias === 'duas-cores' ? filtroDuasCores(identidade.cores) : ''}
${familia.cabecalho(ctx, opcoes)}
<main id="conteudo">
${avisoHtml(ctx)}
${principal}
</main>
${rodapeHtml(ctx)}
${(familia.barra ?? barraMovel)(ctx, opcoes)}
${ctx.pedidoHtml}
${ctx.script(opcoes.scriptTexto ?? '')}
</body>
</html>
`;
}
