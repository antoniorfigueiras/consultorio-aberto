import { apagarSubscricao, guardarSubscricao } from '@/lib/base/bd';
import { subscricaoValida } from '@/lib/base/notificacoes';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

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
