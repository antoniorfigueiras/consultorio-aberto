import { apagarSubscricao, guardarSubscricao } from '@/lib/bd';
import { eAdmin, naoAutorizado } from '@/lib/sessao';

// A subscrição vem do browser (pushManager.subscribe): o endereço do serviço de notificações e as duas chaves
const subscricaoValida = (corpo) =>
  typeof corpo?.endpoint === 'string' &&
  corpo.endpoint.length <= 1000 &&
  /^https:\/\/\S+$/.test(corpo.endpoint) &&
  typeof corpo.keys?.p256dh === 'string' &&
  typeof corpo.keys?.auth === 'string';

// Ativar as notificações neste aparelho
export async function POST(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  if (!subscricaoValida(corpo)) return Response.json({ ok: false, erro: 'Pedido inválido.' }, { status: 400 });
  guardarSubscricao({ endpoint: corpo.endpoint, keys: { p256dh: corpo.keys.p256dh, auth: corpo.keys.auth } });
  return Response.json({ ok: true });
}

// Desativar neste aparelho
export async function DELETE(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  if (typeof corpo?.endpoint === 'string') apagarSubscricao(corpo.endpoint);
  return Response.json({ ok: true });
}
