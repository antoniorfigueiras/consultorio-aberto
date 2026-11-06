import { enviarConviteDePiloto, novoConviteDePiloto } from '@/lib/publico/piloto';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

// Um convite novo para o piloto (só no painel). { nota }: para mandares à mão, com o nome ou o email de quem o recebe.
// { inscrito }: para quem pediu para entrar, na página de confirmação da lista; vai logo por email.
export async function POST(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  if (corpo?.inscrito != null) {
    const { convite, erro, estado } = await enviarConviteDePiloto(corpo.inscrito, await origemDoPedido());
    if (erro) return Response.json({ ok: false, erro }, { status: estado });
    return Response.json({ ok: true, convite });
  }
  const { convite, erro } = novoConviteDePiloto(corpo?.nota);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  return Response.json({ ok: true, convite });
}
