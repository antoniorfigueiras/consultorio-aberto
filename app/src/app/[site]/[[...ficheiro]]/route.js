import { servirSite } from '@/lib/presenca/sites';

// Os sites publicados sem domínio próprio: consultorioaberto.pt/<endereço>/ (os ficheiros em publicar/clientes).
// As páginas da app têm prioridade, e os endereços delas não podem ser de nenhum cliente (lib/sites/enderecos.js).
export async function GET(pedido, { params }) {
  const { site, ficheiro = [] } = await params;
  return servirSite(pedido, site, ficheiro);
}
