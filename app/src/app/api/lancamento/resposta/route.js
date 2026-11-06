import { inscritoPorToken, responderNaLista } from '@/lib/base/bd';
import { normalizarResposta } from '@/lib/publico/lancamento';
import { excedeLimite } from '@/lib/base/limites';
import { redirecionar } from '@/lib/base/vistas';

/**
 * A resposta à pergunta opcional da página de confirmação (lib/publico/lancamento.js, DIFICULDADES). Chega do formulário, que
 * funciona sem JavaScript, e volta sempre à página de confirmação, que agradece. Só responde quem confirmou a inscrição,
 * uma vez; a resposta fica à parte, sem o email.
 */
export async function POST(pedido) {
  const corpo = await pedido.formData().catch(() => new FormData());
  const token = String(corpo.get('t') ?? '');
  const voltar = () => redirecionar(`/lancamento/confirmar?t=${encodeURIComponent(token)}#pergunta`);
  if (excedeLimite('lista-resposta', pedido, 20, 15 * 60)) return voltar();

  const inscrito = token && inscritoPorToken(token);
  const resposta = normalizarResposta(corpo.getAll('dificuldade'), corpo.get('outra'));
  if (inscrito?.confirmadoEm && resposta) responderNaLista(inscrito.id, resposta.dificuldades, resposta.outra);
  return voltar();
}
