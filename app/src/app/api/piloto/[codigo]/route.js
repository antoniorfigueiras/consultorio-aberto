import { apagarConvitePiloto } from '@/lib/base/bd';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// Apaga um convite do piloto que ainda não foi usado (os usados ficam, para saberes quem entrou por eles)
export async function DELETE(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { codigo } = await params;
  if (!apagarConvitePiloto(codigo)) return Response.json({ ok: false, erro: 'Este convite já foi usado ou não existe.' }, { status: 404 });
  return Response.json({ ok: true });
}
