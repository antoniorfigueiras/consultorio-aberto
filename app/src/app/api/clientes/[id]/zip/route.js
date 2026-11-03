import { obterCliente } from '@/lib/bd';
import { conteudoParaLevar } from '@/lib/publicar';
import { eAdmin, naoAutorizado } from '@/lib/sessao';
import { naoEncontrado } from '@/lib/vistas';
import { criarZip } from '@/lib/zip';

// O que é do cliente (os textos, as fotografias e os dados) num zip, para lho enviares quando cancela o serviço (termos,
// "Cancelar"). O desenho e o código do site não vão.
export async function GET(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return naoEncontrado();

  const zip = criarZip(await conteudoParaLevar(cliente));
  return new Response(zip, {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="conteudo-${cliente.slug}.zip"`,
      'cache-control': 'no-store',
    },
  });
}
