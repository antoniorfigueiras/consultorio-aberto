import { paginaPrincipal, respostaHtml } from '@/lib/sites/modelo';

export const dynamic = 'force-dynamic';

// Depois do formulário da lista de lançamento, na página principal (que funciona sem JavaScript)
export function GET(pedido) {
  const erro = new URL(pedido.url).searchParams.has('erro');
  return respostaHtml(
    paginaPrincipal(
      'lancamento',
      erro
        ? {
            titulo: 'Não foi possível inscrever-te',
            mensagemHtml: '<p>Confirma o email e marca a caixa a aceitar o email do lançamento. Depois, tenta outra vez.</p><p><a class="botao botao--primario" href="/#lista">Voltar à inscrição</a></p>',
          }
        : {
            titulo: 'Falta só confirmar',
            mensagemHtml:
              '<p>Enviámos-te um email com um link para confirmares a inscrição. Se não o vires daqui a uns minutos, procura na pasta de spam.</p><p>Entretanto, vê como fica um site feito por nós.</p><p><a class="botao botao--primario" href="/exemplo">Ver o site de exemplo</a></p>',
          },
    ),
  );
}
