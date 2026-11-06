import { obterCliente } from '@/lib/base/bd';
import { paginasCliente, respostaHtml } from '@/lib/sites/modelo';
import { eAdmin } from '@/lib/acesso/sessao';
import { ligacoesServidor, naoEncontrado, redirecionar } from '@/lib/base/vistas';

export async function GET(_pedido, { params }) {
  if (!(await eAdmin())) return redirecionar('/painel/entrar');
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return naoEncontrado();
  return respostaHtml(paginasCliente(cliente, ligacoesServidor(`/pre-visualizar/${cliente.id}`)).privacidade);
}
