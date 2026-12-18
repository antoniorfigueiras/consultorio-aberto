import { COOKIE_DESBLOQUEADO } from '@/lib/publico/fechado';
import { redirecionar } from '@/lib/base/vistas';

export const dynamic = 'force-dynamic';

// Com o site fechado (lib/publico/fechado.js): este browser passa a ver o site todo, durante um ano ou até /bloquear.
// O cookie só diz «desbloqueado»: não identifica ninguém nem dá acesso a nada que não seja público.
export function GET(pedido) {
  const resposta = redirecionar('/', 303);
  resposta.cookies.set(COOKIE_DESBLOQUEADO, '1', {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: true,
    sameSite: 'lax',
    // Atrás do Caddy, o pedido chega à app em http: o https vê-se no cabeçalho
    secure: pedido.headers.get('x-forwarded-proto') === 'https',
  });
  resposta.headers.set('cache-control', 'no-store');
  return resposta;
}
