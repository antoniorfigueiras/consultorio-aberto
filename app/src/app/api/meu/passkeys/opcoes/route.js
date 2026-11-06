import { COOKIE_DESAFIO, guardarDesafio, opcoesDeRegisto } from '@/lib/acesso/passkeys';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// «Ativar Face ID ou impressão digital» (componentes/app/SegurancaMeu.js e componentes/app/ConviteFaceId.js): as opções para o telemóvel criar a chave
export async function POST() {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const opcoes = await opcoesDeRegisto(cliente);
  const resposta = Response.json({ ok: true, opcoes });
  resposta.headers.append('set-cookie', `${COOKIE_DESAFIO}=${guardarDesafio(opcoes.challenge, cliente.id)}; Path=/api/meu; HttpOnly; SameSite=Strict; Max-Age=300${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`);
  return resposta;
}
