import { obterCliente } from '@/lib/base/bd';
import { marcarDominio } from '@/lib/presenca/dominiosPedidos';
import { republicarSePublicado } from '@/lib/sites/publicar';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// No painel, o domínio tratado por nós (lib/presenca/dominiosPedidos.js): { acao: 'registado' } depois de o registares na
// OVHcloud e de apontares o DNS (passa a ser o domínio do site, e um site publicado publica-se logo nele), ou
// { acao: 'cancelar' } para tirar o pedido
export async function POST(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

  const corpo = await pedido.json().catch(() => null);
  const { dados, erro } = marcarDominio(cliente, corpo?.acao);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  if (corpo.acao === 'registado') await republicarSePublicado({ ...cliente, dados });
  return Response.json({ ok: true, dominio: dados.dominio ?? '', dominioPorNos: dados.dominioPorNos ?? null });
}
