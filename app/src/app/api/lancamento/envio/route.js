import { contarPorAvisar, guardarEnvioLancamento } from '@/lib/bd';
import { emailConfigurado } from '@/lib/email';
import { enviarLote, maximoPorDia, preLancamento } from '@/lib/lancamento';
import { eAdmin, naoAutorizado } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

const MAXIMO_ASSUNTO = 120;
const MAXIMO_TEXTO = 3000;

// O dia do lançamento: envia o email a toda a lista confirmada (no painel). Carregar outra vez continua o envio.
export async function POST(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  if (!emailConfigurado()) return Response.json({ ok: false, erro: 'O envio de emails ainda não está ligado (ver producao/LEIA-ME.md, passo 9).' }, { status: 503 });
  // Ainda em pré-lançamento, o /comecar punha quem chega pelo email outra vez na lista
  if (preLancamento()) {
    return Response.json({ ok: false, erro: 'Antes de avisares, muda "preLancamento" para false em modelos/principal/config.json: assim o /comecar já aceita pedidos.' }, { status: 409 });
  }

  const corpo = await pedido.json().catch(() => null);
  const assunto = String(corpo?.assunto ?? '').trim();
  const texto = String(corpo?.texto ?? '').replace(/\r\n/g, '\n').trim();
  if (!assunto || assunto.length > MAXIMO_ASSUNTO) return Response.json({ ok: false, erro: `Escreve o assunto (até ${MAXIMO_ASSUNTO} caracteres).` }, { status: 400 });
  if (!texto || texto.length > MAXIMO_TEXTO) return Response.json({ ok: false, erro: `Escreve a mensagem (até ${MAXIMO_TEXTO} caracteres).` }, { status: 400 });
  if (!contarPorAvisar()) return Response.json({ ok: false, erro: 'Não há ninguém por avisar na lista.' }, { status: 400 });

  guardarEnvioLancamento({ assunto, texto });
  const { enviados, faltam } = await enviarLote(await origemDoPedido());
  return Response.json({ ok: true, enviados, faltam, maximoPorDia: maximoPorDia() });
}
