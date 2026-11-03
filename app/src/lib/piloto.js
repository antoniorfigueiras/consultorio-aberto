import { randomInt } from 'node:crypto';
import { convitePiloto, criarConvitePiloto } from './bd';
import { diaPorExtenso } from './disponibilidade';
import { fimDoPrecoDeLancamento, preLancamento } from './lancamento';
import { configPrincipal } from './modelo';

// O piloto (decidido a 3/11/2026): antes de abrirmos, 3 a 5 psicólogos da lista fazem o site sem pagar, em troca da
// opinião deles, para a app ser testada por pessoas reais antes de haver vendas. Cada um recebe um convite
// (/comecar?piloto=<código>) que serve para um pedido. O site fica grátis até ao fim do preço de lançamento; para ficar
// com ele, a pessoa passa a fundador, já com a atividade aberta. O pedido fica com "piloto": "sim" (lib/campos.js), e
// os pagamentos não o contam como "a cobrar" enquanto não houver nenhum (lib/pagamentos.js).

const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';
const TAMANHO = 10;
export const MAXIMO_NOTA_PILOTO = 80;

// O convite, se o código existir e ainda não tiver sido usado. Só antes de abrir: depois, o /comecar é para todos.
export function conviteDePilotoLivre(codigo) {
  if (!preLancamento() || !new RegExp(`^[a-z0-9]{${TAMANHO}}$`).test(String(codigo ?? ''))) return null;
  const convite = convitePiloto(codigo);
  return convite && convite.clienteId === null ? convite : null;
}

// Cria um convite. nota: para quem é (o nome ou o email), só para o painel. Devolve { convite } ou { erro }.
export function novoConviteDePiloto(nota) {
  const limpa = String(nota ?? '').replace(/\s+/g, ' ').trim();
  if (!limpa) return { erro: 'Escreve para quem é o convite: o nome ou o email.' };
  if (limpa.length > MAXIMO_NOTA_PILOTO) return { erro: `Escreve até ${MAXIMO_NOTA_PILOTO} caracteres.` };
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = Array.from({ length: TAMANHO }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if (!convitePiloto(codigo)) return { convite: criarConvitePiloto(codigo, limpa) };
  }
  throw new Error('Não foi possível criar o convite do piloto.');
}

// Até quando o site do piloto é grátis: "até 20 de maio de 2027" depois de abrirmos, ou "até 30 dias depois do
// lançamento" enquanto não há data (dataDoLancamento em config.json)
export function ateQuandoEGratis() {
  const fim = fimDoPrecoDeLancamento();
  if (fim) return `até ${diaPorExtenso(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
  return `até ${Number(configPrincipal().diasPrecoLancamento) || 30} dias depois do lançamento`;
}

// A mensagem pronta para mandar com o convite, do ola@ ou do Instagram do projeto
export const mensagemDoPiloto = (ligacao) =>
  [
    'Olá! Estás na lista do Consultório Aberto e, antes de abrirmos, estamos a convidar uns poucos psicólogos para um piloto: fazemos o teu site sem pagares nada e, em troca, pedimos-te a tua opinião sincera.',
    `O site fica grátis ${ateQuandoEGratis()}, sem compromisso. Se depois quiseres ficar com ele, passas a fundador, com um preço só para os primeiros. Se não, não pagas nada e enviamos-te os ficheiros do site.`,
    `Este link é só teu e serve para um pedido: ${ligacao}`,
  ].join('\n\n');
