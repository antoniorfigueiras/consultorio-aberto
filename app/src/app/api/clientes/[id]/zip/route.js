import { obterCliente } from '@/lib/bd';
import { siteParaLevar } from '@/lib/publicar';
import { eAdmin, naoAutorizado } from '@/lib/sessao';
import { naoEncontrado } from '@/lib/vistas';
import { criarZip } from '@/lib/zip';

// O site do cliente num zip, para lho enviares quando cancela o serviço (prometido na página principal)
export async function GET(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return naoEncontrado();

  const zip = criarZip(await siteParaLevar(cliente));
  return new Response(zip, {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="site-${cliente.slug}.zip"`,
      'cache-control': 'no-store',
    },
  });
}
