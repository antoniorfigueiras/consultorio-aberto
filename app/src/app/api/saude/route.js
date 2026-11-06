import { constants } from 'node:fs';
import { access, statfs } from 'node:fs/promises';
import { baseDeDadosResponde } from '@/lib/base/bd';
import { DADOS, urlPublico } from '@/lib/base/caminhos';
import { horasDesdeAUltimaCopia } from '@/lib/base/copias';

export const dynamic = 'force-dynamic';

// Abaixo disto, a base de dados, as fotografias e os sites podem deixar de caber
const ESPACO_MINIMO_MB = 500;

/**
 * Para um serviço de alertas (por exemplo, o UptimeRobot) consultar de 5 em 5 minutos: responde 200 com "ok": true
 * se está tudo bem, e 503 se a base de dados, a escrita ou o espaço em disco falharem. Não mostra dados de ninguém.
 * A idade da última cópia de segurança vai só como informação: o painel já avisa quando passa de 36 horas.
 */
export async function GET() {
  const estado = {};
  try {
    estado.baseDeDados = baseDeDadosResponde() ? 'ok' : 'falhou';
  } catch {
    estado.baseDeDados = 'falhou';
  }
  estado.escrita = await access(DADOS, constants.W_OK).then(() => 'ok', () => 'falhou');
  try {
    const disco = await statfs(DADOS);
    estado.espacoLivreMB = Math.floor((disco.bavail * disco.bsize) / 1024 / 1024);
  } catch {
    estado.espacoLivreMB = null;
  }
  if (urlPublico()) {
    const horas = await horasDesdeAUltimaCopia();
    estado.ultimaCopiaHoras = horas === null ? null : Math.round(horas);
  }

  const ok = estado.baseDeDados === 'ok' && estado.escrita === 'ok' && estado.espacoLivreMB !== null && estado.espacoLivreMB >= ESPACO_MINIMO_MB;
  return Response.json({ ok, ...estado }, { status: ok ? 200 : 503, headers: { 'cache-control': 'no-store' } });
}
