import { inscritoPorToken } from '@/lib/base/bd';
import { escapar, paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';

export const dynamic = 'force-dynamic';

// A ligação "Sair da lista" dos emails. Mostra um botão em vez de sair logo: há programas de email que abrem
// as ligações para as verificar, e assim ninguém sai da lista sem querer.
export function GET(pedido) {
  const parametros = new URL(pedido.url).searchParams;
  if (parametros.has('feito')) {
    return respostaHtml(
      paginaPrincipal('lancamento', {
        titulo: 'Saíste da lista',
        mensagemHtml: '<p>Apagámos o teu email. Não te vamos enviar mais nada.</p><p><a class="botao botao--contorno" href="/">Ir para a página principal</a></p>',
      }),
    );
  }
  const token = parametros.get('t') ?? '';
  const inscrito = token ? inscritoPorToken(token) : null;
  return respostaHtml(
    paginaPrincipal(
      'lancamento',
      inscrito
        ? {
            titulo: 'Sair da lista de lançamento',
            mensagemHtml: `<p>Vamos apagar o email ${escapar(inscrito.email)} e não te enviamos mais nada.</p>
    <form method="post" action="/api/lancamento/sair"><input type="hidden" name="t" value="${escapar(token)}"><button class="botao botao--primario" type="submit">Sair da lista</button></form>`,
          }
        : {
            titulo: 'Já não estás na lista',
            mensagemHtml: '<p>Este email já não está na lista de lançamento, por isso não te vamos enviar nada.</p><p><a class="botao botao--contorno" href="/">Ir para a página principal</a></p>',
          },
    ),
  );
}
