import { randomInt } from 'node:crypto';
import { clientePorCodigo, codigoDoCliente, guardarCodigo, listarClientes, origensDosClientes, pagamentosPorCliente } from '../base/bd';
import { configPrincipal, escapar } from '../sites/modelo';
import { paraCentimos } from '../pagamentos/pagamentos';

// Links de convite: cada cliente tem o seu (/?convite=<código>). Por cada colega que entra por ele e paga a entrada,
// os dois têm um desconto na anuidade seguinte (descontoConvite em config.json), que não passa do valor da anuidade.

// Sem 0 e o, nem 1, l e i: o código lê-se e escreve-se sem enganos
const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';

export const valorDoConvite = () => configPrincipal().descontoConvite || '20';

// O código do cliente, criado da primeira vez que é preciso
export function codigoDeConvite(clienteId) {
  const existente = codigoDoCliente(clienteId);
  if (existente) return existente;
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = Array.from({ length: 8 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if (!clientePorCodigo(codigo)) return guardarCodigo(clienteId, codigo);
  }
  throw new Error('Não foi possível criar o código do convite.');
}

// Quem convida, pelo código do link. Só conta quem tem o site publicado.
export function quemConvida(codigo) {
  if (!/^[a-z0-9]{8}$/.test(String(codigo ?? ''))) return null;
  const cliente = clientePorCodigo(codigo);
  return cliente?.estado === 'publicado' ? cliente : null;
}

// A faixa no topo da página principal, para quem chega pelo link de um cliente ({{{conviteHtml}}} em modelos/principal/index.html)
export const conviteHtml = (cliente) =>
  cliente
    ? `<div class="convite"><p class="contentor convite__texto"><strong>${escapar(cliente.dados.nome)} convidou-te.</strong> Se fizeres o teu site connosco, tens ${escapar(valorDoConvite())} € de desconto na primeira anuidade.</p></div>`
    : '';

// "5900" passa a "59" e "5950" a "59,50", como os preços em config.json
const emEuros = (centimos) => (centimos % 100 === 0 ? String(centimos / 100) : (centimos / 100).toFixed(2).replace('.', ','));

const diaDaEntrada = (pagamentos = []) => pagamentos.find((pagamento) => pagamento.tipo === 'entrada')?.dia ?? null;
const diaDaUltimaAnuidade = (pagamentos = []) => pagamentos.filter((pagamento) => pagamento.tipo === 'anuidade').at(-1)?.dia ?? null;

/**
 * Os convites de um cliente e o desconto na próxima anuidade (anuidade: o preço dele, por exemplo "99").
 * Cada colega que entrou pelo convite dele (pagou a entrada) dá um desconto; quem veio por convite tem um na primeira anuidade.
 * Um desconto é para a primeira anuidade registada a partir do dia em que o colega pagou a entrada: depois disso, está gasto.
 */
export function convitesDoCliente(cliente, anuidade) {
  const pagamentos = pagamentosPorCliente();
  const origens = origensDosClientes();
  const clientes = new Map(listarClientes().map((outro) => [outro.id, outro]));
  const dele = pagamentos.get(cliente.id) ?? [];
  const ultimaAnuidade = diaDaUltimaAnuidade(dele);

  const convidados = [...origens]
    .filter(([, origem]) => origem.convidadoPor === cliente.id)
    .map(([id]) => ({ id, nome: clientes.get(id)?.dados.nome ?? '', estado: clientes.get(id)?.estado ?? '', entradaEm: diaDaEntrada(pagamentos.get(id)) }));
  const porGastar = convidados.filter((convidado) => convidado.entradaEm && (!ultimaAnuidade || convidado.entradaEm >= ultimaAnuidade)).length;

  const convidou = clientes.get(origens.get(cliente.id)?.convidadoPor) ?? null;
  const doProprio = convidou && !ultimaAnuidade ? 1 : 0;

  const base = paraCentimos(anuidade) ?? 0;
  const descontoCentimos = Math.min(base, (porGastar + doProprio) * (paraCentimos(valorDoConvite()) ?? 0));
  return {
    convidadoPor: convidou && { id: convidou.id, nome: convidou.dados.nome },
    convidados,
    entraram: convidados.filter((convidado) => convidado.entradaEm).length,
    descontoCentimos,
    anuidadeComDesconto: emEuros(base - descontoCentimos),
  };
}
