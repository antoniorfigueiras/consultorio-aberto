import { obterCliente } from '@/lib/base/bd';
import { paginaTexto, respostaHtml } from '@/lib/sites/modelo';
import { eAdmin } from '@/lib/acesso/sessao';
import { ligacoesServidor, naoEncontrado, redirecionar } from '@/lib/base/vistas';

// Um texto do cliente, na pré-visualização do painel
export async function GET(_pedido, { params }) {
  if (!(await eAdmin())) return redirecionar('/painel/entrar');
  const { id, texto } = await params;
  const cliente = obterCliente(id);
  const html = cliente && paginaTexto(cliente, texto.replace(/\.html$/, ''), ligacoesServidor(`/pre-visualizar/${cliente.id}`));
  return html ? respostaHtml(html) : naoEncontrado();
}
