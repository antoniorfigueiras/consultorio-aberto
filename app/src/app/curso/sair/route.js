import { inscritoNoCursoPorToken } from '@/lib/base/bd';
import { escapar, paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';

export const dynamic = 'force-dynamic';

// A ligação «Deixar de receber» dos emails do guia. Mostra um botão em vez de sair logo: há programas de email que
// abrem as ligações para as verificar, e assim ninguém sai sem querer.
export function GET(pedido) {
  const parametros = new URL(pedido.url).searchParams;
  if (parametros.has('feito')) {
    return respostaHtml(
      paginaPrincipal('lancamento', {
        titulo: 'Já não recebes o guia',
        mensagemHtml: '<p>Apagámos o teu email. Não te vamos enviar mais nada.</p><p><a class="botao botao--contorno" href="/">Ir para a página principal</a></p>',
      }),
    );
  }
  const token = parametros.get('t') ?? '';
  const inscrito = token ? inscritoNoCursoPorToken(token) : null;
  return respostaHtml(
    paginaPrincipal(
      'lancamento',
      inscrito
        ? {
            titulo: 'Deixar de receber o guia',
            mensagemHtml: `<p>Vamos apagar o email ${escapar(inscrito.email)} e não te enviamos mais nada do guia.</p>
    <form method="post" action="/api/curso/sair"><input type="hidden" name="t" value="${escapar(token)}"><button class="botao botao--primario" type="submit">Deixar de receber</button></form>`,
          }
        : {
            titulo: 'Já não recebes o guia',
            mensagemHtml: '<p>Este email já não recebe o guia por email, por isso não te vamos enviar nada.</p><p><a class="botao botao--contorno" href="/">Ir para a página principal</a></p>',
          },
    ),
  );
}
