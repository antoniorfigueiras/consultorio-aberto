import { obterClientePorToken } from '@/lib/bd';
import { excedeLimite } from '@/lib/limites';
import { COOKIE_CLIENTE, DURACAO_CLIENTE, criarTokenCliente, hashToken } from '@/lib/sessao';
import { redirecionar } from '@/lib/vistas';

// O cliente abre o link que lhe enviámos (/meu/entrar?t=...). Fica com sessão e o link sai da barra de endereço.
export function GET(pedido) {
  // Os links não se adivinham, mas assim nem vale a pena tentar
  if (excedeLimite('link', pedido, 30, 15 * 60)) return redirecionar('/meu/?erro=limite');

  const token = new URL(pedido.url).searchParams.get('t') ?? '';
  const cliente = token ? obterClientePorToken(hashToken(token)) : null;
  const resposta = redirecionar(cliente ? '/meu/' : '/meu/?erro=link');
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
