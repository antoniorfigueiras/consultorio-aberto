import { paraODominio } from '@/lib/presenca/sites';
import { redirecionar } from '@/lib/base/vistas';

// O endereço antigo dos sites, /sites/<endereço>/, que está nos cartões e cartazes já impressos: leva ao novo,
// consultorioaberto.pt/<endereço>/, com o mesmo caminho, ou ao domínio do cliente, se tiver um (em produção)
export async function GET(pedido, { params }) {
  const { slug, ficheiro = [] } = await params;
  const pesquisa = new URL(pedido.url).search;
  return paraODominio(slug, ficheiro, pesquisa) ?? redirecionar(`/${encodeURIComponent(slug)}/${ficheiro.map(encodeURIComponent).join('/')}${pesquisa}`, 308);
}
