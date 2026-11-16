import { GUIA_DO_CURSO } from '@/lib/publico/cursoEmail';
import { paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';

export const dynamic = 'force-dynamic';

// Depois do formulário do guia por email, no guia «Abrir consultório» (que funciona sem JavaScript)
export function GET(pedido) {
  const erro = new URL(pedido.url).searchParams.has('erro');
  return respostaHtml(
    paginaPrincipal(
      'lancamento',
      erro
        ? {
            titulo: 'Não foi possível pedir o guia',
            mensagemHtml: `<p>Confirma o email e marca a caixa a aceitar os emails. Depois, tenta outra vez.</p><p><a class="botao botao--primario" href="/guias/${GUIA_DO_CURSO}">Voltar ao guia</a></p>`,
          }
        : {
            titulo: 'Falta só confirmar',
            mensagemHtml: `<p>Enviámos-te um email com um link para confirmares. Se não o vires daqui a uns minutos, procura na pasta de spam.</p><p><a class="botao botao--contorno" href="/guias/${GUIA_DO_CURSO}">Voltar ao guia</a></p>`,
          },
    ),
  );
}
