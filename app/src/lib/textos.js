// Textos (pequenos artigos) que o profissional escreve na app e que ganham página própria no site.
// Corre no browser e no servidor: não pode importar módulos do Node.

export const MAXIMO_TEXTOS = 40;
export const MAXIMO_TITULO = 100;
export const MAXIMO_CORPO = 15000;

export const AJUDA_FORMATO =
  'Separa os parágrafos com uma linha em branco. Para um subtítulo, começa a linha por ## . Para uma lista, começa cada linha por - .';

const MAXIMO_SLUG = 60;

// "Ansiedade nos exames" passa a "ansiedade-nos-exames"; se já existir, "ansiedade-nos-exames-2".
// Um título comprido fica pelas primeiras palavras inteiras que caibam em 60 caracteres.
export function slugDoTitulo(titulo, existentes = []) {
  const completo =
    String(titulo)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  let base = '';
  for (const palavra of completo.split('-')) {
    const seguinte = base ? `${base}-${palavra}` : palavra;
    if (seguinte.length > MAXIMO_SLUG) break;
    base = seguinte;
  }
  base ||= completo.slice(0, MAXIMO_SLUG) || 'texto';
  let slug = base;
  for (let n = 2; existentes.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

// Valida o título e o corpo. Devolve { titulo, corpo, erros }.
export function normalizarTexto(entrada) {
  const titulo = String(entrada?.titulo ?? '').replace(/\s+/g, ' ').trim();
  const corpo = String(entrada?.corpo ?? '').replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const erros = {};
  if (!titulo) erros.titulo = 'Escreve um título.';
  else if (titulo.length > MAXIMO_TITULO) erros.titulo = `O título pode ter até ${MAXIMO_TITULO} caracteres.`;
  if (!corpo) erros.corpo = 'Escreve o texto.';
  else if (corpo.length > MAXIMO_CORPO) erros.corpo = `O texto pode ter até ${MAXIMO_CORPO} caracteres.`;
  return { titulo, corpo, erros };
}

/**
 * O corpo, em blocos: parágrafos, subtítulos (## ) e listas (linhas começadas por - ).
 * Só texto: o HTML é feito no servidor, com tudo escapado.
 */
export function blocos(corpo) {
  return String(corpo ?? '')
    .split(/\n\s*\n/)
    .map((bloco) => bloco.trim())
    .filter(Boolean)
    .map((bloco) => {
      const linhas = bloco.split('\n').map((linha) => linha.trim());
      if (bloco.startsWith('## ')) return { tipo: 'subtitulo', texto: linhas.join(' ').slice(3).trim() };
      if (linhas.every((linha) => linha.startsWith('- '))) return { tipo: 'lista', itens: linhas.map((linha) => linha.slice(2).trim()) };
      return { tipo: 'paragrafo', texto: linhas.join(' ') };
    });
}

// O início do primeiro parágrafo, para as listas e para a descrição da página
export function resumo(corpo, maximo = 180) {
  const primeiro = blocos(corpo).find((bloco) => bloco.tipo === 'paragrafo')?.texto ?? '';
  if (primeiro.length <= maximo) return primeiro;
  return `${primeiro.slice(0, maximo).replace(/\s+\S*$/, '')}…`;
}

// Os mais recentes primeiro
export const textosOrdenados = (textos) => [...(textos ?? [])].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
