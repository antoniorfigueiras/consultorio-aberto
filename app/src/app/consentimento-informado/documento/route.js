import { urlPublico } from '@/lib/base/caminhos';
import { DOCUMENTOS_GRATIS, documentoGratis, lerFormulario } from '@/lib/publico/consentimento';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { respostaHtml } from '@/lib/sites/modelo';
import { origemDoPedido, redirecionar } from '@/lib/base/vistas';

// O documento da ferramenta grátis (lib/publico/consentimento.js). Chega por POST, para os dados não ficarem no endereço
// (nem nos registos do servidor). Não guarda nada.
export async function POST(pedido) {
  const espera = excedeLimite('consentimento', pedido, 60, 60 * 60);
  if (espera) return demasiadosPedidos(espera);

  const formulario = await pedido.formData().catch(() => new FormData());
  const peca = String(formulario.get('peca') ?? '');
  if (!Object.hasOwn(DOCUMENTOS_GRATIS, peca)) return redirecionar('/consentimento-informado');
  const { respostas, passo } = lerFormulario(formulario);
  if (!respostas) return redirecionar(`/consentimento-informado?erro=${passo}#formulario`);
  return respostaHtml(await documentoGratis(peca, respostas, urlPublico() || (await origemDoPedido())));
}

// Quem abre este endereço diretamente volta ao formulário
export const GET = () => redirecionar('/consentimento-informado');
