import { obterCliente } from '@/lib/bd';
import { paginasCliente, respostaHtml } from '@/lib/modelo';
import { eAdmin } from '@/lib/sessao';
import { ligacoesServidor, naoEncontrado, redirecionar } from '@/lib/vistas';

export async function GET(_pedido, { params }) {
  if (!(await eAdmin())) return redirecionar('/painel/entrar');
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return naoEncontrado();
  return respostaHtml(paginasCliente(cliente, ligacoesServidor(`/pre-visualizar/${cliente.id}`)).privacidade);
}
