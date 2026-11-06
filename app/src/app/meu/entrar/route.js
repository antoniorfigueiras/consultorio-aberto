import { clientePorLinkDeAprovacao, clientePorLinkDeEmail, obterClientePorToken } from '@/lib/bd';
import { excedeLimite } from '@/lib/limites';
import { COOKIE_CLIENTE, DURACAO_CLIENTE, criarTokenCliente, hashToken } from '@/lib/sessao';
import { redirecionar } from '@/lib/vistas';

// O cliente abre o link que lhe enviámos (/meu/entrar?t=...). Fica com sessão e o link sai da barra de endereço.
// Serve o link do painel (vale até se criar outro), o pedido por email (vale meia hora) e o de "Enviar para aprovação"
// (vale até ao envio seguinte, enquanto o site não estiver publicado).
export function GET(pedido) {
  // Os links não se adivinham, mas assim nem vale a pena tentar
  if (excedeLimite('link', pedido, 30, 15 * 60)) return redirecionar('/meu/?erro=limite');

  const parametros = new URL(pedido.url).searchParams;
  const token = parametros.get('t') ?? '';
  const hash = token ? hashToken(token) : '';
  const cliente = hash ? (obterClientePorToken(hash) ?? clientePorLinkDeEmail(hash) ?? clientePorLinkDeAprovacao(hash)) : null;
  // O link de "Enviar para aprovação" (api/clientes/[id]/aprovacao) leva à página de aprovação
  const destino = parametros.get('para') === 'aprovar' ? '/meu/aprovar' : '/meu/';
  const resposta = redirecionar(cliente ? destino : '/meu/?erro=link');
  if (cliente) {
    resposta.cookies.set(COOKIE_CLIENTE, criarTokenCliente(cliente.id), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: DURACAO_CLIENTE,
    });
  }
  return resposta;
}
