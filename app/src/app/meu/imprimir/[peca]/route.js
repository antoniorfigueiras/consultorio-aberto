import { documentoEditado, obterCliente } from '@/lib/base/bd';
import { urlPublico } from '@/lib/base/caminhos';
import { membroDosDocumentos, paginaParaImprimir, pecaEditavel, pecaExiste } from '@/lib/documentos/imprimir';
import { respostaHtml } from '@/lib/sites/modelo';
import { clienteDaSessao, eAdmin } from '@/lib/acesso/sessao';
import { naoEncontrado, origemDoPedido, redirecionar } from '@/lib/base/vistas';

// Documentos, cartões e cartaz para imprimir. O cliente vê os seus; tu, no painel, vês os de qualquer cliente com ?cliente=<id>.
// Nos documentos, aparece a versão que o cliente guardou (lib/documentos/documentos.js), se a tiver; só ele a pode mudar.
export async function GET(pedido, { params }) {
  const { peca } = await params;
  if (!pecaExiste(peca)) return naoEncontrado();

  const url = new URL(pedido.url);
  const idDoPainel = url.searchParams.get('cliente');
  const doPainel = Boolean(idDoPainel) && (await eAdmin());
  const cliente = doPainel ? obterCliente(idDoPainel) : await clienteDaSessao();
  if (!cliente) return redirecionar('/meu/');

  const membro = url.searchParams.get('membro') ?? '';
  const html = await paginaParaImprimir(peca, cliente, {
    origem: urlPublico() || (await origemDoPedido()),
    voltar: doPainel ? `/painel/${cliente.id}` : '/meu/',
    membro,
    edicao: doPainel ? 'painel' : 'app',
    guardado: pecaEditavel(peca) ? documentoEditado(cliente.id, peca, membroDosDocumentos(cliente, membro)) : null,
  });
  return respostaHtml(html);
}
