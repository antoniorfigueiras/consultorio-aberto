import { obterCliente } from '@/lib/bd';
import { urlPublico } from '@/lib/caminhos';
import { paginaParaImprimir, pecaExiste } from '@/lib/imprimir';
import { respostaHtml } from '@/lib/modelo';
import { clienteDaSessao, eAdmin } from '@/lib/sessao';
import { naoEncontrado, origemDoPedido, redirecionar } from '@/lib/vistas';

// Documentos, cartões e cartaz para imprimir. O cliente vê os seus; tu, no painel, vês os de qualquer cliente com ?cliente=<id>.
export async function GET(pedido, { params }) {
  const { peca } = await params;
  if (!pecaExiste(peca)) return naoEncontrado();

  const url = new URL(pedido.url);
  const idDoPainel = url.searchParams.get('cliente');
  const doPainel = Boolean(idDoPainel) && (await eAdmin());
  const cliente = doPainel ? obterCliente(idDoPainel) : await clienteDaSessao();
  if (!cliente) return redirecionar('/meu/');

  const html = await paginaParaImprimir(peca, cliente, {
    origem: urlPublico() || (await origemDoPedido()),
    voltar: doPainel ? `/painel/${cliente.id}` : '/meu/',
    membro: url.searchParams.get('membro') ?? '',
  });
  return respostaHtml(html);
}
