import { sairDoCurso } from '@/lib/base/bd';
import { redirecionar } from '@/lib/base/vistas';

/**
 * Deixar de receber o guia «Abrir consultório» por email. Chega do botão da página /curso/sair (formulário com o token),
 * do botão «Cancelar subscrição» dos programas de email (List-Unsubscribe-Post, com o token no endereço) ou em JSON ({ t }).
 * É sempre um POST: os programas que abrem as ligações dos emails para as verificar não tiram ninguém.
 */
export async function POST(pedido) {
  const tipo = pedido.headers.get('content-type') ?? '';
  const doEndereco = new URL(pedido.url).searchParams.get('t');
  let corpo = {};
  if (tipo.includes('application/json')) corpo = (await pedido.json().catch(() => null)) ?? {};
  else corpo = Object.fromEntries(await pedido.formData().catch(() => new FormData()));

  sairDoCurso(doEndereco ?? corpo.t);
  if (corpo['List-Unsubscribe'] === 'One-Click') return new Response(null, { status: 200 });
  if (tipo.includes('application/json')) return Response.json({ ok: true });
  return redirecionar('/curso/sair?feito=1');
}
