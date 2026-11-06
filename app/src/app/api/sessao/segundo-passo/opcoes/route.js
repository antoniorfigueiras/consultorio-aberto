import { opcoesDoSegundoPasso } from '@/lib/acesso/doisPassos';
import { COOKIE_DESAFIO, guardarDesafio } from '@/lib/acesso/passkeys';
import { meioCaminho } from '@/lib/acesso/sessao';

// O desafio para a chave de acesso do painel assinar, no segundo passo (só depois da palavra-passe certa)
export async function POST() {
  if (!(await meioCaminho())) return Response.json({ ok: false, erro: 'Passou o tempo. Escreve outra vez a palavra-passe.' }, { status: 401 });
  const opcoes = await opcoesDoSegundoPasso();
  const resposta = Response.json({ ok: true, opcoes });
  resposta.headers.append('set-cookie', `${COOKIE_DESAFIO}=${guardarDesafio(opcoes.challenge)}; Path=/api/sessao; HttpOnly; SameSite=Strict; Max-Age=300${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
  return resposta;
}
