import { randomBytes, randomInt } from 'node:crypto';
import { after } from 'next/server';
import { resumoDoCodigo } from '@/lib/acesso/acesso';
import { clientePorEmail, guardarCodigoDeEntrada, guardarLinkDeEmail } from '@/lib/base/bd';
import { urlPublico } from '@/lib/base/caminhos';
import { emailConfigurado, enviarEmail } from '@/lib/base/email';
import { emailComMarca } from '@/lib/base/emailHtml';
import { demasiadosPedidos, excedeLimite, excedeLimitePorChave } from '@/lib/base/limites';
import { hashToken } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

// O código e o link valem meia hora e servem uma vez: o link só se gasta com o toque em «Entrar», por isso os programas
// de email que abrem os links para os verificar não o gastam (lib/acesso/acesso.js)
const VALIDADE = 30 * 60_000;

// A mensagem com o código e o link, em texto e em HTML
function mensagem(cliente, codigo, link) {
  const primeiroNome = cliente.dados.nome.trim().split(/\s+/)[0];
  const codigoLegivel = `${codigo.slice(0, 3)} ${codigo.slice(3)}`;
  const paragrafos = [
    `Olá, ${primeiroNome}!`,
    'Para entrares na app O meu consultório, escreve este código no ecrã de entrada:',
    codigoLegivel,
    'Ou abre este link:',
    link,
    'O código e o link funcionam durante 30 minutos e servem uma vez.',
    'Se não pediste este email, podes ignorá-lo: sem o código ou o link, ninguém entra.',
    'Consultório Aberto',
  ];
  const assunto = 'O teu código para entrar na app O meu consultório';
  return {
    assunto,
    texto: paragrafos.join('\n\n'),
    html: emailComMarca({
      assunto,
      resumo: `O código: ${codigoLegivel}. Vale 30 minutos.`,
      origem: new URL(link).origin,
      blocos: [
        paragrafos[0],
        paragrafos[1],
        { codigo: codigoLegivel },
        'Ou toca no botão:',
        { botao: 'Entrar na app', url: link },
        { nota: `${paragrafos[5]} ${paragrafos[6]}` },
      ],
    }),
  };
}

// Quem quer entrar noutro aparelho (ou perdeu o acesso) pede um código, para o email que nos deu. A resposta é sempre
// a mesma, exista ou não o email, e o email sai depois de responder: assim ninguém fica a saber quem é cliente. O
// pedido não termina as sessões abertas nem desativa o link enviado pelo painel.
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
  // No máximo três emails por hora para o mesmo endereço: ninguém consegue encher a caixa de outra pessoa
  if (cliente && !excedeLimitePorChave('link-email-destino', email, 3, 60 * 60)) {
    const token = randomBytes(24).toString('base64url');
    const codigo = String(randomInt(0, 1_000_000)).padStart(6, '0');
    guardarLinkDeEmail(cliente.id, hashToken(token), Date.now() + VALIDADE);
    guardarCodigoDeEntrada(cliente.id, resumoDoCodigo(cliente.id, codigo), Date.now() + VALIDADE);
    const link = `${urlPublico() || (await origemDoPedido())}/meu/entrar?t=${token}`;
    const { assunto, texto, html } = mensagem(cliente, codigo, link);
    after(() => enviarEmail({ para: email, assunto, texto, html }));
  }
  return Response.json({ ok: true });
}
