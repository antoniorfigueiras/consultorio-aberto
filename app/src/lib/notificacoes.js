import webpush from 'web-push';
import { apagarSubscricao, listarSubscricoes } from './bd';
import { configPrincipal } from './modelo';

// Notificações no telemóvel (Web Push) para o painel instalado como app. Precisam das chaves VAPID no .env.local.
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

// O cliente mudou o site na app: avisa-te, para poderes ver o que mudou
export const avisarAlteracao = (cliente, oQueMudou) =>
  notificarAdmin({
    titulo: `${cliente.dados.nome} mudou o site`,
    texto: oQueMudou,
    url: `/painel/${cliente.id}`,
    tag: `alterado-${cliente.id}`,
  });

/**
 * Envia uma notificação para todos os aparelhos onde ativaste as notificações. Devolve quantas chegaram.
 * Nunca lança erros: uma notificação perdida não pode estragar um pedido.
 */
export async function notificarAdmin({ titulo, texto, url, tag }) {
  if (!configurado()) return 0;
  const subscricoes = listarSubscricoes();
  const corpo = JSON.stringify({ titulo, texto, url, tag });
  const resultados = await Promise.allSettled(
    subscricoes.map((subscricao) => webpush.sendNotification(subscricao, corpo, { TTL: 24 * 60 * 60, timeout: 5000 })),
  );

  let enviadas = 0;
  resultados.forEach((resultado, i) => {
    if (resultado.status === 'fulfilled') enviadas++;
    // 404 e 410: o aparelho cancelou as notificações ou a app foi desinstalada
    else if ([404, 410].includes(resultado.reason?.statusCode)) apagarSubscricao(subscricoes[i].endpoint);
    else console.error(`Notificação não enviada: ${resultado.reason?.message}`);
  });
  return enviadas;
}
