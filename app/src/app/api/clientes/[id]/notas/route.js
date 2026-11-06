import { guardarNotas, obterCliente } from '@/lib/base/bd';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

const MAXIMO_NOTAS = 5000;

// As tuas notas sobre o cliente (só tu as vês, no painel)
export async function PUT(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

  const corpo = await pedido.json().catch(() => null);
  const notas = String(corpo?.notas ?? '').replace(/\r\n/g, '\n').trim();
  if (notas.length > MAXIMO_NOTAS) return Response.json({ ok: false, erro: `As notas podem ter até ${MAXIMO_NOTAS} caracteres.` }, { status: 400 });

  guardarNotas(cliente.id, notas);
  return Response.json({ ok: true, notas });
}
