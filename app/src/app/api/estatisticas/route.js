import { registarEvento, registarVisitaPrincipal } from '@/lib/estatisticas';
import { excedeLimite, ipDoPedido } from '@/lib/limites';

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
  registarEvento({ ip: ipDoPedido(pedido), site: corpo.site, tipo: corpo.tipo, texto: corpo.texto, de: corpo.de });
  return vazio;
}
