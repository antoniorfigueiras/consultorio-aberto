import { randomBytes } from 'node:crypto';
import { after } from 'next/server';
import { mensagemDeBoasVindas } from '@/lib/acesso/boasVindas';
import { faltaLegal, listaDoQueFalta } from '@/lib/pagamentos/aprovacao';
import { definirToken, marcarPublicado, obterCliente } from '@/lib/base/bd';
import { urlPublico } from '@/lib/base/caminhos';
import { emailConfigurado, enviarEmail } from '@/lib/base/email';
import { notificarCliente } from '@/lib/base/notificacoes';
import { enderecoCompleto } from '@/lib/publico/rede';
import { publicarCliente } from '@/lib/sites/publicar';
import { eAdmin, hashToken, naoAutorizado } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

// Gera o site estático do cliente em publicar/clientes/<slug>. Da primeira vez, dá as boas-vindas ao cliente.
export async function POST(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });
  const primeiraVez = !cliente.publicadoEm && cliente.estado === 'por_rever';

  try {
    await publicarCliente(cliente);
  } catch (erro) {
    return Response.json({ ok: false, erro: `Não foi possível publicar: ${erro.message}` }, { status: 500 });
  }

  const publicado = marcarPublicado(cliente.id);
  const boasVindas = primeiraVez ? await darAsBoasVindas(publicado) : null;
  return Response.json({ ok: true, cliente: publicado, endereco: `/${publicado.slug}/`, aviso: avisoLegal(publicado.dados), boasVindas });
}

// O site está no ar: um link de entrada novo (lib/acesso/boasVindas.js), sem terminar as sessões que o cliente já tem
// abertas (da aprovação), com os passos para pôr a app pronta. Vai por email, se estiver ligado, e numa notificação, se a
// app já as tiver ligadas; no painel fica a mensagem para enviar por WhatsApp.
async function darAsBoasVindas(cliente) {
  const token = randomBytes(24).toString('base64url');
  definirToken(cliente.id, hashToken(token));
  const origem = urlPublico() || (await origemDoPedido());
  const link = `${origem}/meu/entrar?t=${token}`;
  const mensagem = mensagemDeBoasVindas({
    nome: cliente.dados.nome,
    clinica: cliente.dados.tipo === 'clinica',
    site: enderecoCompleto(cliente, origem),
    link,
    app: `${origem}/meu/`,
  });

  const email = String(cliente.dados.email ?? '').trim();
  const porEmail = emailConfigurado() && Boolean(email);
  after(async () => {
    if (porEmail) await enviarEmail({ para: email, assunto: mensagem.assunto, texto: mensagem.texto, html: mensagem.html }).catch(() => {});
    await notificarCliente(cliente.id, { titulo: mensagem.assunto, texto: 'Já o podes partilhar com os teus pacientes.', url: '/meu/', tag: 'boas-vindas' }).catch(() => {});
  });
  return { link, porEmail, email: porEmail ? email : '', texto: mensagem.texto };
}

// A lei obriga a mostrar no site o registo na ERS, o NIF e a morada onde o profissional está estabelecido
// (ver pesquisa/06-revisao-juridica.md). O site publica-se na mesma, para não bloquear uma correção urgente, mas fica o aviso.
function avisoLegal(dados) {
  const falta = faltaLegal(dados);
  if (!falta.length) return '';
  const pronome = falta.length > 1 ? 'os' : falta[0].artigo;
  return `Falta ${listaDoQueFalta(falta)}: a lei obriga a mostrá-l${pronome} no site. Pede-${pronome} ao cliente e publica outra vez.`;
}
