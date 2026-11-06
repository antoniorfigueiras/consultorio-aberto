import { notificarCliente } from '@/lib/base/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// Envia uma notificação de teste para os aparelhos do cliente
export async function POST() {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const enviadas = await notificarCliente(cliente.id, {
    titulo: 'Notificações ativas',
    texto: 'À segunda-feira chega aqui o resumo da semana do teu site.',
    url: '/meu/',
    tag: 'teste',
  });
  if (!enviadas) return Response.json({ ok: false, erro: 'A notificação não foi enviada. Tenta outra vez daqui a pouco.' }, { status: 502 });
  return Response.json({ ok: true, enviadas });
}
