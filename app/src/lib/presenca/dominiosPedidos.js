// O domínio tratado por nós, nos dados do cliente: dados.dominioPorNos = { dominio, estado, pedidoEm, registadoEm }.
// O cliente pede-o (no /comecar ou na app) e fica 'pedido'; tu registas na OVHcloud, em nome dele, e carregas em "Já
// registei" no painel: fica 'registado' e passa a ser o domínio do site (dados.dominio, que a publicação já usa).
// Custa configPrincipal().precoDominio por ano, somado à entrada e à anuidade (lib/pagamentos/fundadores.js). Só no servidor.
import { atualizarCliente, listarClientes } from '../base/bd';
import { arrumarDominio, erroDoDominio } from './dominio';
import { estadoDoDominio } from './dominioLivre';

export const ESTADOS_DO_DOMINIO = { pedido: 'Por registar', registado: 'Registado' };

/** O domínio já é (ou foi pedido para) o site de outro cliente */
const deOutroCliente = (dominio, id) =>
  listarClientes().some((cliente) => cliente.id !== id && (cliente.dados.dominio === dominio || cliente.dados.dominioPorNos?.dominio === dominio));

/**
 * O cliente pede um domínio. Devolve { dados } (os dados novos, já guardados) ou { erro }. Só com o domínio livre (ou
 * sem resposta do registo: confirma-se ao registar), e só um de cada vez.
 */
export async function pedirDominio(cliente, texto) {
  const dominio = arrumarDominio(texto);
  const erro = erroDoDominio(dominio);
  if (erro) return { erro };
  if (cliente.dados.dominio) return { erro: 'O teu site já tem um domínio próprio.' };
  if (cliente.dados.dominioPorNos) return { erro: `Já pediste o ${cliente.dados.dominioPorNos.dominio}.` };
  if (deOutroCliente(dominio, cliente.id) || (await estadoDoDominio(dominio)) === 'ocupado') return { erro: `O ${dominio} já está registado. Experimenta outro.` };
  const dados = { ...cliente.dados, dominioPorNos: { dominio, estado: 'pedido', pedidoEm: new Date().toISOString(), registadoEm: '' } };
  atualizarCliente(cliente.id, { slug: cliente.slug, dados });
  return { dados };
}

/** O cliente desiste do pedido, enquanto não está registado. Devolve { dados } ou { erro }. */
export function desistirDoDominio(cliente) {
  if (cliente.dados.dominioPorNos?.estado !== 'pedido') return { erro: 'Não há nenhum pedido de domínio por registar.' };
  const { dominioPorNos, ...dados } = cliente.dados;
  atualizarCliente(cliente.id, { slug: cliente.slug, dados });
  return { dados };
}

/**
 * No painel: 'registado' (registaste-o na OVHcloud e apontaste o DNS) passa-o a domínio do site; 'cancelar' tira o pedido
 * (por exemplo, se afinal não estava livre). Devolve { dados } ou { erro }.
 */
export function marcarDominio(cliente, acao) {
  const pedido = cliente.dados.dominioPorNos;
  if (!pedido) return { erro: 'Este cliente não pediu nenhum domínio.' };
  if (acao === 'cancelar') {
    const { dominioPorNos, ...dados } = cliente.dados;
    atualizarCliente(cliente.id, { slug: cliente.slug, dados });
    return { dados };
  }
  if (acao !== 'registado') return { erro: 'Ação desconhecida.' };
  if (pedido.estado === 'registado') return { erro: 'Este domínio já está registado.' };
  if (deOutroCliente(pedido.dominio, cliente.id)) return { erro: `O ${pedido.dominio} já é o domínio de outro cliente.` };
  const dados = { ...cliente.dados, dominio: pedido.dominio, dominioPorNos: { ...pedido, estado: 'registado', registadoEm: new Date().toISOString() } };
  atualizarCliente(cliente.id, { slug: cliente.slug, dados });
  return { dados };
}
