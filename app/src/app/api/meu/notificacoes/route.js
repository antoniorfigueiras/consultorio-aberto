import { apagarSubscricaoCliente, guardarSubscricaoCliente } from '@/lib/base/bd';
import { subscricaoValida } from '@/lib/base/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// O cliente ativa as notificações da app "O meu consultório" neste aparelho (as horas pedidas, o lembrete da semana e os avisos)
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  if (!subscricaoValida(corpo)) return Response.json({ ok: false, erro: 'Pedido inválido.' }, { status: 400 });
  guardarSubscricaoCliente(cliente.id, { endpoint: corpo.endpoint, keys: { p256dh: corpo.keys.p256dh, auth: corpo.keys.auth } });
  return Response.json({ ok: true });
}

// Desativar neste aparelho
export async function DELETE(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  if (typeof corpo?.endpoint === 'string') apagarSubscricaoCliente(corpo.endpoint);
  return Response.json({ ok: true });
}
