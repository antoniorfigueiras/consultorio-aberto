import { cookies } from 'next/headers';
import { COOKIE_APARELHO, resumoDoAparelho } from '@/lib/acesso';
import { apagarOutrosAparelhos, novaVersaoDasSessoes } from '@/lib/bd';
import { COOKIE_CLIENTE, DURACAO_CLIENTE, clienteDaSessao, criarTokenCliente, naoAutorizado } from '@/lib/sessao';

// «Terminar sessão nos outros aparelhos» (componentes/SegurancaMeu.js): as sessões de todos os aparelhos deixam de
// valer (a marca muda, lib/bd.js), e este fica com uma sessão nova. Os outros precisam de um link novo para entrar.
export async function POST() {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const guardados = await cookies();
  novaVersaoDasSessoes(cliente.id);
  apagarOutrosAparelhos(cliente.id, resumoDoAparelho(guardados.get(COOKIE_APARELHO)?.value ?? ''));
  const resposta = Response.json({ ok: true });
  guardados.set(COOKIE_CLIENTE, criarTokenCliente(cliente.id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: DURACAO_CLIENTE,
  });
  return resposta;
}
