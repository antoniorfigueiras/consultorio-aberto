import { PaginaDaCidade, metadadosDaCidade } from '@/componentes/publico/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }) => metadadosDaCidade('nutricao', params);

// /nutricionistas/<cidade> ou /nutricionistas/online (componentes/publico/PaginaDoDiretorio.js)
export default function NutricionistasEm({ params, searchParams }) {
  return <PaginaDaCidade profissao="nutricao" params={params} searchParams={searchParams} />;
}
