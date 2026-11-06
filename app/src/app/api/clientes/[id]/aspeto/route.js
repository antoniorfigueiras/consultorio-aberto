import { guardarIdentidade, previaComIdentidade } from '@/lib/sites/aspetoDoSite';
import { obterCliente } from '@/lib/base/bd';
import { respostaHtml } from '@/lib/sites/modelo';
import { republicarSePublicado } from '@/lib/sites/publicar';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// No painel, o aspeto do site (lib/sites/aspetoDoSite.js): POST { identidade } devolve a pré-visualização, sem guardar;
// PUT { identidade } guarda-a e, com o site publicado, publica-o logo
async function clienteDoPedido(params) {
  if (!(await eAdmin())) return { resposta: naoAutorizado() };
  const { id } = await params;
  const cliente = obterCliente(id);
  return cliente ? { cliente } : { resposta: Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 }) };
}

export async function POST(pedido, { params }) {
  const { cliente, resposta } = await clienteDoPedido(params);
  if (resposta) return resposta;
  const corpo = await pedido.json().catch(() => null);
  const html = previaComIdentidade(cliente, corpo?.identidade);
  return html ? respostaHtml(html) : new Response('Aspeto inválido', { status: 400 });
}

export async function PUT(pedido, { params }) {
  const { cliente, resposta } = await clienteDoPedido(params);
  if (resposta) return resposta;
  const corpo = await pedido.json().catch(() => null);
  const { dados, erro } = guardarIdentidade(cliente, corpo?.identidade);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  await republicarSePublicado({ ...cliente, dados });
  return Response.json({ ok: true, identidade: dados.identidade, anteriores: dados.identidadesAnteriores });
}
