import { redirect } from 'next/navigation';
import Cabecalho from '@/componentes/Cabecalho';
import Diretorio from '@/componentes/Diretorio';
import ListaParaOGoogle from '@/componentes/ListaParaOGoogle';
import { areas, cidades, comArea, comLingua, linguas, noDiretorio, online, resumoParaOGoogle } from '@/lib/diretorio';
import { preLancamento } from '@/lib/lancamento';
import { enderecoDaApp } from '@/lib/rede';

export const dynamic = 'force-dynamic';
// Os filtros (?area=, ?lingua=) mostram a mesma página: o endereço canónico é sempre o sem filtros
export function generateMetadata() {
  return {
    title: 'Encontrar um psicólogo · Consultório Aberto',
    description: `Psicólogos em Portugal, por cidade e por área. ${resumoParaOGoogle(noDiretorio())}As vagas são atualizadas pelos próprios psicólogos. Consultas presenciais e online.`,
    alternates: { canonical: `${enderecoDaApp()}/psicologos` },
  };
}

// Diretório público, para pacientes: todos os psicólogos publicados que não pediram para sair.
// Antes de abrir (lib/lancamento.js), ainda não há ninguém: leva à página principal.
export default async function Psicologos({ searchParams }) {
  if (preLancamento()) redirect('/');
  const { area = '', lingua = '' } = await searchParams;
  const todos = noDiretorio();

  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <ListaParaOGoogle nome="Psicólogos em Portugal" psicologos={todos} />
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
