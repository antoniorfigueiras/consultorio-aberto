import { confirmarInscricao } from '@/lib/bd';
import { excedeLimite } from '@/lib/limites';
import { paginaPrincipal, respostaHtml } from '@/lib/modelo';

export const dynamic = 'force-dynamic';

// O link do email de confirmação (/lancamento/confirmar?t=...)
export function GET(pedido) {
  const token = new URL(pedido.url).searchParams.get('t') ?? '';
  // Os tokens não se adivinham, mas assim nem vale a pena tentar
  const inscrito = excedeLimite('lista-confirmar', pedido, 30, 15 * 60) ? null : token && confirmarInscricao(token);
  return respostaHtml(
    paginaPrincipal(
      'lancamento',
      inscrito
        ? {
            titulo: 'Estás na lista',
            mensagemHtml:
              '<p>Obrigado! Avisamos-te por email no dia em que o Consultório Aberto abrir. Em cada email há uma ligação para saíres da lista, se mudares de ideias.</p><p><a class="botao botao--primario" href="/comecar">Ver como fica o meu site</a></p>',
          }
        : {
            titulo: 'Este link já não é válido',
            mensagemHtml:
              '<p>Pode já ter passado mais de uma semana desde a inscrição. Inscreve-te outra vez na página principal: leva um minuto.</p><p><a class="botao botao--primario" href="/#lista">Inscrever-me</a></p>',
          },
    ),
  );
}
