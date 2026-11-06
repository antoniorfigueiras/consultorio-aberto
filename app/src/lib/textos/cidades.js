// «em Braga», mas «no Porto» e «na Maia»: as terras que levam artigo. Corre no browser e no servidor.
// A lista tem as cidades e as vilas mais comuns; uma terra que não esteja aqui fica com «em», que é o mais frequente.

const COM_O = [
  'Porto', 'Funchal', 'Barreiro', 'Seixal', 'Montijo', 'Cartaxo', 'Entroncamento', 'Fundão', 'Sabugal', 'Bombarral', 'Estoril',
  'Porto Santo', 'Cacém', 'Lumiar', 'Pinhal Novo', 'Carregado', 'Laranjeiro', 'Feijó', 'Algueirão', 'Crato', 'Cadaval',
  'Peso da Régua', 'Monte Estoril', 'Monte da Caparica',
];

const COM_A = [
  'Maia', 'Guarda', 'Covilhã', 'Figueira da Foz', 'Horta', 'Amadora', 'Póvoa de Varzim', 'Póvoa de Lanhoso', 'Moita', 'Nazaré',
  'Batalha', 'Lourinhã', 'Trofa', 'Mealhada', 'Lousã', 'Marinha Grande', 'Ribeira Grande', 'Ericeira', 'Parede', 'Amora',
  'Damaia', 'Pontinha', 'Golegã', 'Chamusca', 'Sertã', 'Murtosa', 'Praia da Vitória', 'Calheta', 'Ribeira Brava', 'Ponta do Sol',
  'Madalena', 'Régua', 'Mêda', 'Benedita', 'Costa da Caparica', 'Charneca da Caparica', 'Brandoa', 'Reboleira', 'Baixa da Banheira',
  'Quinta do Conde', 'Senhora da Hora', 'Gafanha da Nazaré', 'Venda Nova', 'Buraca', 'Ramada', 'Portela', 'Sobreda',
];

// Sem acentos nem maiúsculas, para «porto» e «PÓVOA DE VARZIM» também contarem
const chave = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();
const MASCULINAS = new Set(COM_O.map(chave));
const FEMININAS = new Set(COM_A.map(chave));

/** «em Braga», «no Porto», «na Maia» (vazio sem cidade) */
export function emCidade(cidade) {
  const nome = String(cidade ?? '').trim();
  if (!nome) return '';
  if (MASCULINAS.has(chave(nome))) return `no ${nome}`;
  if (FEMININAS.has(chave(nome))) return `na ${nome}`;
  return `em ${nome}`;
}
