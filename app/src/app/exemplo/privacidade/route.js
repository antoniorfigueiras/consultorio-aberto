import { clienteDeExemplo, comFaixaDeExemplo } from '@/lib/exemplo';
import { paginasCliente, respostaHtml } from '@/lib/modelo';
import { ligacoesServidor, naoEncontrado } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

export function GET() {
  const cliente = clienteDeExemplo();
  if (!cliente) return naoEncontrado();
  return respostaHtml(comFaixaDeExemplo(paginasCliente(cliente, ligacoesServidor('/exemplo')).privacidade));
}
