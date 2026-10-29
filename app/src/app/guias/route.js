import { paginaDosGuias } from '@/lib/guias';
import { respostaHtml } from '@/lib/modelo';
import { origemPrincipal } from '@/lib/origens';
import { origemDoPedido } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

// A lista dos guias para psicólogos (lib/guias.js)
export async function GET(pedido) {
  const de = origemPrincipal({ de: new URL(pedido.url).searchParams.get('de'), referer: pedido.headers.get('referer') });
  return respostaHtml(paginaDosGuias({ origem: await origemDoPedido(), de }));
}
