import { cobrancaDoCliente, cobrancaParaOBrowser, pagar } from '@/lib/pagamentos/cobrancas';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// Pagar a entrada na página de aprovação (lib/pagamentos/cobrancas.js): POST { metodo: 'multibanco' } ou { metodo: 'mbway', telemovel }
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const espera = excedeLimite('pagamento', pedido, 20, 10 * 60);
  if (espera) return demasiadosPedidos(espera);
  const corpo = await pedido.json().catch(() => null);
  const resultado = await pagar(cliente, { metodo: corpo?.metodo, telemovel: corpo?.telemovel });
  if (resultado.erro) return Response.json({ ok: false, erro: resultado.erro }, { status: resultado.estado });
  return Response.json({ ok: true, cobranca: cobrancaParaOBrowser(resultado.cobranca) });
}

// Se um pedido já foi pago (GET ?id=…): a página pergunta enquanto espera pelo MB Way
export async function GET(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const cobranca = cobrancaDoCliente(cliente, new URL(pedido.url).searchParams.get('id'));
  if (!cobranca) return Response.json({ ok: false, erro: 'Pedido não encontrado.' }, { status: 404 });
  return Response.json({ ok: true, cobranca: cobrancaParaOBrowser(cobranca) }, { headers: { 'cache-control': 'no-store' } });
}
