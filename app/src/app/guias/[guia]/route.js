import { guiaPorEndereco, paginaDoGuia } from '@/lib/guias';
import { respostaHtml } from '@/lib/modelo';
import { origemPrincipal } from '@/lib/origens';
import { naoEncontrado, origemDoPedido } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

// Um guia para psicólogos (lib/guias.js), por exemplo /guias/quanto-cobrar-por-consulta-de-psicologia
export async function GET(pedido, { params }) {
  const guia = guiaPorEndereco((await params).guia);
  if (!guia) return naoEncontrado();
  const de = origemPrincipal({ de: new URL(pedido.url).searchParams.get('de'), referer: pedido.headers.get('referer') });
  return respostaHtml(paginaDoGuia(guia, { origem: await origemDoPedido(), de }));
}
