import { urlPublico } from '../base/caminhos';
import { formularioDaLista, preLancamento } from './lancamento';
import { paginaPrincipal } from '../sites/modelo';
import { scriptOrigem } from '../numeros/origens';

// A página para clínicas e equipas (/clinicas, modelos/principal/clinicas.html): o que muda num site de clínica, como
// funciona, o exemplo, o preço e as perguntas de quem gere uma clínica. É para onde levam o marketing das clínicas e o
// contacto direto (marketing/clinicas/LEIA-ME.md). Antes de abrir, os botões levam à lista, com "É para uma clínica"
// já marcado (lib/publico/lancamento.js, formularioDaLista); depois, ao pedido da clínica (/comecar?para=clinica).

// A legenda da clínica de exemplo (modelos/exemplos/clinica-psicologia.json), por baixo do telemóvel
const LEGENDA_DO_EXEMPLO = 'A Clínica de Psicologia Exemplo, em Lisboa, com três psicólogos';

/** origem: o endereço da app (para o endereço canónico); de: a origem da visita (lib/numeros/origens.js) */
export function paginaDasClinicas({ origem, de }) {
  const antesDeAbrir = preLancamento();
  const pedido = antesDeAbrir ? { ligacao: '#lista', botao: 'Avisa-me no lançamento' } : { ligacao: '/comecar?para=clinica', botao: 'Pedir o site da clínica' };
  // Antes de abrir, só clínicas de psicologia (pesquisa/17: até ao lançamento, tudo só para psicólogos), com a lista no
  // primeiro ecrã, como a página principal (clinicas-pre-lancamento.html); a profissão da lista vai escondida
  if (antesDeAbrir) {
    return paginaPrincipal('clinicas-pre-lancamento', {
      canonico: `${urlPublico() || origem}/clinicas`,
      topoLigacao: '#lista',
      topoBotao: 'Avisa-me',
      principalLigacao: '#lista',
      principalBotao: 'Avisa-me no lançamento',
      formularioDaListaHtml: formularioDaLista({ de, clinica: true, profissao: 'psicologia' }),
      legendaDoExemplo: LEGENDA_DO_EXEMPLO,
      scriptOrigem: `<script>\n${scriptOrigem({ pagina: 'clinicas', de })}</script>`,
    });
  }
  return paginaPrincipal('clinicas', {
    canonico: `${urlPublico() || origem}/clinicas`,
    seloTexto: antesDeAbrir ? 'Abrimos em breve · Para clínicas' : 'Para clínicas e equipas',
    topoLigacao: pedido.ligacao,
    topoBotao: antesDeAbrir ? 'Avisa-me' : 'Pedir o site',
    principalLigacao: pedido.ligacao,
    principalBotao: pedido.botao,
    chamadaTituloHtml: antesDeAbrir ? 'A clínica, <em>aberta</em> desde o primeiro dia.' : 'A vossa clínica, <em>aberta</em> esta semana.',
    chamadaTexto: antesDeAbrir
      ? 'Deixem o email e avisamos no dia em que abrirmos. Veem o site pronto antes de pagar.'
      : 'Respondem a umas perguntas e, em até 3 dias úteis, recebem o site para aprovar. Veem-no pronto antes de pagar.',
    listaHtml: antesDeAbrir
      ? `<section class="seccao" id="lista" aria-labelledby="t-lista">
    <div class="contentor lista">
      <div class="lista__texto">
        <p class="sobretitulo">Abrimos em breve</p>
        <h2 id="t-lista">Querem saber <em>primeiro</em>?</h2>
        <p>Deixem o email da clínica e avisamos no dia em que abrirmos. É só esse email: nada de newsletters.</p>
        <p>Entretanto, vejam <a href="/exemplos/nutricao">a clínica de exemplo</a>, ou experimentem o questionário: <a href="/comecar?para=clinica">vejam o site da clínica a nascer</a>.</p>
      </div>
      ${formularioDaLista({ de, clinica: true })}
    </div>
  </section>`
      : '',
    scriptOrigem: `<script>\n${scriptOrigem({ pagina: 'clinicas', de })}</script>`,
  });
}
