// A etapa de cada pedido, do pedido ao site publicado: o estado do cliente (por_rever, publicado, exemplo) e, enquanto
// não está publicado, a aprovação (dados.aprovacao, lib/pagamentos/aprovacao.js). Corre no browser e no servidor.
//   por_rever → enviado (ao cliente, para aprovar) ⇄ alteracoes (pedidas pelo cliente) → aprovado (por pagar) → publicado
export const NOMES_DAS_ETAPAS = {
  por_rever: 'Por rever',
  enviado: 'Com o cliente',
  alteracoes: 'Alterações pedidas',
  aprovado: 'Aprovado, por publicar',
  publicado: 'Publicado',
  exemplo: 'Exemplo',
};

export function etapaDoPedido(cliente) {
  if (cliente?.estado !== 'por_rever') return cliente?.estado ?? 'por_rever';
  const estado = cliente.dados?.aprovacao?.estado;
  return ['enviado', 'alteracoes', 'aprovado'].includes(estado) ? estado : 'por_rever';
}

// O que espera por ti (o painel conta-os como "por rever"): os pedidos novos e os que voltaram com alterações
export const esperaPorTi = (cliente) => ['por_rever', 'alteracoes'].includes(etapaDoPedido(cliente));
