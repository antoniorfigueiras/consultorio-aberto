import { PaginaDoDiretorio, metadadosDoDiretorio } from '@/componentes/publico/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => metadadosDoDiretorio('terapia-da-fala');

// O diretório público de terapeutas-da-fala (componentes/publico/PaginaDoDiretorio.js)
export default function TerapeutasDaFala({ searchParams }) {
  return <PaginaDoDiretorio profissao="terapia-da-fala" searchParams={searchParams} />;
}
