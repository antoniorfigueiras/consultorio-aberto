import { notFound, redirect } from 'next/navigation';
import Cabecalho from '@/componentes/Cabecalho';
import Diretorio from '@/componentes/Diretorio';
import ListaParaOGoogle from '@/componentes/ListaParaOGoogle';
import { areas, cidades, comArea, comLingua, daCidade, linguas, noDiretorio, online, resumoParaOGoogle } from '@/lib/diretorio';
import { preLancamento } from '@/lib/lancamento';
import { enderecoDaApp } from '@/lib/rede';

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
  const { cidade: slug } = await params;
  const pagina = paginaDe(slug);
  if (!pagina) return {};
  return {
    title: `${titulo(pagina)} · Consultório Aberto`,
    description: `${titulo(pagina)}: ${resumoParaOGoogle(pagina.aqui)}As vagas são atualizadas pelos próprios psicólogos. Escolha pela área, veja o site e marque diretamente.`,
    // Os filtros (?area=, ?lingua=) mostram a mesma página: o endereço canónico é sempre o sem filtros
    alternates: { canonical: `${enderecoDaApp()}/psicologos/${slug}` },
  };
}

export default async function PsicologosEm({ params, searchParams }) {
  // Antes de abrir (lib/lancamento.js), o diretório está fechado
  if (preLancamento()) redirect('/');
  const { cidade: slug } = await params;
  const { area = '', lingua = '' } = await searchParams;
  const pagina = paginaDe(slug);
  if (!pagina) notFound();

  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <ListaParaOGoogle nome={titulo(pagina)} psicologos={pagina.aqui} />
        <a className="voltar" href="/psicologos">
          ← Todos os psicólogos
        </a>
        <h1 className="titulo-pagina">{titulo(pagina)}</h1>
        <p className="intro">Com as vagas atualizadas por eles. Escolha pela área, veja o site e marque diretamente.</p>
        <Diretorio
          psicologos={comLingua(comArea(pagina.aqui, area), lingua)}
          maisOnline={comLingua(comArea(pagina.maisOnline, area), lingua)}
          cidades={cidades(pagina.todos)}
          temOnline={online(pagina.todos).length > 0}
          areas={areas([...pagina.aqui, ...pagina.maisOnline])}
          area={area}
          linguas={linguas([...pagina.aqui, ...pagina.maisOnline])}
          lingua={lingua}
          atual={slug}
          caminho={`/psicologos/${slug}`}
        />
      </main>
    </>
  );
}
