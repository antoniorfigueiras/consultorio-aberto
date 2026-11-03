import { PaginaDaCidade, metadadosDaCidade } from '@/componentes/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }) => metadadosDaCidade('fisioterapia', params);

// /fisioterapeutas/<cidade> ou /fisioterapeutas/online (componentes/PaginaDoDiretorio.js)
export default function FisioterapeutasEm({ params, searchParams }) {
  return <PaginaDaCidade profissao="fisioterapia" params={params} searchParams={searchParams} />;
}
