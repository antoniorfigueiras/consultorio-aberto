import { after } from 'next/server';
import { avisoDePagamento } from '@/lib/pagamentos/cobrancas';
import { notificarAdmin } from '@/lib/base/notificacoes';

// O aviso de pagamento da Eupago (lib/pagamentos/cobrancas.js). Configura-se no backoffice, no canal: "Receber notificação para um
// URL", com https://consultorioaberto.pt/api/pagamentos/eupago. Os parâmetros chegam no endereço (e, por segurança,
// também se leem do corpo, em formulário ou JSON).
async function receber(pedido) {
  const parametros = Object.fromEntries(new URL(pedido.url).searchParams);
  if (pedido.method === 'POST') {
    const texto = await pedido.text().catch(() => '');
    let corpo = {};
    try {
      corpo = JSON.parse(texto);
    } catch {
      corpo = Object.fromEntries(new URLSearchParams(texto));
    }
    if (corpo && typeof corpo === 'object') Object.assign(parametros, corpo);
  }
  const resultado = avisoDePagamento(parametros);
  if (resultado.notificacao) after(() => notificarAdmin(resultado.notificacao));
  return new Response(resultado.estado === 200 ? 'ok' : 'recusado', { status: resultado.estado, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}

export const GET = receber;
export const POST = receber;
