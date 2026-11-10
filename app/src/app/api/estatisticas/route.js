import { registarEvento, registarVisitaPrincipal } from '@/lib/numeros/estatisticas';
import { excedeLimite, ipDoPedido } from '@/lib/base/limites';
import { pedirHoraDoSite } from '@/lib/agenda/pedidas';

// Robôs, pré-visualizações de links e browsers sem janela: não são visitas
const ROBO = /bot|crawl|spider|slurp|headless|preview|facebookexternalhit|whatsapp|lighthouse/i;

// Os sites dos clientes enviam aqui as visitas e os toques nos contactos (modelos/site/site.js).
// Responde sempre 204: o site não espera pela resposta, e quem tenta abusar não fica a saber se contou.
export async function POST(pedido) {
  const vazio = new Response(null, { status: 204 });
  if (excedeLimite('estatisticas', pedido, 600, 60 * 60)) return vazio;
  if (ROBO.test(pedido.headers.get('user-agent') ?? '')) return vazio;

  let corpo;
  try {
    corpo = JSON.parse((await pedido.text()).slice(0, 2000));
  } catch {
    return vazio;
  }
  if (!corpo || typeof corpo !== 'object') return vazio;

  // As páginas do Consultório Aberto para psicólogos mandam { principal: a página, de: a origem }
  if (corpo.principal) {
    registarVisitaPrincipal({ ip: ipDoPedido(pedido), pagina: String(corpo.principal), de: corpo.de });
    return vazio;
  }
  const contou = registarEvento({ ip: ipDoPedido(pedido), site: corpo.site, tipo: corpo.tipo, texto: corpo.texto, de: corpo.de });
  // Uma hora livre da agenda: fica pedida (sai do site até o profissional responder) e o profissional recebe «Ficou marcado?». Para ninguém
  // esvaziar a agenda de outro, só conta uma vez por pessoa (o registarEvento) e até 4 por hora do mesmo endereço.
  if (contou && corpo.tipo === 'horario' && corpo.quando && !excedeLimite('pedidas', pedido, 4, 60 * 60)) {
    await pedirHoraDoSite({ site: corpo.site, quem: corpo.quem, quando: corpo.quando });
  }
  return vazio;
}
