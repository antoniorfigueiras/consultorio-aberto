import { guiaPorEndereco, paginaDoGuia } from '@/lib/publico/guias';
import { respostaHtml } from '@/lib/sites/modelo';
import { origemPrincipal } from '@/lib/numeros/origens';
import { origemDoPedido } from '@/lib/base/vistas';
import { paginaNaoEncontrada } from '@/lib/publico/naoEncontrada';

export const dynamic = 'force-dynamic';

// Um guia (lib/publico/guias.js), por exemplo /guias/quanto-cobrar-por-consulta-de-psicologia
export async function GET(pedido, { params }) {
  const guia = guiaPorEndereco((await params).guia);
  if (!guia) return paginaNaoEncontrada();
  const de = origemPrincipal({ de: new URL(pedido.url).searchParams.get('de'), referer: pedido.headers.get('referer') });
  return respostaHtml(paginaDoGuia(guia, { origem: await origemDoPedido(), de }));
}
