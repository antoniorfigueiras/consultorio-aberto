import { fundadoresHtml } from '@/lib/fundadores';
import { paginaPrincipal, respostaHtml } from '@/lib/modelo';

export const dynamic = 'force-dynamic';

export function GET() {
  return respostaHtml(paginaPrincipal('index', { fundadoresHtml: fundadoresHtml() }));
}
