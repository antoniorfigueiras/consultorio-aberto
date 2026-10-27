import { notFound } from 'next/navigation';
import Cabecalho from '@/componentes/Cabecalho';
import Diretorio from '@/componentes/Diretorio';
import { areas, cidades, comArea, daCidade, noDiretorio, online } from '@/lib/diretorio';

export const dynamic = 'force-dynamic';

// /psicologos/online, ou uma cidade (/psicologos/braga). Uma cidade sem ninguém no diretório não existe.
function paginaDe(slug) {
  const todos = noDiretorio();
  if (slug === 'online') return { todos, nome: 'online', aqui: online(todos), maisOnline: [] };
  const cidade = cidades(todos).find((c) => c.slug === slug);
  if (!cidade) return null;
  const aqui = daCidade(todos, slug);
  return { todos, nome: cidade.nome, aqui, maisOnline: online(todos).filter((cliente) => !aqui.includes(cliente)) };
}

const titulo = (pagina) => (pagina.nome === 'online' ? 'Psicólogos com consultas online' : `Psicólogos em ${pagina.nome}`);

export async function generateMetadata({ params }) {
  const pagina = paginaDe((await params).cidade);
  if (!pagina) return {};
  return {
    title: `${titulo(pagina)} · Consultório Aberto`,
    description: `${titulo(pagina)}, com as vagas atualizadas por eles. Escolha pela área, veja o site e marque diretamente.`,
  };
}

export default async function PsicologosEm({ params, searchParams }) {
  const { cidade: slug } = await params;
  const { area = '' } = await searchParams;
  const pagina = paginaDe(slug);
  if (!pagina) notFound();

  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/psicologos">
          ← Todos os psicólogos
        </a>
        <h1 className="titulo-pagina">{titulo(pagina)}</h1>
        <p className="intro">Com as vagas atualizadas por eles. Escolha pela área, veja o site e marque diretamente.</p>
        <Diretorio
          psicologos={comArea(pagina.aqui, area)}
          maisOnline={comArea(pagina.maisOnline, area)}
          cidades={cidades(pagina.todos)}
          temOnline={online(pagina.todos).length > 0}
          areas={areas([...pagina.aqui, ...pagina.maisOnline])}
          area={area}
          atual={slug}
          caminho={`/psicologos/${slug}`}
        />
      </main>
    </>
  );
}
