import { guardarNoCliente } from '@/lib/bd';
import { fundadorDoCliente } from '@/lib/fundadores';
import { notificarAdmin } from '@/lib/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/sessao';

// O cliente retira, na app, a autorização para aparecer na página principal. Sai logo da página; o preço combinado fica.
export async function DELETE() {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const fundador = fundadorDoCliente(cliente.id);
  if (fundador?.autorizadoEm) {
    guardarNoCliente('fundador', cliente.id, { ...fundador, autorizadoEm: '', retiradoEm: new Date().toISOString() });
    await notificarAdmin({
      titulo: `${cliente.dados.nome} saiu da página principal`,
      texto: 'Retirou na app a autorização para mostrar o site e a frase.',
      url: `/painel/${cliente.id}`,
      tag: `fundador-${cliente.id}`,
    });
  }
  return Response.json({ ok: true });
}
