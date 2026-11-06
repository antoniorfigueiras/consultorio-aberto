import { paginaDosGuias } from '@/lib/publico/guias';
import { respostaHtml } from '@/lib/sites/modelo';
import { origemPrincipal } from '@/lib/numeros/origens';
import { origemDoPedido } from '@/lib/base/vistas';

export const dynamic = 'force-dynamic';

// A lista dos guias (lib/publico/guias.js)
export async function GET(pedido) {
  const de = origemPrincipal({ de: new URL(pedido.url).searchParams.get('de'), referer: pedido.headers.get('referer') });
  return respostaHtml(paginaDosGuias({ origem: await origemDoPedido(), de }));
}
