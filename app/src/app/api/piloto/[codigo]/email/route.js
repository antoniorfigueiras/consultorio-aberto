import { enviarEmailDoPiloto } from '@/lib/publico/piloto';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

// Envia a um cliente do piloto o email que pede a opinião ({ tipo: 'opiniao' }). Com o piloto pago, já não há o do fim
// do piloto: { tipo: 'fim' } dá 400, como qualquer outro
export async function POST(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { codigo } = await params;
  const corpo = await pedido.json().catch(() => null);
  const { convite, erro, estado } = await enviarEmailDoPiloto(codigo, String(corpo?.tipo ?? ''), await origemDoPedido());
  if (erro) return Response.json({ ok: false, erro }, { status: estado });
  return Response.json({ ok: true, convite });
}
