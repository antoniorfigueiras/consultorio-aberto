import { PaginaDaCidade, metadadosDaCidade } from '@/componentes/publico/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }) => metadadosDaCidade('psicologia', params);

// /psicologos/<cidade> ou /psicologos/online (componentes/publico/PaginaDoDiretorio.js)
export default function PsicologosEm({ params, searchParams }) {
  return <PaginaDaCidade profissao="psicologia" params={params} searchParams={searchParams} />;
}
