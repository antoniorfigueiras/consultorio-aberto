import { conviteHtml, quemConvida } from '@/lib/convites';
import { fundadoresHtml } from '@/lib/fundadores';
import { valoresDaExperiencia } from '@/lib/experimenta';
import { colegaHtml, colegaQueConvida, valoresDaPaginaPrincipal } from '@/lib/lancamento';
import { ler, paginaPrincipal, respostaHtml } from '@/lib/modelo';
import { origemPrincipal, scriptOrigem } from '@/lib/origens';

export const dynamic = 'force-dynamic';

// A página principal. Com ?convite=<código>, mostra quem convidou; com ?de=<campanha>, conta a visita nessa origem.
// Antes de abrir (preLancamento em config.json), mostra a lista de lançamento (lib/lancamento.js), e com
// ?colega=<código> a inscrição fica ligada ao colega da lista que convidou.
export function GET(pedido) {
  const parametros = new URL(pedido.url).searchParams;
  const convidou = quemConvida(parametros.get('convite'));
  const convite = convidou ? parametros.get('convite') : '';
  const daLista = colegaQueConvida(parametros.get('colega'));
  const colega = daLista ? daLista.codigo : '';
  const de = origemPrincipal({ de: parametros.get('de'), convite, colega, referer: pedido.headers.get('referer') });
  return respostaHtml(
    paginaPrincipal('index', {
      ...valoresDaPaginaPrincipal(de, colega),
      ...valoresDaExperiencia(),
      fundadoresHtml: fundadoresHtml(),
      conviteHtml: conviteHtml(convidou) || colegaHtml(daLista),
      scriptOrigem: `<script>\n${scriptOrigem({ pagina: 'inicio', de, convite, colega })}</script>`,
      // As setas, os pontos e o arrastar da secção "Os desenhos"
      scriptDesenhos: `<script>\n${ler('principal/desenhos.js')}</script>`,
    }),
  );
}
