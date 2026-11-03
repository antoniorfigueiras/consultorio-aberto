import { novoConviteDePiloto } from '@/lib/piloto';
import { eAdmin, naoAutorizado } from '@/lib/sessao';

// Um convite novo para o piloto (só no painel): { nota } com o nome ou o email de quem o recebe
export async function POST(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  const { convite, erro } = novoConviteDePiloto(corpo?.nota);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  return Response.json({ ok: true, convite });
}
