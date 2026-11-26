// Os pagamentos pela app, depois de o cliente aprovar o site (lib/pagamentos/aprovacao.js): a entrada por referência Multibanco ou
// por MB Way, pelo serviço de pagamentos (lib/pagamentos/eupago.js). A transferência continua à parte (o IBAN do config.json).
// Cada pedido fica em cobrancas (lib/base/bd.js); quando a Eupago avisa que foi pago, o pagamento regista-se em pagamentos,
// como se o marcasses no painel, e recebes uma notificação para publicar o site.
import { randomBytes } from 'node:crypto';
import { cobrancaPorIdentificador, cobrancasDoCliente, criarCobranca, marcarCobrancaPaga, obterCliente, pagamentosDoCliente, registarPagamento } from '../base/bd';
import { agoraEmLisboa } from '../agenda/disponibilidade';
import { avisoDaEupago, eupagoLigado, pedidoMbway, referenciaMultibanco, telemovelPortugues } from './eupago';
import { fundadorDoCliente, precosDoCliente } from './fundadores';
import { euros, paraCentimos } from './pagamentos';

export const METODOS = { multibanco: 'referência Multibanco', mbway: 'MB Way' };

/**
 * A entrada a pagar agora ({ tipo, valorCentimos }): com o site aprovado e por publicar, e sem pagamento da entrada. Também
 * no piloto, que é pago a preço de fundador (lib/publico/piloto.js)
 */
export function entradaPorPagar(cliente) {
  if (cliente.estado !== 'por_rever' || cliente.dados.aprovacao?.estado !== 'aprovado') return null;
  if (pagamentosDoCliente(cliente.id).some((pagamento) => pagamento.tipo === 'entrada')) return null;
  const valorCentimos = paraCentimos(precosDoCliente(fundadorDoCliente(cliente.id), cliente).entrada);
  return valorCentimos ? { tipo: 'entrada', valorCentimos } : null;
}

// O nosso identificador de cada pedido, que vai para a Eupago e volta no aviso (curto, sem dados do cliente)
const novoIdentificador = (cliente) => `ca${cliente.id}-${randomBytes(6).toString('hex')}`;

/**
 * O cliente pede para pagar a entrada: { metodo: 'multibanco' } dá a entidade e a referência (a mesma, enquanto não
 * for paga); { metodo: 'mbway', telemovel } envia o pedido para a app MB Way dele. Devolve { cobranca } ou { erro, estado }.
 */
export async function pagar(cliente, { metodo, telemovel } = {}) {
  if (!eupagoLigado()) return { erro: 'Os pagamentos por referência e por MB Way ainda não estão ligados. Paga por transferência.', estado: 503 };
  const devido = entradaPorPagar(cliente);
  if (!devido) return { erro: 'Não há nada por pagar agora.', estado: 409 };

  if (metodo === 'multibanco') {
    const existente = cobrancasDoCliente(cliente.id).find(
      (cobranca) => cobranca.metodo === 'multibanco' && cobranca.estado === 'pendente' && cobranca.tipo === devido.tipo && cobranca.valorCentimos === devido.valorCentimos,
    );
    if (existente) return { cobranca: existente };
    const identificador = novoIdentificador(cliente);
    try {
      const { entidade, referencia } = await referenciaMultibanco({ identificador, valorCentimos: devido.valorCentimos });
      return { cobranca: criarCobranca(cliente.id, { identificador, metodo, ...devido, entidade, referencia }) };
    } catch (erro) {
      console.error(`Eupago, referência Multibanco: ${erro.message}`);
      return { erro: 'Não foi possível criar a referência. Tenta daqui a pouco, ou paga por transferência.', estado: 502 };
    }
  }

  if (metodo === 'mbway') {
    const numero = telemovelPortugues(telemovel);
    if (!numero) return { erro: 'Escreve o número do telemóvel com o MB Way (9 algarismos).', estado: 400 };
    const identificador = novoIdentificador(cliente);
    try {
      const { referencia, transacao } = await pedidoMbway({ identificador, valorCentimos: devido.valorCentimos, telemovel: numero });
      return { cobranca: criarCobranca(cliente.id, { identificador, metodo, ...devido, referencia, transacao }) };
    } catch (erro) {
      console.error(`Eupago, MB Way: ${erro.message}`);
      return { erro: 'Não foi possível enviar o pedido MB Way. Confirma o número e tenta outra vez.', estado: 502 };
    }
  }

  return { erro: 'Escolhe como pagar.', estado: 400 };
}

/** Um pedido de pagamento do cliente, pelo identificador (só os dele) */
export function cobrancaDoCliente(cliente, identificador) {
  const cobranca = cobrancaPorIdentificador(identificador ?? '');
  return cobranca?.clienteId === cliente.id ? cobranca : null;
}

/** O que o browser vê de um pedido */
export const cobrancaParaOBrowser = (cobranca) =>
  cobranca && { id: cobranca.identificador, metodo: cobranca.metodo, valor: euros(cobranca.valorCentimos), entidade: cobranca.entidade, referencia: cobranca.referencia, estado: cobranca.estado, pagoEm: cobranca.pagoEm ?? '' };

/**
 * O aviso de pagamento da Eupago: confirma que vem dela (a chave), encontra o pedido pelo nosso identificador, com a
 * mesma referência e o mesmo valor, e regista o pagamento uma vez só. Devolve { estado (HTTP), notificacao? }.
 */
export function avisoDePagamento(parametros) {
  if (!avisoDaEupago(parametros)) return { estado: 403 };
  const cobranca = cobrancaPorIdentificador(parametros.identificador ?? '');
  if (!cobranca) return { estado: 200 };
  const referencia = String(parametros.referencia ?? '');
  const valorCentimos = Math.round(Number(String(parametros.valor ?? '').replace(',', '.')) * 100);
  if ((cobranca.referencia && referencia && referencia !== cobranca.referencia) || !(Math.abs(valorCentimos - cobranca.valorCentimos) <= 1)) {
    console.error(`Eupago: um aviso de pagamento que não bate certo com o pedido ${cobranca.identificador}`);
    return { estado: 200 };
  }
  if (!marcarCobrancaPaga(cobranca.identificador)) return { estado: 200 };
  const nome = obterCliente(cobranca.clienteId)?.dados.nome ?? 'Um cliente';
  // Se o cliente gerou uma referência e pagou por MB Way (ou vice-versa) e acabou por pagar as duas, não regista duas
  // entradas: avisa-te para confirmares e devolveres o valor repetido
  const jaTemEntrada = cobranca.tipo === 'entrada' && pagamentosDoCliente(cobranca.clienteId).some((pagamento) => pagamento.tipo === 'entrada');
  if (jaTemEntrada) {
    console.error(`Eupago: pagamento duplicado da entrada do cliente ${cobranca.clienteId} (${cobranca.identificador})`);
    return {
      estado: 200,
      notificacao: {
        titulo: 'Pagamento duplicado',
        texto: `${nome} pagou outra vez a entrada (${euros(cobranca.valorCentimos)}) por ${METODOS[cobranca.metodo]}. Confirma e devolve.`,
        url: `/painel/${cobranca.clienteId}`,
        tag: `pagamento-duplicado-${cobranca.clienteId}`,
      },
    };
  }
  registarPagamento(cobranca.clienteId, {
    dia: agoraEmLisboa().dia,
    tipo: cobranca.tipo,
    valorCentimos: cobranca.valorCentimos,
    nota: `Por ${METODOS[cobranca.metodo]} (Eupago${cobranca.referencia ? `, referência ${cobranca.referencia}` : ''})`,
  });
  return {
    estado: 200,
    notificacao: {
      titulo: 'Pagamento recebido',
      texto: `${nome} pagou a ${cobranca.tipo} (${euros(cobranca.valorCentimos)}) por ${METODOS[cobranca.metodo]}. Já podes publicar o site.`,
      url: `/painel/${cobranca.clienteId}`,
      tag: `pagamento-${cobranca.clienteId}`,
    },
  };
}
