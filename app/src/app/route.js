import { conviteHtml, quemConvida } from '@/lib/convites';
import { fundadoresHtml } from '@/lib/fundadores';
import { paginaPrincipal, respostaHtml } from '@/lib/modelo';
import { origemPrincipal, scriptOrigem } from '@/lib/origens';

export const dynamic = 'force-dynamic';

// A página principal. Com ?convite=<código>, mostra quem convidou; com ?de=<campanha>, conta a visita nessa origem.
export function GET(pedido) {
  const parametros = new URL(pedido.url).searchParams;
  const convidou = quemConvida(parametros.get('convite'));
  const convite = convidou ? parametros.get('convite') : '';
  const de = origemPrincipal({ de: parametros.get('de'), convite, referer: pedido.headers.get('referer') });
  return respostaHtml(
    paginaPrincipal('index', {
      fundadoresHtml: fundadoresHtml(),
      conviteHtml: conviteHtml(convidou),
      scriptOrigem: `<script>\n${scriptOrigem({ pagina: 'inicio', de, convite })}</script>`,
    }),
  );
}
