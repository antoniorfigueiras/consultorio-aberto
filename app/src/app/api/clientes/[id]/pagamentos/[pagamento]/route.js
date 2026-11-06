import { apagarPagamento, obterCliente, pagamentosDoCliente } from '@/lib/base/bd';
import { estadoDoPagamento } from '@/lib/pagamentos/pagamentos';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// Apagar um pagamento registado por engano
export async function DELETE(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id, pagamento } = await params;
  const cliente = obterCliente(id);
  if (!cliente || !apagarPagamento(cliente.id, pagamento)) return Response.json({ ok: false, erro: 'Pagamento não encontrado.' }, { status: 404 });

  const pagamentos = pagamentosDoCliente(cliente.id);
  return Response.json({ ok: true, pagamentos, estado: estadoDoPagamento(cliente, pagamentos) });
}
