import { inscritoPorToken, pedirPiloto } from '@/lib/base/bd';
import { preLancamento } from '@/lib/publico/lancamento';
import { excedeLimite } from '@/lib/base/limites';
import { redirecionar } from '@/lib/base/vistas';

/**
 * O pedido para entrar no piloto (lib/publico/piloto.js), na página de confirmação da lista. Chega do formulário, que funciona
 * sem JavaScript, e volta sempre à página de confirmação. Só conta com a caixa marcada (é o consentimento para o email do
 * convite), de quem confirmou a inscrição e antes de abrirmos.
 */
export async function POST(pedido) {
  const corpo = await pedido.formData().catch(() => new FormData());
  const token = String(corpo.get('t') ?? '');
  const voltar = () => redirecionar(`/lancamento/confirmar?t=${encodeURIComponent(token)}#piloto`);
  if (excedeLimite('lista-piloto', pedido, 20, 15 * 60)) return voltar();

  const inscrito = token && inscritoPorToken(token);
  if (inscrito?.confirmadoEm && corpo.get('piloto') === 'sim' && preLancamento()) pedirPiloto(inscrito.id);
  return voltar();
}
