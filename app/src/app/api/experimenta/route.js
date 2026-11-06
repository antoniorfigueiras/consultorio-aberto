import { propostasDaExperiencia } from '@/lib/publico/experimenta';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';

// As três propostas da secção "Experimenta" da página principal (lib/publico/experimenta.js), em HTML, para o nome que se está a
// escrever. GET ?nome=Joana%20Silva&ronda=0&escolhida=0. Pede-se a cada nome (com uma pausa entre teclas) e a cada
// "Outras três".
export async function GET(pedido) {
  const espera = excedeLimite('experimenta', pedido, 300, 10 * 60);
  if (espera) return demasiadosPedidos(espera);
  const parametros = new URL(pedido.url).searchParams;
  const html = propostasDaExperiencia(parametros.get('nome') ?? '', parametros.get('ronda') ?? 0, Math.min(2, Math.max(0, Number(parametros.get('escolhida')) || 0)));
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
