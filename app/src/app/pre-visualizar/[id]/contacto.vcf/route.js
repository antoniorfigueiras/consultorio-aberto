import { obterCliente } from '@/lib/base/bd';
import { eAdmin } from '@/lib/acesso/sessao';
import { contactoDoCliente, respostaVcard } from '@/lib/sites/vcard';
import { naoEncontrado, redirecionar } from '@/lib/base/vistas';

// "Guardar nos contactos" na pré-visualização do painel
export async function GET(_pedido, { params }) {
  if (!(await eAdmin())) return redirecionar('/painel/entrar');
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return naoEncontrado();
  return respostaVcard(await contactoDoCliente(cliente), cliente.dados.nome);
}
