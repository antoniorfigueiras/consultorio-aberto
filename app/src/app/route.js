import { conviteHtml, quemConvida } from '@/lib/publico/convites';
import { fundadoresHtml } from '@/lib/pagamentos/fundadores';
import { valoresDaExperiencia } from '@/lib/publico/experimenta';
import { colegaHtml, colegaQueConvida, valoresDaPaginaPrincipal } from '@/lib/publico/lancamento';
import { ler, paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';
import { origemPrincipal, scriptOrigem } from '@/lib/numeros/origens';

export const dynamic = 'force-dynamic';

// A página principal. Com ?convite=<código>, mostra quem convidou; com ?de=<campanha>, conta a visita nessa origem.
// Antes de abrir (preLancamento em config.json), mostra a lista de lançamento (lib/publico/lancamento.js), e com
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
      // As filas que deslizam ("Os desenhos" e, no telemóvel, "O que inclui") e a comparação encolhida no telemóvel
      scriptDesenhos: `<script>\n${ler('principal/carrossel.js')}\n${ler('principal/comparar.js')}</script>`,
    }),
  );
}
