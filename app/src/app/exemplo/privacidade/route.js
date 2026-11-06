import { clienteDeExemplo, comFaixaDeExemplo } from '@/lib/sites/exemplo';
import { paginasCliente, respostaHtml } from '@/lib/sites/modelo';
import { ligacoesServidor, naoEncontrado } from '@/lib/base/vistas';

export const dynamic = 'force-dynamic';

export function GET() {
  const cliente = clienteDeExemplo();
  if (!cliente) return naoEncontrado();
  return respostaHtml(comFaixaDeExemplo(paginasCliente(cliente, ligacoesServidor('/exemplo')).privacidade));
}
