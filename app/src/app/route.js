import { conviteHtml, quemConvida } from '@/lib/publico/convites';
import { fundadoresHtml } from '@/lib/pagamentos/fundadores';
import { valoresDaExperiencia } from '@/lib/publico/experimenta';
import { colegaHtml, colegaQueConvida, contagemDaListaHtml, formularioDaLista, preLancamento, valoresDaPaginaPrincipal } from '@/lib/publico/lancamento';
import { ler, paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';
import { origemPrincipal, scriptOrigem } from '@/lib/numeros/origens';

export const dynamic = 'force-dynamic';

// A página principal. Com ?convite=<código>, mostra quem convidou; com ?de=<campanha>, conta a visita nessa origem.
// Antes de abrir (preLancamento em config.json), é outra página (pre-lancamento.html, desde 9/11/2026; pesquisa/17):
// curta, para psicólogos, com a lista no primeiro ecrã; e com ?colega=<código> a inscrição fica ligada ao colega da
// lista que convidou. A página completa (index.html) volta no dia do lançamento.
export function GET(pedido) {
  const parametros = new URL(pedido.url).searchParams;
  const convidou = quemConvida(parametros.get('convite'));
  const convite = convidou ? parametros.get('convite') : '';
  const daLista = colegaQueConvida(parametros.get('colega'));
  const colega = daLista ? daLista.codigo : '';
  const de = origemPrincipal({ de: parametros.get('de'), convite, colega, referer: pedido.headers.get('referer') });
  const antesDeAbrir = preLancamento();
  return respostaHtml(
    paginaPrincipal(antesDeAbrir ? 'pre-lancamento' : 'index', {
      ...valoresDaPaginaPrincipal(de, colega),
      ...(antesDeAbrir ? { formularioDaListaHtml: formularioDaLista({ de, colega, profissao: 'psicologia' }), contagemDaListaHtml: contagemDaListaHtml() } : {}),
      ...valoresDaExperiencia(),
      fundadoresHtml: fundadoresHtml(),
      conviteHtml: conviteHtml(convidou) || colegaHtml(daLista),
      scriptOrigem: `<script>\n${scriptOrigem({ pagina: 'inicio', de, convite, colega })}</script>`,
      // As filas que deslizam ("Os desenhos" e, no telemóvel, "O que inclui") e a comparação encolhida no telemóvel; antes
      // de abrir, a montra dos exemplos e o percurso dos passos (pagina.js)
      scriptDesenhos: antesDeAbrir
        ? `<script>\n${ler('principal/pagina.js')}</script>`
        : `<script>\n${ler('principal/carrossel.js')}\n${ler('principal/comparar.js')}</script>`,
    }),
  );
}
