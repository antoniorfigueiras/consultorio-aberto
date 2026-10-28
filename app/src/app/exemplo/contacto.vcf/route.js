import { clienteDeExemplo } from '@/lib/exemplo';
import { contactoDoCliente, respostaVcard } from '@/lib/vcard';
import { naoEncontrado } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

// "Guardar nos contactos" no site de exemplo
export async function GET() {
  const cliente = clienteDeExemplo();
  if (!cliente) return naoEncontrado();
  return respostaVcard(await contactoDoCliente(cliente), cliente.dados.nome);
}
