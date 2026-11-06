import { ocupadasParaOBrowser } from '@/lib/sites/aspetoDoSite';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';

// As identidades que os sites existentes já usam, para as propostas do /comecar não repetirem um site da mesma cidade
// (lib/sites/identidade/unicidade.js). GET ?cidade=Braga devolve [{ identidade: { familia, matiz, estrategia,
// intensidade, variantes: { inicio } }, cidade }]: só o aspeto, sem nomes, e a cidade só quando é a pedida.
export async function GET(pedido) {
  const espera = excedeLimite('identidades-ocupadas', pedido, 60, 10 * 60);
  if (espera) return demasiadosPedidos(espera);
  const cidade = String(new URL(pedido.url).searchParams.get('cidade') ?? '').slice(0, 60);
  return Response.json(ocupadasParaOBrowser(cidade), { headers: { 'cache-control': 'no-store' } });
}
