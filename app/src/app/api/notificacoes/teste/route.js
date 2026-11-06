import { notificarAdmin } from '@/lib/base/notificacoes';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// Envia uma notificação de teste para todos os aparelhos com as notificações ativas
export async function POST() {
  if (!(await eAdmin())) return naoAutorizado();
  const enviadas = await notificarAdmin({
    titulo: 'Notificações ativas',
    texto: 'É assim que vais saber de cada pedido novo.',
    url: '/painel/',
    tag: 'teste',
  });
  if (!enviadas) return Response.json({ ok: false, erro: 'A notificação não foi enviada. Vê o terminal do servidor.' }, { status: 502 });
  return Response.json({ ok: true, enviadas });
}
