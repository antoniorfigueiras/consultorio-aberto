import { PaginaDoDiretorio, metadadosDoDiretorio } from '@/componentes/publico/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => metadadosDoDiretorio('nutricao');

// O diretório público de nutricionistas (componentes/publico/PaginaDoDiretorio.js)
export default function Nutricionistas({ searchParams }) {
  return <PaginaDoDiretorio profissao="nutricao" searchParams={searchParams} />;
}
