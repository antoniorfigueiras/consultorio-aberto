// As versões editadas dos documentos para os pacientes (o consentimento, o contrato, os avisos...), que os clientes
// mudam na app com a barra de formatação (modelos/imprimir/editor.js) e ficam guardadas na conta de cada um. A
// ferramenta grátis do consentimento também tem a barra, mas não guarda nada: guardar é para quem tem o serviço.
// Não importa nada, para os testes a poderem usar sozinha.

// O que um documento pode ter: as etiquetas dos modelos (modelos/imprimir/*.html) e as que a barra cria (negrito,
// itálico, sublinhado, títulos e listas). O resto sai, com o que tiver dentro, se for um script ou um estilo.
const ETIQUETAS = new Set(['section', 'h1', 'h2', 'h3', 'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'div', 'span']);
const CLASSES = new Set([
  'folha', 'documento', 'documento__sub', 'documento__nota', 'documento__data', 'linha', 'linha--curta', 'linha--longa', 'registo',
  'assinaturas', 'assinaturas__local', 'assinaturas__colunas', 'assinatura', 'assinatura__quem', 'assinatura__nome', 'linha--local', 'linha--dia',
  'linha--mes', 'linha--ano', 'documento--numerado', 'declaracao', 'declaracao__eu',
]);
const COM_CONTEUDO_PERIGOSO = /<(script|style|iframe|object|embed|template|svg|math|noscript|textarea|select)\b[\s\S]*?<\/\1\s*>/gi;
const ETIQUETA = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^<>]*)>/g;

// Só os atributos class (das classes dos modelos) e lang ("en", nas versões em inglês)
function atributos(texto) {
  let resultado = '';
  const classe = /\bclass\s*=\s*"([^"]*)"/i.exec(texto)?.[1];
  const classes = (classe ?? '').split(/\s+/).filter((nome) => CLASSES.has(nome));
  if (classes.length) resultado += ` class="${classes.join(' ')}"`;
  const lingua = /\blang\s*=\s*"([^"]*)"/i.exec(texto)?.[1];
  if (lingua && /^[a-z]{2}(-[A-Z]{2})?$/.test(lingua)) resultado += ` lang="${lingua}"`;
  return resultado;
}

// O texto entre etiquetas fica como texto: um < ou > solto (por exemplo, de uma etiqueta partida) deixa de o ser
const comoTexto = (texto) => texto.replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** O HTML de um documento editado, só com o que um documento pode ter. */
export function limparDocumento(html) {
  const semPerigo = String(html).replace(/<!--[\s\S]*?-->/g, '').replace(COM_CONTEUDO_PERIGOSO, '');
  let limpo = '';
  let ultimo = 0;
  for (const encontrada of semPerigo.matchAll(ETIQUETA)) {
    const [inteira, fecho, nome] = encontrada;
    limpo += comoTexto(semPerigo.slice(ultimo, encontrada.index));
    ultimo = encontrada.index + inteira.length;
    const etiqueta = nome.toLowerCase();
    if (!ETIQUETAS.has(etiqueta)) continue;
    if (fecho) limpo += etiqueta === 'br' ? '' : `</${etiqueta}>`;
    else limpo += `<${etiqueta}${atributos(encontrada[3])}>`;
  }
  return limpo + comoTexto(semPerigo.slice(ultimo));
}

// O tamanho máximo de um documento guardado (os modelos têm uns 5 KB)
export const TAMANHO_MAXIMO = 200_000;
