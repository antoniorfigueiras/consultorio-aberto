import { obterClientePorSlug } from '@/lib/bd';
import { configPrincipal, paginasCliente, respostaHtml } from '@/lib/modelo';
import { ligacoesServidor, naoEncontrado } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

export function GET() {
  const cliente = obterClientePorSlug(configPrincipal().exemplo);
  if (!cliente) return naoEncontrado();
  return respostaHtml(paginasCliente(cliente, ligacoesServidor('/exemplo')).privacidade);
}
