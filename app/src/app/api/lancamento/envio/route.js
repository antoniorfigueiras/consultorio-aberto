import { contarPorAvisar, envioLancamento, guardarEnvioLancamento } from '@/lib/base/bd';
import { emailConfigurado } from '@/lib/base/email';
import { LEMBRETES, enviarLote, maximoPorDia, porLembrar, preLancamento } from '@/lib/publico/lancamento';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

const MAXIMO_ASSUNTO = 120;
const MAXIMO_TEXTO = 3000;

// O dia do lançamento: envia o email a toda a lista confirmada (no painel). Carregar outra vez continua o envio.
// Com etapa 1 ou 2, envia um dos lembretes (lib/publico/lancamento.js, LEMBRETES) a quem recebeu o email e ainda não pediu o site.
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
  const etapa = Number(corpo?.etapa ?? 0);
  if (etapa !== 0 && !LEMBRETES[etapa]) return Response.json({ ok: false, erro: 'Esse lembrete não existe.' }, { status: 400 });
  // Um envio de cada vez: um lembrete não interrompe o email do lançamento (nem o outro lembrete) a meio
  const emCurso = envioLancamento();
  if (emCurso && emCurso.etapa !== etapa) {
    return Response.json({ ok: false, erro: 'Ainda há outro envio a meio. Espera que acabe: a app continua-o sozinha, de hora a hora.' }, { status: 409 });
  }
  if (etapa === 0 && !contarPorAvisar()) return Response.json({ ok: false, erro: 'Não há ninguém por avisar na lista.' }, { status: 400 });
  if (etapa !== 0 && !porLembrar(etapa).length) {
    return Response.json({ ok: false, erro: 'Não há ninguém por lembrar: ou já todos pediram o site, ou já receberam este lembrete.' }, { status: 400 });
  }

  guardarEnvioLancamento({ assunto, texto, etapa });
  const { enviados, faltam } = await enviarLote(await origemDoPedido());
  return Response.json({ ok: true, enviados, faltam, maximoPorDia: maximoPorDia() });
}
