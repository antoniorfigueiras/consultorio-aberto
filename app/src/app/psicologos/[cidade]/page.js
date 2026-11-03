import { PaginaDaCidade, metadadosDaCidade } from '@/componentes/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }) => metadadosDaCidade('psicologia', params);

// /psicologos/<cidade> ou /psicologos/online (componentes/PaginaDoDiretorio.js)
export default function PsicologosEm({ params, searchParams }) {
  return <PaginaDaCidade profissao="psicologia" params={params} searchParams={searchParams} />;
}
