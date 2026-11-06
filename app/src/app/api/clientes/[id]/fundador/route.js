import { guardarNoCliente, obterCliente } from '@/lib/base/bd';
import { fundadorDoCliente, normalizarFundador } from '@/lib/pagamentos/fundadores';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// O acordo de fundador: o preço combinado e, com autorização, a frase na página principal (só no painel)
export async function PUT(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente || cliente.estado === 'exemplo') return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

  const { fundador, erros } = normalizarFundador(await pedido.json().catch(() => null), fundadorDoCliente(cliente.id));
  if (erros) return Response.json({ ok: false, erro: 'Revê os campos assinalados.', erros }, { status: 400 });
  guardarNoCliente('fundador', cliente.id, fundador);
  return Response.json({ ok: true, fundador });
}
