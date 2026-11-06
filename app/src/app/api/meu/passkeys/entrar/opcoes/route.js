import { excedeLimite } from '@/lib/base/limites';
import { COOKIE_DESAFIO, guardarDesafio, opcoesDeEntrada } from '@/lib/acesso/passkeys';

// «Entrar com Face ID ou impressão digital» (componentes/entrar/EntrarComPasskey.js): o desafio para o telemóvel assinar
export async function POST(pedido) {
  if (excedeLimite('passkey', pedido, 30, 15 * 60)) return Response.json({ ok: false, erro: 'Muitas tentativas seguidas. Espera um bocado.' }, { status: 429 });
  const opcoes = await opcoesDeEntrada();
  const resposta = Response.json({ ok: true, opcoes });
  resposta.headers.append('set-cookie', `${COOKIE_DESAFIO}=${guardarDesafio(opcoes.challenge)}; Path=/api/meu; HttpOnly; SameSite=Strict; Max-Age=300${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
  return resposta;
}
