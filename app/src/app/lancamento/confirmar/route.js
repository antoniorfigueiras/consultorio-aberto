import { confirmarInscricao } from '@/lib/bd';
import { mensagemDaFila } from '@/lib/lancamento';
import { excedeLimite } from '@/lib/limites';
import { paginaPrincipal, respostaHtml } from '@/lib/modelo';
import { origemDoPedido } from '@/lib/vistas';

export const dynamic = 'force-dynamic';

// O link do email de confirmação (/lancamento/confirmar?t=...). Abrir outra vez mostra o lugar na fila (lib/lancamento.js).
export async function GET(pedido) {
  const token = new URL(pedido.url).searchParams.get('t') ?? '';
  // Os tokens não se adivinham, mas assim nem vale a pena tentar
  const inscrito = excedeLimite('lista-confirmar', pedido, 30, 15 * 60) ? null : token && confirmarInscricao(token);
  return respostaHtml(
    paginaPrincipal(
      'lancamento',
      inscrito
        ? { titulo: 'Estás na lista', mensagemHtml: mensagemDaFila(inscrito, await origemDoPedido()) }
        : {
            titulo: 'Este link já não é válido',
            mensagemHtml:
              '<p>Pode já ter passado mais de uma semana desde a inscrição. Inscreve-te outra vez na página principal: leva um minuto.</p><p><a class="botao botao--primario" href="/#lista">Inscrever-me</a></p>',
          },
    ),
  );
}
