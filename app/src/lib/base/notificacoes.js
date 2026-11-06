import webpush from 'web-push';
import { apagarSubscricao, apagarSubscricaoCliente, listarSubscricoes, subscricoesDoCliente } from './bd';
import { configPrincipal } from '../sites/modelo';

// Notificações no telemóvel (Web Push) para o painel e para a app "O meu consultório", instalados como apps.
// Precisam das chaves VAPID no .env.local.
export const chavePublica = () => process.env.VAPID_PUBLICA ?? '';

function configurado() {
  const { VAPID_PUBLICA, VAPID_PRIVADA, VAPID_CONTACTO } = process.env;
  if (!VAPID_PUBLICA || !VAPID_PRIVADA) return false;
  try {
    webpush.setVapidDetails(VAPID_CONTACTO || `mailto:${configPrincipal().email}`, VAPID_PUBLICA, VAPID_PRIVADA);
    return true;
  } catch (erro) {
    console.error(`Chaves VAPID inválidas no .env.local: ${erro.message}`);
    return false;
  }
}

// A subscrição vem do browser (pushManager.subscribe): o endereço do serviço de notificações e as duas chaves
export const subscricaoValida = (corpo) =>
  typeof corpo?.endpoint === 'string' &&
  corpo.endpoint.length <= 1000 &&
  /^https:\/\/\S+$/.test(corpo.endpoint) &&
  typeof corpo.keys?.p256dh === 'string' &&
  typeof corpo.keys?.auth === 'string';

// O cliente mudou o site na app: avisa-te, para poderes ver o que mudou
export const avisarAlteracao = (cliente, oQueMudou) =>
  notificarAdmin({
    titulo: `${cliente.dados.nome} mudou o site`,
    texto: oQueMudou,
    url: `/painel/${cliente.id}`,
    tag: `alterado-${cliente.id}`,
  });

/**
 * Envia a notificação para cada aparelho. Devolve quantas chegaram.
 * Nunca lança erros: uma notificação perdida não pode estragar um pedido.
 * apagar: para esquecer os aparelhos que já não as querem receber.
 */
async function enviar(subscricoes, { titulo, texto, url, tag, acoes }, apagar) {
  if (!configurado()) return 0;
  // acoes: os botões da notificação (onde o telemóvel os mostra), { acao, titulo, url }; sem url, o botão só a fecha
  const corpo = JSON.stringify({ titulo, texto, url, tag, ...(acoes ? { acoes } : {}) });
  const resultados = await Promise.allSettled(
    subscricoes.map((subscricao) => webpush.sendNotification(subscricao, corpo, { TTL: 24 * 60 * 60, timeout: 5000 })),
  );

  let enviadas = 0;
  resultados.forEach((resultado, i) => {
    if (resultado.status === 'fulfilled') enviadas++;
    // 404 e 410: o aparelho cancelou as notificações ou a app foi desinstalada
    else if ([404, 410].includes(resultado.reason?.statusCode)) apagar(subscricoes[i].endpoint);
    else console.error(`Notificação não enviada: ${resultado.reason?.message}`);
  });
  return enviadas;
}

// Para todos os aparelhos onde ativaste as notificações do painel
export const notificarAdmin = (mensagem) => enviar(listarSubscricoes(), mensagem, apagarSubscricao);

// Para os aparelhos onde o cliente ativou as notificações da app "O meu consultório"
export const notificarCliente = (clienteId, mensagem) => enviar(subscricoesDoCliente(clienteId), mensagem, apagarSubscricaoCliente);
