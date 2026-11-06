import { emailConfigurado, enviarEmail } from '@/lib/base/email';
import { mensagemDeLancamento } from '@/lib/publico/lancamento';
import { configPrincipal } from '@/lib/sites/modelo';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

// Envia-te o email do lançamento, tal como vai sair, para o veres antes de o mandares à lista (email em config.json)
export async function POST(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  if (!emailConfigurado()) return Response.json({ ok: false, erro: 'O envio de emails ainda não está ligado (ver producao/LEIA-ME.md, passo 9).' }, { status: 503 });
  const corpo = await pedido.json().catch(() => null);
  const assunto = String(corpo?.assunto ?? '').trim();
  const texto = String(corpo?.texto ?? '').replace(/\r\n/g, '\n').trim();
  if (!assunto || !texto) return Response.json({ ok: false, erro: 'Escreve o assunto e a mensagem.' }, { status: 400 });

  const para = configPrincipal().email;
  const enviado = await enviarEmail({ para, ...mensagemDeLancamento({ assunto: `[Teste] ${assunto}`, texto }, { token: 'teste' }, await origemDoPedido()) });
  return enviado ? Response.json({ ok: true, para }) : Response.json({ ok: false, erro: 'O serviço de email recusou o envio. Vê o registo da app.' }, { status: 502 });
}
