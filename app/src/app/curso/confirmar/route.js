import { after } from 'next/server';
import { confirmarCurso } from '@/lib/base/bd';
import { enviarCurso, GUIA_DO_CURSO } from '@/lib/publico/cursoEmail';
import { excedeLimite } from '@/lib/base/limites';
import { paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';
import { origemDoPedido } from '@/lib/base/vistas';

export const dynamic = 'force-dynamic';

// O link do email de confirmação do guia por email (/curso/confirmar?t=...). Confirma e manda logo o primeiro email; os
// outros saem pelas tarefas, um por dia (lib/publico/cursoEmail.js)
export async function GET(pedido) {
  const token = new URL(pedido.url).searchParams.get('t') ?? '';
  // Os tokens não se adivinham, mas assim nem vale a pena tentar
  const inscrito = excedeLimite('curso-confirmar', pedido, 30, 15 * 60) ? null : token && confirmarCurso(token);
  if (inscrito && inscrito.enviados === 0) {
    const origem = await origemDoPedido();
    after(() => enviarCurso(origem));
  }
  return respostaHtml(
    paginaPrincipal(
      'lancamento',
      inscrito
        ? {
            titulo: inscrito.enviados === 0 ? 'Confirmado: o primeiro email vai a caminho' : 'Já estavas confirmado',
            mensagemHtml: `<p>Recebes um email por dia, durante cinco dias, cada um com uma parte da lista. Se não vires o primeiro daqui a uns minutos, procura na pasta de spam.</p><p><a class="botao botao--primario" href="/guias/${GUIA_DO_CURSO}">Ver a lista inteira</a></p>`,
          }
        : {
            titulo: 'Este link já não é válido',
            mensagemHtml: `<p>Pode já ter passado mais de uma semana desde que o pediste. Pede outra vez no guia: leva um minuto.</p><p><a class="botao botao--primario" href="/guias/${GUIA_DO_CURSO}">Ir para o guia</a></p>`,
          },
    ),
  );
}
