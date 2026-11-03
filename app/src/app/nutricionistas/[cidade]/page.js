import { PaginaDaCidade, metadadosDaCidade } from '@/componentes/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }) => metadadosDaCidade('nutricao', params);

// /nutricionistas/<cidade> ou /nutricionistas/online (componentes/PaginaDoDiretorio.js)
export default function NutricionistasEm({ params, searchParams }) {
  return <PaginaDaCidade profissao="nutricao" params={params} searchParams={searchParams} />;
}
