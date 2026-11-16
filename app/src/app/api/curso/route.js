import { randomBytes } from 'node:crypto';
import { after } from 'next/server';
import { inscreverNoCurso } from '@/lib/base/bd';
import { emailConfigurado, enviarEmail } from '@/lib/base/email';
import { mensagemDeConfirmacaoDoCurso, normalizarInscricaoNoCurso } from '@/lib/publico/cursoEmail';
import { demasiadosPedidos, excedeLimite, excedeLimitePorChave } from '@/lib/base/limites';
import { origemDoPedido, redirecionar } from '@/lib/base/vistas';

/**
 * Pedir o guia «Abrir consultório» por email (lib/publico/cursoEmail.js). Chega do formulário no guia (funciona sem
 * JavaScript: volta para /curso/obrigado) ou em JSON. A resposta é sempre a mesma, esteja ou não o email inscrito: ninguém
 * fica a saber quem pediu. A confirmação vai por email; só os confirmados recebem os cinco emails.
 */
export async function POST(pedido) {
  const emJson = (pedido.headers.get('content-type') ?? '').includes('application/json');
  const responder = (ok, erro = '', estado = 400) =>
    emJson ? Response.json(ok ? { ok: true } : { ok: false, erro }, { status: ok ? 200 : estado }) : redirecionar(ok ? '/curso/obrigado' : '/curso/obrigado?erro=1');

  if (!emailConfigurado()) return responder(false, 'O envio de emails ainda não está ligado. Tenta mais tarde.', 503);
  const espera = excedeLimite('curso', pedido, 10, 60 * 60);
  if (espera) return emJson ? demasiadosPedidos(espera) : responder(false);

  const corpo = emJson ? await pedido.json().catch(() => null) : Object.fromEntries(await pedido.formData().catch(() => new FormData()));
  // Campo escondido: só os robôs o preenchem. Responde como se corresse bem, sem guardar nada.
  if (corpo?.empresa) return responder(true);
  const { inscricao, erro } = normalizarInscricaoNoCurso(corpo);
  if (erro) return responder(false, erro);

  const inscrito = inscreverNoCurso({ ...inscricao, token: randomBytes(24).toString('base64url') });
  // Por confirmar: (re)envia a confirmação, no máximo três vezes por hora para o mesmo email
  if (!inscrito.confirmadoEm && !excedeLimitePorChave('curso-email', inscricao.email, 3, 60 * 60)) {
    const mensagem = mensagemDeConfirmacaoDoCurso(inscrito.token, await origemDoPedido());
    after(() => enviarEmail({ para: inscrito.email, ...mensagem }));
  }
  return responder(true);
}
