import { respostaHtml } from '@/lib/sites/modelo';
import { origemPrincipal } from '@/lib/numeros/origens';
import { paginaDasClinicas } from '@/lib/publico/paginaDasClinicas';
import { origemDoPedido } from '@/lib/base/vistas';

export const dynamic = 'force-dynamic';

// A página para clínicas e equipas (lib/publico/paginaDasClinicas.js)
export async function GET(pedido) {
  const de = origemPrincipal({ de: new URL(pedido.url).searchParams.get('de'), referer: pedido.headers.get('referer') });
  return respostaHtml(paginaDasClinicas({ origem: await origemDoPedido(), de }));
}
