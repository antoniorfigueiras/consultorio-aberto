import { NextResponse } from 'next/server';
import { obterClientePorToken } from '@/lib/bd';
import { COOKIE_CLIENTE, DURACAO_CLIENTE, criarTokenCliente, hashToken } from '@/lib/sessao';

// O cliente abre o link que lhe enviámos (/meu/entrar?t=...). Fica com sessão e o link sai da barra de endereço.
export function GET(pedido) {
  const token = new URL(pedido.url).searchParams.get('t') ?? '';
  const cliente = token ? obterClientePorToken(hashToken(token)) : null;
  const resposta = NextResponse.redirect(new URL(cliente ? '/meu/' : '/meu/?erro=link', pedido.url), 303);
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
