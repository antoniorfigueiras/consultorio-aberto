import { guardarNoCliente } from '@/lib/base/bd';
import { googleDoCliente } from '@/lib/presenca/google';
import { notificarAdmin } from '@/lib/base/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// O cliente diz na app que já confirmou o consultório e nos juntou como gestores: é a nossa vez de completar o perfil
export async function POST() {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const atual = googleDoCliente(cliente.id);
  if (atual.estado !== 'cliente') return Response.json({ ok: true, google: { estado: atual.estado } });

  const google = { ...atual, estado: 'a_completar', desde: new Date().toISOString() };
  guardarNoCliente('google', cliente.id, google);
  await notificarAdmin({
    titulo: `${cliente.dados.nome}: Google Maps`,
    texto: 'Já confirmou o consultório e juntou-vos como gestores. Falta completar o perfil.',
    url: `/painel/${cliente.id}`,
    tag: `google-${cliente.id}`,
  });
  return Response.json({ ok: true, google: { estado: google.estado } });
}
