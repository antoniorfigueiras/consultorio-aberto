import { atualizarCliente, obterCliente } from '@/lib/base/bd';
import { guardarFotografia, lerFotografia, temFicheiro } from '@/lib/imagens/fotografias';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

async function clienteDoPedido(params) {
  const { id } = await params;
  return obterCliente(id);
}

const semCliente = () => Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

// Trocar a fotografia a partir do painel
export async function POST(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const cliente = await clienteDoPedido(params);
  if (!cliente) return semCliente();
  // Numa clínica não há retrato: as fotografias são as de cada pessoa da equipa e as do espaço (lib/sites/familias/comuns.js)
  if (cliente.dados.tipo === 'clinica') return Response.json({ ok: false, erro: 'Numa clínica, as fotografias são as de cada pessoa da equipa e as da clínica.' }, { status: 400 });

  const formulario = await pedido.formData().catch(() => null);
  const ficheiro = formulario?.get('fotografia');
  if (!temFicheiro(ficheiro)) return Response.json({ ok: false, erro: 'Escolhe uma fotografia.' }, { status: 400 });

  const fotografia = await lerFotografia(ficheiro);
  if (fotografia.erro) return Response.json({ ok: false, erro: fotografia.erro }, { status: 400 });

  const nome = await guardarFotografia(cliente.slug, fotografia);
  const atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, fotografia: nome } });
  return Response.json({ ok: true, cliente: atualizado });
}

// Tirar a fotografia: o site passa a mostrar as iniciais
export async function DELETE(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const cliente = await clienteDoPedido(params);
  if (!cliente) return semCliente();
  const atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, fotografia: '' } });
  return Response.json({ ok: true, cliente: atualizado });
}
