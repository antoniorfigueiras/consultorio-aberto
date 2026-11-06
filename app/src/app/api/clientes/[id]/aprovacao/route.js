import { randomBytes } from 'node:crypto';
import { after } from 'next/server';
import { aprovacaoEnviada } from '@/lib/pagamentos/aprovacao';
import { atualizarCliente, definirLinkDeAprovacao, obterCliente } from '@/lib/base/bd';
import { urlPublico } from '@/lib/base/caminhos';
import { emailConfigurado, enviarEmail } from '@/lib/base/email';
import { emailComMarca } from '@/lib/base/emailHtml';
import { eAdmin, hashToken, naoAutorizado } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

// O email com o link para ver e aprovar o site, em texto e em HTML
function mensagem(cliente, link, envios) {
  const primeiroNome = cliente.dados.nome.trim().split(/\s+/)[0];
  const clinica = cliente.dados.tipo === 'clinica';
  const paragrafos = [
    clinica ? 'Olá!' : `Olá, ${primeiroNome}!`,
    envios > 1
      ? `Fizemos as alterações que pediste. O ${clinica ? 'vosso' : 'teu'} site está pronto para veres outra vez:`
      : `O ${clinica ? 'vosso' : 'teu'} site está pronto. Vê-o e diz-nos se o aprovas:`,
    link,
    `O link abre a app O meu consultório, onde vês o site como os pacientes o vão ver. Se gostares, aprovas; se quiseres mudar alguma coisa, pedes lá. ${cliente.dados.piloto === 'sim' ? 'Depois de o aprovares, publicamos.' : 'Depois de o aprovares, pagas a entrada e publicamos.'}`,
    'Consultório Aberto',
  ];
  const assunto = envios > 1 ? `O ${clinica ? 'vosso' : 'teu'} site, com as alterações` : `O ${clinica ? 'vosso' : 'teu'} site está pronto`;
  return {
    assunto,
    texto: paragrafos.join('\n\n'),
    html: emailComMarca({
      assunto,
      origem: new URL(link).origin,
      blocos: [paragrafos[0], paragrafos[1], { botao: envios > 1 ? 'Ver o site com as alterações' : 'Ver e aprovar o site', url: link }, paragrafos[3], paragrafos[4]],
    }),
  };
}

// "Enviar para aprovação" (no painel): guarda a versão do site de agora e cria o link da app, que abre a página de
// aprovação (/meu/aprovar). Cada envio tem o seu link, e o do envio anterior deixa de entrar; as sessões abertas na
// app e o link de acesso do painel ficam como estão. Com o email ligado, o link vai também por email; no painel fica
// para copiar ou enviar por WhatsApp.
export async function POST(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });
  if (cliente.estado !== 'por_rever') return Response.json({ ok: false, erro: 'Este site já está publicado.' }, { status: 409 });

  const token = randomBytes(24).toString('base64url');
  const aprovacao = aprovacaoEnviada(cliente);
  const atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, aprovacao } });
  definirLinkDeAprovacao(cliente.id, hashToken(token));
  const link = `${urlPublico() || (await origemDoPedido())}/meu/entrar?t=${token}&para=aprovar`;

  const email = String(cliente.dados.email ?? '').trim();
  const porEmail = emailConfigurado() && Boolean(email);
  if (porEmail) {
    const { assunto, texto, html } = mensagem(cliente, link, aprovacao.envios);
    after(() => enviarEmail({ para: email, assunto, texto, html }));
  }
  return Response.json({ ok: true, link, porEmail, cliente: { id: atualizado.id, estado: atualizado.estado, dados: { nome: atualizado.dados.nome, aprovacao, piloto: atualizado.dados.piloto ?? '' } } });
}
