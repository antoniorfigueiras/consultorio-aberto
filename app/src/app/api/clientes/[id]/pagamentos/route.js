import { obterCliente, pagamentosDoCliente, registarPagamento } from '@/lib/base/bd';
import { estadoDoPagamento, normalizarPagamento } from '@/lib/pagamentos/pagamentos';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// Registar um pagamento do cliente (a fatura faz-se no programa de faturação)
export async function POST(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

  const { pagamento, erros } = normalizarPagamento(await pedido.json().catch(() => null));
  if (erros) return Response.json({ ok: false, erro: 'Há campos por corrigir.', erros }, { status: 400 });

  registarPagamento(cliente.id, pagamento);
  const pagamentos = pagamentosDoCliente(cliente.id);
  return Response.json({ ok: true, pagamentos, estado: estadoDoPagamento(cliente, pagamentos) });
}
