import { guardarNoCliente, obterCliente } from '@/lib/base/bd';
import { googleDoCliente, normalizarGoogle, temConsultorio } from '@/lib/presenca/google';
import { notificarCliente } from '@/lib/base/notificacoes';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// A vez do cliente (a app dele mostra os passos) e o perfil pronto: o telemóvel dele avisa, se ativou as notificações
const AVISOS = {
  cliente: { titulo: 'Google Maps: falta um passo teu', texto: 'Confirma à Google que o consultório é teu. Os passos estão na app.' },
  feito: { titulo: 'Já estás no Google Maps', texto: 'O teu consultório já aparece no Google Maps, com a ligação para o teu site.' },
};

// Em que passo está o perfil do cliente no Google Maps (só no painel)
export async function PUT(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente || cliente.estado === 'exemplo') return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });
  if (!temConsultorio(cliente)) return Response.json({ ok: false, erro: 'Sem morada não há perfil: a Google não aceita quem só dá consultas online.' }, { status: 400 });

  const atual = googleDoCliente(cliente.id);
  const { google, erro } = normalizarGoogle(await pedido.json().catch(() => null), atual);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  guardarNoCliente('google', cliente.id, google);

  if (AVISOS[google.estado] && atual.estado !== google.estado) {
    await notificarCliente(cliente.id, { ...AVISOS[google.estado], url: '/meu/#google-maps', tag: 'google-maps' });
  }
  return Response.json({ ok: true, google });
}
