import { COOKIE_DESBLOQUEADO } from '@/lib/publico/fechado';
import { redirecionar } from '@/lib/base/vistas';

export const dynamic = 'force-dynamic';

// O contrário de /desbloquear: este browser volta a ver o ecrã «Em breve» (para ver o que os outros veem)
export function GET() {
  const resposta = redirecionar('/', 303);
  resposta.cookies.delete(COOKIE_DESBLOQUEADO);
  resposta.headers.set('cache-control', 'no-store');
  return resposta;
}
