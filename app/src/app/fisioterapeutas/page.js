import { PaginaDoDiretorio, metadadosDoDiretorio } from '@/componentes/publico/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => metadadosDoDiretorio('fisioterapia');

// O diretório público de fisioterapeutas (componentes/publico/PaginaDoDiretorio.js)
export default function Fisioterapeutas({ searchParams }) {
  return <PaginaDoDiretorio profissao="fisioterapia" searchParams={searchParams} />;
}
