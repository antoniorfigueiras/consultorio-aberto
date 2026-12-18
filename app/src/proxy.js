import { NextResponse } from 'next/server';
import { GET as ecraEmBreve } from '@/app/em-breve/route';
import { COOKIE_DESBLOQUEADO, paginaFechada, siteFechado } from '@/lib/publico/fechado';

// Antes de cada página: com o site fechado (lib/publico/fechado.js), as páginas do Consultório Aberto mostram o ecrã
// «Em breve», no mesmo endereço, a quem não abriu /desbloquear neste browser. Tudo o resto passa como está.
// O ecrã sai daqui diretamente, e não por uma reescrita para /em-breve: atrás do Caddy, o pedido chega com
// x-forwarded-proto https e o proxy vê-o como https://localhost:…, que não bate com o endereço onde a app escuta. O Next
// tratava a reescrita como um site de fora, tentava ligar-se a si próprio por https e dava erro 500 (18/12/2026).
export function proxy(pedido) {
  const { pathname } = pedido.nextUrl;
  if (!paginaFechada(pathname) || pedido.cookies.get(COOKIE_DESBLOQUEADO)?.value === '1' || !siteFechado()) return NextResponse.next();
  return ecraEmBreve();
}

// Só os endereços que podem ser páginas: sem os ficheiros do Next, a API, os recursos e os ficheiros com extensão
export const config = {
  matcher: ['/((?!_next/|api/|recursos/|.*\\.[A-Za-z0-9]+$).*)'],
};
