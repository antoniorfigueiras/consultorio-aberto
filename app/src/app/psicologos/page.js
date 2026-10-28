import Cabecalho from '@/componentes/Cabecalho';
import Diretorio from '@/componentes/Diretorio';
import { areas, cidades, comArea, comLingua, linguas, noDiretorio, online } from '@/lib/diretorio';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Encontrar um psicólogo · Consultório Aberto',
  description: 'Psicólogos em Portugal, por cidade e por área, com as vagas atualizadas por eles. Consultas presenciais e online.',
};

// Diretório público, para pacientes: todos os psicólogos publicados que não pediram para sair
export default async function Psicologos({ searchParams }) {
  const { area = '', lingua = '' } = await searchParams;
  const todos = noDiretorio();

  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Encontrar um psicólogo</h1>
        <p className="intro">Psicólogos com as vagas atualizadas por eles. Escolha pela cidade ou pela área, veja o site e marque diretamente.</p>
        <Diretorio
          psicologos={comLingua(comArea(todos, area), lingua)}
          cidades={cidades(todos)}
          temOnline={online(todos).length > 0}
          areas={areas(todos)}
          area={area}
          linguas={linguas(todos)}
          lingua={lingua}
          atual=""
          caminho="/psicologos"
        />
      </main>
    </>
  );
}
