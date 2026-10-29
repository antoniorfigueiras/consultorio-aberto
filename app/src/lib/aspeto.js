// O aspeto do site de cada cliente: o estilo, a cor e a letra dos títulos, que se escolhem no /comecar, no painel e na app.
// Corre no browser e no servidor: não pode importar módulos do Node.

export const ESTILOS = [
  { valor: 'claro', nome: 'Claro', descricao: 'Fundo claro e a fotografia num arco.' },
  { valor: 'fotografia', nome: 'Fotografia', descricao: 'A primeira fotografia do consultório em grande, no topo.' },
  { valor: 'minimal', nome: 'Minimalista', descricao: 'Fundo branco, linhas finas e mais espaço.' },
  { valor: 'escuro', nome: 'Escuro', descricao: 'Fundo escuro, elegante e calmo.' },
];

// Cada cor: a de fundo dos botões (texto branco por cima), a clara (fundos suaves) e a de texto (sobre fundo claro).
// Todas com contraste de 4,5:1 ou mais em cada uso, também a clara sobre o fundo escuro (testes/personalizar.cjs).
export const CORES = [
  { valor: 'violeta', nome: 'Violeta', cor: '#6E5BA8', corClara: '#ECE7F5', corTexto: '#4F3F8C' },
  { valor: 'pinho', nome: 'Verde-pinho', cor: '#2F6B57', corClara: '#E1EEE8', corTexto: '#24533F' },
  { valor: 'azul', nome: 'Azul', cor: '#2C6E9E', corClara: '#E0ECF5', corTexto: '#20557C' },
  { valor: 'petroleo', nome: 'Petróleo', cor: '#1D7373', corClara: '#DDF0EF', corTexto: '#155858' },
  { valor: 'terracota', nome: 'Terracota', cor: '#B0503A', corClara: '#F7E6DF', corTexto: '#8A3B29' },
  { valor: 'framboesa', nome: 'Framboesa', cor: '#B2456E', corClara: '#F5E3EA', corTexto: '#8C3355' },
  { valor: 'oliva', nome: 'Oliva', cor: '#5A7329', corClara: '#E9EFDC', corTexto: '#405520' },
  { valor: 'noite', nome: 'Azul-noite', cor: '#3D4A6B', corClara: '#E4E8F1', corTexto: '#2C3756' },
];

export const LETRAS = [
  { valor: 'classica', nome: 'Clássica', descricao: 'Títulos com serifa, finos e elegantes.' },
  { valor: 'moderna', nome: 'Moderna', descricao: 'Títulos sem serifa, mais diretos.' },
  { valor: 'suave', nome: 'Suave', descricao: 'Títulos com serifa redonda, acolhedores.' },
];

export const ESTILO_PREDEFINIDO = 'claro';
export const LETRA_PREDEFINIDA = 'classica';

const valido = (lista, valor, predefinido) => (lista.some((opcao) => opcao.valor === valor) ? valor : predefinido);

/**
 * O aspeto de um site: { estilo, letra, cor, corClara, corTexto }.
 * Sem cor escolhida (ou com uma que já não existe), fica a cor da profissão (modelos/site/profissoes.json).
 */
export function aspetoDe(dados, profissao) {
  const cor = CORES.find((opcao) => opcao.valor === dados?.cor);
  return {
    estilo: valido(ESTILOS, dados?.estilo, ESTILO_PREDEFINIDO),
    letra: valido(LETRAS, dados?.letra, LETRA_PREDEFINIDA),
    cor: cor?.cor ?? profissao.cor,
    corClara: cor?.corClara ?? profissao.corClara,
    corTexto: cor?.corTexto ?? profissao.corTexto,
  };
}
