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

// O tom de um logótipo, a partir dos pixéis (RGBA, quatro valores por pixel): 'escuro' se boa parte do desenho (30%)
// mal se vê no cabeçalho do estilo escuro (abaixo de 3:1), 'claro' se é branco ou quase (abaixo de 1,5:1 no cabeçalho
// dos estilos claros), e '' se se vê nos dois, ou se não tem transparência (traz o fundo dele). Quando o fundo é do mesmo
// tom, o site põe o logótipo numa placa da cor do texto. Mede-se ao guardar o logótipo (lib/fotografias.js) e, na
// pré-visualização do /comecar, no browser.
const LUZ_DO_TOPO_ESCURO = 0.012; // #151C2E
const LUZ_DO_TOPO_CLARO = 0.93; // #FAF7F2

export function tomDoLogotipo(pixeis) {
  const linear = (valor) => (valor <= 10 ? valor / 255 / 12.92 : ((valor / 255 + 0.055) / 1.055) ** 2.4);
  const contraste = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  let desenhados = 0;
  let transparentes = 0;
  let escuros = 0;
  let claros = 0;
  for (let i = 0; i < pixeis.length; i += 4) {
    if (pixeis[i + 3] < 242) transparentes++;
    if (pixeis[i + 3] < 128) continue;
    desenhados++;
    const luz = 0.2126 * linear(pixeis[i]) + 0.7152 * linear(pixeis[i + 1]) + 0.0722 * linear(pixeis[i + 2]);
    if (contraste(luz, LUZ_DO_TOPO_ESCURO) < 3) escuros++;
    if (contraste(luz, LUZ_DO_TOPO_CLARO) < 1.5) claros++;
  }
  if (!desenhados || transparentes < pixeis.length / 4 / 20) return '';
  if (escuros >= desenhados * 0.3) return 'escuro';
  if (claros >= desenhados * 0.3) return 'claro';
  return '';
}
