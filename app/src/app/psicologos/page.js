import { PaginaDoDiretorio, metadadosDoDiretorio } from '@/componentes/PaginaDoDiretorio';

export const dynamic = 'force-dynamic';
export const generateMetadata = () => metadadosDoDiretorio('psicologia');

// O diretório público de psicologos (componentes/PaginaDoDiretorio.js)
export default function Psicologos({ searchParams }) {
  return <PaginaDoDiretorio profissao="psicologia" searchParams={searchParams} />;
}
