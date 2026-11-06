import { randomBytes } from 'node:crypto';
import { after } from 'next/server';
import { clientePorEmail, guardarLinkDeEmail } from '@/lib/bd';
import { urlPublico } from '@/lib/caminhos';
import { emailConfigurado, enviarEmail } from '@/lib/email';
import { demasiadosPedidos, excedeLimite, excedeLimitePorChave } from '@/lib/limites';
import { escapar } from '@/lib/modelo';
import { hashToken } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

// O link vale durante meia hora e serve uma vez: só o toque em «Entrar» o gasta, e os programas de email que abrem os
// links para os verificar não o gastam (lib/acesso.js)
const VALIDADE = 30 * 60_000;

// A mensagem com o link, em texto e em HTML
function mensagem(cliente, link) {
  const primeiroNome = cliente.dados.nome.trim().split(/\s+/)[0];
  const paragrafos = [
    `Olá, ${primeiroNome}!`,
    'Para entrares na app O meu consultório, abre este link:',
    link,
    'O link funciona durante 30 minutos e serve uma vez. Se usas a app instalada no iPhone, copia o link e cola-o no ecrã de entrada da app.',
    'Se não pediste este email, podes ignorá-lo: sem o link, ninguém entra.',
    'Consultório Aberto',
  ];
  return {
    assunto: 'O teu link para entrar na app O meu consultório',
    texto: paragrafos.join('\n\n'),
    html: paragrafos.map((paragrafo) => (paragrafo === link ? `<p><a href="${escapar(link)}">${escapar(link)}</a></p>` : `<p>${escapar(paragrafo)}</p>`)).join('\n'),
  };
}

// Quem perdeu o acesso à app pede um link novo, para o email que nos deu. A resposta é sempre a mesma, exista ou não
// o email, e o email sai depois de responder: assim ninguém fica a saber quem é cliente. O link novo não termina
// as sessões abertas nem desativa o link enviado pelo painel.
export async function POST(pedido) {
  if (!emailConfigurado()) {
    return Response.json({ ok: false, erro: 'O envio de emails ainda não está ligado. Pede-nos o link por mensagem.' }, { status: 503 });
  }
  const espera = excedeLimite('link-email', pedido, 5, 15 * 60);
  if (espera) return demasiadosPedidos(espera);

  const corpo = await pedido.json().catch(() => null);
  const email = String(corpo?.email ?? '').trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, erro: 'Escreve o email que nos deste.' }, { status: 400 });
  }

  const cliente = clientePorEmail(email);
  // No máximo três links por hora para o mesmo email: ninguém consegue encher a caixa de outra pessoa
  if (cliente && !excedeLimitePorChave('link-email-destino', email, 3, 60 * 60)) {
    const token = randomBytes(24).toString('base64url');
    guardarLinkDeEmail(cliente.id, hashToken(token), Date.now() + VALIDADE);
    const link = `${urlPublico() || (await origemDoPedido())}/meu/entrar?t=${token}`;
    const { assunto, texto, html } = mensagem(cliente, link);
    after(() => enviarEmail({ para: email, assunto, texto, html }));
  }
  return Response.json({ ok: true });
}
