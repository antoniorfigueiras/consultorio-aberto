// O serviço de pagamentos (Eupago, eupago.pt): as referências Multibanco e os pedidos MB Way. Só no servidor.
// Liga-se com EUPAGO_CHAVE (a chave da API do canal, no backoffice: Canais → Listagem de Canais) e EUPAGO_URL (o
// endereço da API: https://sandbox.eupago.pt para testes, https://clientes.eupago.pt a sério). Sem a chave, a app não
// mostra estes pagamentos (fica a transferência). A documentação: docs.eupago.pt (pesquisa/13, ponto 3).
import { timingSafeEqual } from 'node:crypto';

const ESPERA = 15_000;

export const eupagoLigado = () => Boolean(process.env.EUPAGO_CHAVE);
const chave = () => process.env.EUPAGO_CHAVE ?? '';
const base = () => (process.env.EUPAGO_URL || 'https://sandbox.eupago.pt').replace(/\/+$/, '');

async function pedir(caminho, corpo) {
  const resposta = await fetch(`${base()}${caminho}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', authorization: `ApiKey ${chave()}` },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(ESPERA),
  });
  const json = await resposta.json().catch(() => null);
  return { estado: resposta.status, json };
}

const emEuros = (centimos) => Math.round(centimos) / 100;

/**
 * Uma referência Multibanco para um valor, só para um pagamento. Devolve { entidade, referencia } ou lança um erro com a
 * resposta da Eupago.
 */
export async function referenciaMultibanco({ identificador, valorCentimos }) {
  const { json } = await pedir('/clientes/rest_api/multibanco/create', { chave: chave(), valor: emEuros(valorCentimos), id: identificador, per_dup: 0 });
  if (!json?.sucesso || !json.referencia || !json.entidade) throw new Error(json?.resposta || 'A Eupago não criou a referência.');
  return { entidade: String(json.entidade), referencia: String(json.referencia) };
}

/**
 * Um pedido MB Way para o telemóvel do cliente (9 algarismos, de Portugal): chega à app MB Way dele, que tem 5 minutos
 * para o aprovar. Devolve { referencia, transacao } ou lança um erro.
 */
export async function pedidoMbway({ identificador, valorCentimos, telemovel }) {
  const { json } = await pedir('/api/v1.02/mbway/create', {
    payment: { identifier: identificador, amount: { value: emEuros(valorCentimos), currency: 'EUR' }, customerPhone: telemovel, countryCode: '+351' },
  });
  if (json?.transactionStatus !== 'Success') throw new Error(json?.text || 'A Eupago não enviou o pedido MB Way.');
  return { referencia: String(json.reference ?? ''), transacao: String(json.transactionID ?? '') };
}

/**
 * O aviso de pagamento da Eupago (Webhooks 1.0, configurado no canal: "Receber notificação para um URL") é verdadeiro
 * se trouxer a nossa chave da API (chave_api): a documentação não traz outra forma de o confirmar.
 */
export function avisoDaEupago(parametros) {
  const recebida = Buffer.from(String(parametros.chave_api ?? ''));
  const nossa = Buffer.from(chave());
  return nossa.length > 0 && recebida.length === nossa.length && timingSafeEqual(recebida, nossa);
}

// Os telemóveis de Portugal: 9 algarismos, a começar por 9 (com ou sem o 351 à frente)
export function telemovelPortugues(texto) {
  const algarismos = String(texto ?? '').replace(/\D/g, '').replace(/^(00)?351(?=9\d{8}$)/, '');
  return /^9\d{8}$/.test(algarismos) ? algarismos : '';
}
