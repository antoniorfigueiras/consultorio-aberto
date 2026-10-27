import { obterCliente } from '@/lib/bd';
import { paginasCliente, respostaHtml } from '@/lib/modelo';
import { eAdmin } from '@/lib/sessao';
import { ligacoesServidor, naoEncontrado } from '@/lib/vistas';

export async function GET(pedido, { params }) {
  if (!(await eAdmin())) return Response.redirect(new URL('/painel/entrar', pedido.url), 303);
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return naoEncontrado();
  return respostaHtml(paginasCliente(cliente, ligacoesServidor(`/pre-visualizar/${cliente.id}`)).privacidade);
}
