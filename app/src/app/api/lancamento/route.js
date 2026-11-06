import { randomBytes } from 'node:crypto';
import { after } from 'next/server';
import { emailBase, emailBaseNaLista, inscreverNaLista } from '@/lib/base/bd';
import { emailConfigurado, enviarEmail } from '@/lib/base/email';
import { colegaQueConvida, mensagemDeConfirmacao, normalizarInscricao } from '@/lib/publico/lancamento';
import { demasiadosPedidos, excedeLimite, excedeLimitePorChave } from '@/lib/base/limites';
import { origemDoPedido, redirecionar } from '@/lib/base/vistas';

/**
 * Inscrição na lista de lançamento. Chega do formulário da página principal (funciona sem JavaScript: volta para
 * /lancamento/obrigado) ou do último passo do /comecar, em JSON. A resposta é sempre a mesma, esteja ou não o email
 * na lista: ninguém fica a saber quem se inscreveu. A confirmação vai por email, e só os confirmados recebem o aviso.
 * Com o código da ligação de um colega (colega), a inscrição fica ligada a ele, se for mesmo um email novo na lista:
 * não conta quem já lá estava (com outra variante do email), nem quem se convida a si próprio.
 */
export async function POST(pedido) {
  const emJson = (pedido.headers.get('content-type') ?? '').includes('application/json');
  const responder = (ok, erro = '', estado = 400) =>
    emJson ? Response.json(ok ? { ok: true } : { ok: false, erro }, { status: ok ? 200 : estado }) : redirecionar(ok ? '/lancamento/obrigado' : '/lancamento/obrigado?erro=1');

  if (!emailConfigurado()) return responder(false, 'O envio de emails ainda não está ligado. Tenta mais tarde.', 503);
  const espera = excedeLimite('lista', pedido, 10, 60 * 60);
  if (espera) return emJson ? demasiadosPedidos(espera) : responder(false);

  const corpo = emJson ? await pedido.json().catch(() => null) : Object.fromEntries(await pedido.formData().catch(() => new FormData()));
  // Campo escondido: só os robôs o preenchem. Responde como se corresse bem, sem guardar nada.
  if (corpo?.empresa) return responder(true);
  const { inscricao, erro } = normalizarInscricao(corpo);
  if (erro) return responder(false, erro);

  const colega = colegaQueConvida(corpo?.colega);
  const base = emailBase(inscricao.email);
  const convidadoPor = colega && colega.emailBase !== base && !emailBaseNaLista(base) ? colega.id : null;
  const inscrito = inscreverNaLista({ ...inscricao, convidadoPor, token: randomBytes(24).toString('base64url') });
  // Por confirmar: (re)envia a confirmação, no máximo três vezes por hora para o mesmo email
  if (!inscrito.confirmadoEm && !excedeLimitePorChave('lista-email', inscricao.email, 3, 60 * 60)) {
    const mensagem = mensagemDeConfirmacao(inscrito.token, await origemDoPedido());
    after(() => enviarEmail({ para: inscrito.email, ...mensagem }));
  }
  return responder(true);
}
