import { clienteDeExemplo } from '@/lib/sites/exemplo';
import { contactoDoCliente, respostaVcard } from '@/lib/sites/vcard';
import { naoEncontrado } from '@/lib/base/vistas';

export const dynamic = 'force-dynamic';

// "Guardar nos contactos" no site de exemplo
export async function GET() {
  const cliente = clienteDeExemplo();
  if (!cliente) return naoEncontrado();
  return respostaVcard(await contactoDoCliente(cliente), cliente.dados.nome);
}
