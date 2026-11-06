import { paginaTexto, paginasCliente } from '@/lib/sites/modelo';
import { clienteDaSessao } from '@/lib/acesso/sessao';
import { ligacoesServidor, naoEncontrado } from '@/lib/base/vistas';

const BASE = '/meu/aprovar/site';

// O site do cliente antes de publicado, só para ele (a sessão da app): a página inicial, a privacidade e os textos, para
// ver e aprovar (/meu/aprovar). Nunca fica em cache nem aparece em pesquisas. Os sites publicados vivem noutro sítio.
export async function GET(_pedido, { params }) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoEncontrado();
  const { caminho = [] } = await params;
  const ligacoes = ligacoesServidor(BASE);
  let html = null;
  if (!caminho.length) html = paginasCliente(cliente, ligacoes).index;
  else if (caminho.length === 1 && caminho[0] === 'privacidade') html = paginasCliente(cliente, ligacoes).privacidade;
  else if (caminho.length === 2 && caminho[0] === 'textos') html = paginaTexto(cliente, caminho[1].replace(/\.html$/, ''), ligacoes);
  if (!html) return naoEncontrado();
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex, nofollow' } });
}
