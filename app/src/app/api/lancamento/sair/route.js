import { sairDaLista } from '@/lib/base/bd';
import { redirecionar } from '@/lib/base/vistas';

/**
 * Sair da lista de lançamento. Chega de três sítios:
 * - o botão da página /lancamento/sair (formulário com o token): volta para lá, com a confirmação;
 * - o botão "Cancelar subscrição" dos programas de email (List-Unsubscribe-Post), com o token no endereço;
 * - um pedido em JSON ({ t }).
 * É sempre um POST: os programas que abrem os links dos emails para os verificar não tiram ninguém da lista.
 */
export async function POST(pedido) {
  const tipo = pedido.headers.get('content-type') ?? '';
  const doEndereco = new URL(pedido.url).searchParams.get('t');
  let corpo = {};
  if (tipo.includes('application/json')) corpo = (await pedido.json().catch(() => null)) ?? {};
  else corpo = Object.fromEntries(await pedido.formData().catch(() => new FormData()));

  sairDaLista(doEndereco ?? corpo.t);
  if (corpo['List-Unsubscribe'] === 'One-Click') return new Response(null, { status: 200 });
  if (tipo.includes('application/json')) return Response.json({ ok: true });
  return redirecionar('/lancamento/sair?feito=1');
}
