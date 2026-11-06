import nodemailer from 'nodemailer';

// Emails da app (por agora, os links de acesso à app O meu consultório), por SMTP: serve qualquer fornecedor.
// Precisa de EMAIL_SMTP_HOST e EMAIL_REMETENTE no .env.local (ver .env.exemplo). Sem eles, a app não envia emails.
export const emailConfigurado = () => Boolean(process.env.EMAIL_SMTP_HOST && process.env.EMAIL_REMETENTE);

function transporte() {
  const host = process.env.EMAIL_SMTP_HOST;
  const porta = Number(process.env.EMAIL_SMTP_PORTA || 587);
  const local = ['127.0.0.1', 'localhost'].includes(host);
  return nodemailer.createTransport({
    host,
    port: porta,
    // Na 465 a ligação é cifrada desde o início; nas outras, só envia depois de a cifrar (STARTTLS).
    // Sem cifra, só para um servidor no próprio computador (os testes).
    secure: porta === 465,
    requireTLS: porta !== 465 && !local,
    auth: process.env.EMAIL_SMTP_UTILIZADOR ? { user: process.env.EMAIL_SMTP_UTILIZADOR, pass: process.env.EMAIL_SMTP_PALAVRA_PASSE } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

/**
 * Envia um email, em texto e em HTML. Devolve true se o servidor de email o aceitou.
 * sair: nos emails de uma lista, o endereço para sair dela com um clique (os programas de email mostram o botão).
 * Nunca lança erros: um email perdido não pode estragar um pedido.
 */
export async function enviarEmail({ para, assunto, texto, html, sair = '' }) {
  if (!emailConfigurado()) return false;
  try {
    await transporte().sendMail({
      from: process.env.EMAIL_REMETENTE,
      to: para,
      subject: assunto,
      text: texto,
      html,
      textEncoding: 'quoted-printable',
      ...(sair ? { list: { unsubscribe: { url: sair, comment: 'Sair da lista' } }, headers: { 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}),
    });
    return true;
  } catch (erro) {
    console.error(`Email não enviado: ${erro.message}`);
    return false;
  }
}
