import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { entrarComChaveDoPainel, entrarComCodigoDaApp, entrarComCodigoDeRecuperacao, entrarComCodigoDoEmail } from '@/lib/acesso/doisPassos';
import { COOKIE_DESAFIO, tirarDesafio } from '@/lib/acesso/passkeys';
import { COOKIE_MEIO, COOKIE_SESSAO, DURACAO_SESSAO, criarToken, meioCaminho } from '@/lib/acesso/sessao';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';

// O segundo passo do painel (lib/acesso/doisPassos.js), depois da palavra-passe: a chave de acesso, o código da app
// autenticadora, um código de recuperação ou o código do email. Certo, abre o painel.
export async function POST(pedido) {
  const espera = excedeLimite('segundo-passo', pedido, 10, 15 * 60);
  if (espera) return demasiadosPedidos(espera);
  if (!(await meioCaminho())) return NextResponse.json({ ok: false, erro: 'Passou o tempo. Escreve outra vez a palavra-passe.' }, { status: 401 });

  const corpo = await pedido.json().catch(() => ({}));
  let certo = false;
  if (corpo.tipo === 'app') certo = entrarComCodigoDaApp(corpo.codigo);
  else if (corpo.tipo === 'recuperacao') certo = entrarComCodigoDeRecuperacao(corpo.codigo);
  else if (corpo.tipo === 'email') certo = entrarComCodigoDoEmail(corpo.codigo);
  else if (corpo.tipo === 'chave') {
    const desafio = tirarDesafio((await cookies()).get(COOKIE_DESAFIO)?.value);
    certo = Boolean(desafio) && (await entrarComChaveDoPainel(corpo.resposta, desafio.desafio));
  }
  if (!certo) {
    await new Promise((resolver) => setTimeout(resolver, 600));
    return NextResponse.json({ ok: false, erro: corpo.tipo === 'chave' ? 'A chave não foi aceite. Tenta outra vez.' : 'O código não está certo.' }, { status: 401 });
  }

  const resposta = NextResponse.json({ ok: true });
  resposta.cookies.delete(COOKIE_MEIO);
  resposta.cookies.set(COOKIE_SESSAO, criarToken(), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DURACAO_SESSAO });
  return resposta;
}
