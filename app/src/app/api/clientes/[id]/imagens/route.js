import { obterCliente } from '@/lib/base/bd';
import { juntarImagem, porEmPrimeiro, tirarImagem, TIPOS_DE_IMAGEM } from '@/lib/imagens/imagens';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// O logótipo e as fotografias do consultório, no painel. Como o retrato, só aparecem no site depois de publicar.

async function clienteDoPedido(params) {
  const { id } = await params;
  return obterCliente(id);
}

const semCliente = () => Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

// Juntar: formulário com tipo (logotipo ou galeria) e ficheiro
export async function POST(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const cliente = await clienteDoPedido(params);
  if (!cliente) return semCliente();
  const formulario = await pedido.formData().catch(() => null);
  const resultado = await juntarImagem(cliente, String(formulario?.get('tipo') ?? ''), formulario?.get('ficheiro'), String(formulario?.get('membro') ?? ''));
  if (resultado.erro) return Response.json({ ok: false, erro: resultado.erro }, { status: 400 });
  return Response.json({ ok: true, cliente: resultado.cliente });
}

// Tirar: { tipo, nome }
export async function DELETE(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const cliente = await clienteDoPedido(params);
  if (!cliente) return semCliente();
  const { tipo, nome } = await pedido.json().catch(() => ({}));
  if (!TIPOS_DE_IMAGEM.includes(tipo)) return Response.json({ ok: false, erro: 'Tipo de imagem desconhecido.' }, { status: 400 });
  return Response.json({ ok: true, cliente: tirarImagem(cliente, tipo, String(nome ?? '')) });
}

// Pôr uma fotografia do consultório em primeiro: { nome }
export async function PATCH(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const cliente = await clienteDoPedido(params);
  if (!cliente) return semCliente();
  const { nome } = await pedido.json().catch(() => ({}));
  return Response.json({ ok: true, cliente: porEmPrimeiro(cliente, String(nome ?? '')) });
}
