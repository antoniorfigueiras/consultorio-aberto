import { paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';

export const dynamic = 'force-dynamic';

export function GET() {
  return respostaHtml(paginaPrincipal('acordo-dados'));
}
