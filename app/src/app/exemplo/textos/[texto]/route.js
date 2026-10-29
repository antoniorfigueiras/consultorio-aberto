import { clienteDeExemplo, comFaixaDeExemplo } from '@/lib/exemplo';
import { paginaTexto, respostaHtml } from '@/lib/modelo';
import { ligacoesServidor, naoEncontrado } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

// Um texto do site de exemplo (/exemplo/textos/<texto>.html)
export async function GET(_pedido, { params }) {
  const { texto } = await params;
  const cliente = clienteDeExemplo();
  const html = cliente && paginaTexto(cliente, texto.replace(/\.html$/, ''), ligacoesServidor('/exemplo'));
  return html ? respostaHtml(comFaixaDeExemplo(html)) : naoEncontrado();
}
