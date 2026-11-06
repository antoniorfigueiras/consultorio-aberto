// A mensagem de boas-vindas, quando o site vai para o ar pela primeira vez (app/api/clientes/[id]/publicar): o site, o
// link de entrada na app e os passos para a pôr pronta no telemóvel. Vai por email (se estiver ligado) e fica no painel
// para enviar por WhatsApp. Os mesmos passos servem para um link novo do painel («Acesso do cliente»).
// Corre no browser e no servidor (sem nada do Node).
//
// A ordem dos passos é a que funciona no iPhone: a app instalada não fica com a sessão do Safari, mas a chave de
// acesso (a impressão digital ou o rosto) serve nas duas, e as notificações só funcionam na app instalada.
import { emailComMarca } from '../base/emailHtml.js';

const primeiroNome = (nome = '') => String(nome).trim().split(/\s+/)[0] ?? '';

/** Os passos, depois de abrir o link: em linhas de texto, numeradas */
export function passosDaApp({ link, app }) {
  return [
    `1. Abre este link no telemóvel e toca em «Entrar» (serve uma vez e vale 7 dias):\n${link}`,
    '2. Ativa a entrada com a impressão digital ou o rosto, que a app te propõe logo no topo. Da próxima vez, entras sem link.',
    '3. Instala a app no ecrã principal. No Android, toca em «Instalar» na própria app. No iPhone, no Safari, toca em Partilhar e depois em «Adicionar ao ecrã principal».',
    '4. Abre a app pelo ícone e liga as notificações: à segunda-feira chega o resumo da semana do site, e avisamos-te quando for preciso.',
    `Noutro aparelho, ou se o link passar do prazo, abre ${app} e pede um código por email.`,
  ];
}

/**
 * O site está no ar: { assunto, texto, html }. O texto é o mesmo do WhatsApp.
 * site: o endereço completo do site; link: o link de entrada; app: o endereço da app (…/meu/).
 */
export function mensagemDeBoasVindas({ nome, clinica = false, site, link, app }) {
  const vosso = clinica ? 'vosso' : 'teu';
  const paragrafos = [
    clinica ? 'Olá!' : `Olá, ${primeiroNome(nome)}!`,
    `O ${vosso} site está no ar: ${site}`,
    'Para mudares as vagas, o horário, os textos e as fotografias, há a app O meu consultório. Fica pronta em 2 minutos:',
    ...passosDaApp({ link, app }),
    'Qualquer dúvida, responde a esta mensagem.',
    'Consultório Aberto',
  ];
  const assunto = `O ${vosso} site está no ar`;
  // No email, o link do passo 1 é um botão (com o modelo da marca, lib/base/emailHtml.js)
  const [passo1, ...outrosPassos] = passosDaApp({ link, app });
  const html = emailComMarca({
    assunto,
    resumo: 'E a app fica pronta em 2 minutos.',
    origem: new URL(app).origin,
    blocos: [paragrafos[0], paragrafos[1], paragrafos[2], passo1.split('\n')[0], { botao: 'Entrar na app', url: link }, ...outrosPassos, ...paragrafos.slice(-2)],
  });
  return { assunto, texto: paragrafos.join('\n\n'), html };
}

/** Um link novo do painel, para enviar por WhatsApp: o mesmo, sem a notícia do site */
export function mensagemDoLink({ nome, clinica = false, link, app }) {
  return [
    clinica ? 'Olá!' : `Olá, ${primeiroNome(nome)}!`,
    'Este é o teu acesso à app O meu consultório, onde mudas as vagas, o horário e o site:',
    ...passosDaApp({ link, app }),
  ].join('\n\n');
}
