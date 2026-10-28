import { obterCliente } from '@/lib/bd';
import { eAdmin } from '@/lib/sessao';
import { contactoDoCliente, respostaVcard } from '@/lib/vcard';
import { naoEncontrado, redirecionar } from '@/lib/vistas';

// "Guardar nos contactos" na pré-visualização do painel
export async function GET(_pedido, { params }) {
  if (!(await eAdmin())) return redirecionar('/painel/entrar');
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return naoEncontrado();
  return respostaVcard(await contactoDoCliente(cliente), cliente.dados.nome);
}
