import { PaginaDaCidade, metadadosDaCidade } from '@/componentes/publico/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = ({ params }) => metadadosDaCidade('terapia-da-fala', params);

// /terapeutas-da-fala/<cidade> ou /terapeutas-da-fala/online (componentes/publico/PaginaDoDiretorio.js)
export default function TerapeutasDaFalaEm({ params, searchParams }) {
  return <PaginaDaCidade profissao="terapia-da-fala" params={params} searchParams={searchParams} />;
}
