import { NextResponse } from 'next/server';
import { demasiadosPedidos, excedeLimite } from '@/lib/limites';
import { COOKIE_SESSAO, DURACAO_SESSAO, criarToken, palavraPasseCerta } from '@/lib/sessao';

// Entrar no painel
export async function POST(pedido) {
  // 10 tentativas por quarto de hora, em cada IP
  const espera = excedeLimite('painel', pedido, 10, 15 * 60);
  if (espera) return demasiadosPedidos(espera);

  const { palavraPasse } = await pedido.json().catch(() => ({}));

  let certa;
  try {
    certa = palavraPasseCerta(palavraPasse);
  } catch (erro) {
    return Response.json({ ok: false, erro: erro.message }, { status: 500 });
  }

  if (!certa) {
    // Uma pequena espera torna mais lento quem tenta adivinhar
    await new Promise((resolver) => setTimeout(resolver, 600));
    return Response.json({ ok: false, erro: 'Palavra-passe errada.' }, { status: 401 });
  }

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(COOKIE_SESSAO, criarToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DURACAO_SESSAO,
  });
  return resposta;
}

// Sair do painel
export async function DELETE() {
  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.delete(COOKIE_SESSAO);
  return resposta;
}
