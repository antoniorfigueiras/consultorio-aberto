import { NextResponse } from 'next/server';
import { COOKIE_DESBLOQUEADO, paginaFechada, siteFechado } from '@/lib/publico/fechado';

// Antes de cada página: com o site fechado (lib/publico/fechado.js), as páginas do Consultório Aberto mostram o ecrã
// «Em breve», no mesmo endereço, a quem não abriu /desbloquear neste browser. Tudo o resto passa como está.
export function proxy(pedido) {
  const { pathname } = pedido.nextUrl;
  if (!paginaFechada(pathname) || pedido.cookies.get(COOKIE_DESBLOQUEADO)?.value === '1' || !siteFechado()) return NextResponse.next();
  return NextResponse.rewrite(new URL('/em-breve', pedido.url));
}

// Só os endereços que podem ser páginas: sem os ficheiros do Next, a API, os recursos e os ficheiros com extensão
export const config = {
  matcher: ['/((?!_next/|api/|recursos/|.*\\.[A-Za-z0-9]+$).*)'],
};
