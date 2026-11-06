import { NextResponse } from 'next/server';
import { emailEscondido, estadoDosDoisPassos } from '@/lib/acesso/doisPassos';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { COOKIE_MEIO, COOKIE_SESSAO, DURACAO_MEIO, DURACAO_SESSAO, criarToken, criarTokenMeio, palavraPasseCerta } from '@/lib/acesso/sessao';

// Entrar no painel: a palavra-passe e, com os dois passos ativos (lib/acesso/doisPassos.js), o segundo passo
// (app/api/sessao/segundo-passo). Até lá, a palavra-passe certa só abre o caminho para ele, durante 5 minutos.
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

  const seguro = process.env.NODE_ENV === 'production';
  const estado = estadoDosDoisPassos();
  if (estado.ativos) {
    const resposta = NextResponse.json({ ok: true, segundoPasso: { chave: estado.chaves > 0, app: estado.app, recuperacao: estado.recuperacao > 0, email: estado.email ? emailEscondido() : '' } });
    resposta.cookies.set(COOKIE_MEIO, criarTokenMeio(), { httpOnly: true, sameSite: 'strict', secure: seguro, path: '/', maxAge: DURACAO_MEIO });
    return resposta;
  }

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.set(COOKIE_SESSAO, criarToken(), { httpOnly: true, sameSite: 'lax', secure: seguro, path: '/', maxAge: DURACAO_SESSAO });
  return resposta;
}

// Sair do painel
export async function DELETE() {
  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.delete(COOKIE_SESSAO);
  return resposta;
}
