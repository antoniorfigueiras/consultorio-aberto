import path from 'node:path';
import { paginaPrincipal, preLancamento, respostaHtml } from '../sites/modelo';

// A página de um endereço que não existe (um link mal escrito, um site que saiu): com a marca e o caminho de volta, em
// vez do «Não encontrado» em texto simples. Só para páginas: os ficheiros (imagens, folhas de estilo) e a API ficam com
// o texto (naoEncontrado, em lib/base/vistas.js). Quem chega aqui tanto pode ser um profissional como um paciente à
// procura do site de alguém: o texto serve aos dois.
export const paginaNaoEncontrada = () =>
  respostaHtml(
    paginaPrincipal('lancamento', {
      titulo: 'Esta página não existe',
      mensagemHtml: `<p>O endereço pode ter uma letra a mais ou a menos, ou a página mudou de sítio.</p>
<p class="botoes"><a class="botao botao--primario" href="/">Ir para a página principal</a><a class="botao botao--contorno" href="/guias">Ver os guias</a></p>
<p>À procura do site de ${preLancamento() ? 'um psicólogo' : 'um profissional de saúde'}? Convém confirmar o endereço com quem o enviou.</p>`,
    }),
    404,
  );

/** Se o caminho pedido é o de uma página (sem extensão, ou .html), e não o de um ficheiro. partes: o caminho, em partes. */
export const ePagina = (partes = []) => {
  const extensao = path.extname(partes.at(-1) ?? '').toLowerCase();
  return !extensao || extensao === '.html' || extensao === '.htm';
};
