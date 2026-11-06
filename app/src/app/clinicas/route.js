import { respostaHtml } from '@/lib/modelo';
import { origemPrincipal } from '@/lib/origens';
import { paginaDasClinicas } from '@/lib/paginaDasClinicas';
import { origemDoPedido } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

// A página para clínicas e equipas (lib/paginaDasClinicas.js)
export async function GET(pedido) {
  const de = origemPrincipal({ de: new URL(pedido.url).searchParams.get('de'), referer: pedido.headers.get('referer') });
  return respostaHtml(paginaDasClinicas({ origem: await origemDoPedido(), de }));
}
