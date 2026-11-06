import { notFound, redirect } from 'next/navigation';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import Diretorio from '@/componentes/publico/Diretorio';
import ListaParaOGoogle from '@/componentes/publico/ListaParaOGoogle';
import { FILTROS_A_PARTIR_DE, areas, cidades, comArea, comLingua, daCidade, diretorioAberto, linguas, noDiretorio, online, palavrasDoDiretorio, resumoParaOGoogle } from '@/lib/publico/diretorio';
import { preLancamento } from '@/lib/publico/lancamento';
import { profissoesVisiveis } from '@/lib/sites/modelo';
import { enderecoDaApp } from '@/lib/publico/rede';
import { emCidade } from '@/lib/textos/cidades';

// As páginas de um diretório (/psicologos, /nutricionistas, ...): todos os da profissão e cada cidade (ou online).
// Cada profissão tem a sua pasta em src/app, com dois ficheiros que só dizem a profissão.

// Uma profissão escondida não tem diretório. Antes de abrir (lib/publico/lancamento.js), ainda não há ninguém: leva à página principal.
function aberto(profissao) {
  if (!profissoesVisiveis()[profissao]) notFound();
  if (preLancamento()) redirect('/');
}

// Os filtros (?area=, ?lingua=) mostram a mesma página: o endereço canónico é sempre o sem filtros
export function metadadosDoDiretorio(profissao) {
  const p = palavrasDoDiretorio(profissao);
  return {
    title: `Encontrar um ${p.um} · Consultório Aberto`,
    description: `${p.Varios} em Portugal, por cidade e por área. ${resumoParaOGoogle(noDiretorio(profissao), profissao)}As vagas são atualizadas pelos próprios ${p.varios}. Consultas presenciais e online.`,
    alternates: { canonical: `${enderecoDaApp()}${p.caminho}` },
    // Com poucos profissionais, o diretório ainda não se mostra ao Google (lib/publico/diretorio.js, diretorioAberto)
    ...(diretorioAberto(profissao) ? {} : { robots: { index: false } }),
  };
}

// Todos os da profissão publicados que não pediram para sair
export async function PaginaDoDiretorio({ profissao, searchParams }) {
  aberto(profissao);
  const p = palavrasDoDiretorio(profissao);
  const { area = '', lingua = '' } = await searchParams;
  const todos = noDiretorio(profissao);

  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <ListaParaOGoogle nome={`${p.Varios} em Portugal`} profissao={profissao} profissionais={todos} />
        <h1 className="titulo-pagina">Encontrar um {p.um}</h1>
        <p className="intro">
          {p.Varios} com as vagas atualizadas por eles.{todos.length >= FILTROS_A_PARTIR_DE ? ' Escolha pela cidade ou pela área, veja o site' : ' Veja o site'} e marque
          diretamente.
        </p>
        <Diretorio
          profissao={profissao}
          profissionais={comLingua(comArea(todos, area), lingua)}
          cidades={cidades(todos)}
          temOnline={online(todos).length > 0}
          areas={areas(todos)}
          area={area}
          linguas={linguas(todos)}
          lingua={lingua}
          atual=""
          caminho={p.caminho}
          total={todos.length}
        />
      </main>
    </>
  );
}

// Uma cidade (/psicologos/braga) ou online (/psicologos/online). Uma cidade sem ninguém no diretório não existe.
function paginaDe(profissao, slug) {
  const todos = noDiretorio(profissao);
  if (slug === 'online') return { todos, nome: 'online', aqui: online(todos), maisOnline: [] };
  const cidade = cidades(todos).find((c) => c.slug === slug);
  if (!cidade) return null;
  const aqui = daCidade(todos, slug);
  return { todos, nome: cidade.nome, aqui, maisOnline: online(todos).filter((cliente) => !aqui.includes(cliente)) };
}

const titulo = (p, pagina) => (pagina.nome === 'online' ? `${p.Varios} com consultas online` : `${p.Varios} ${emCidade(pagina.nome)}`);

export async function metadadosDaCidade(profissao, params) {
  const { cidade: slug } = await params;
  const pagina = profissoesVisiveis()[profissao] && paginaDe(profissao, slug);
  if (!pagina) return {};
  const p = palavrasDoDiretorio(profissao);
  return {
    title: `${titulo(p, pagina)} · Consultório Aberto`,
    description: `${titulo(p, pagina)}: ${resumoParaOGoogle(pagina.aqui, profissao)}As vagas são atualizadas pelos próprios ${p.varios}. Escolha pela área, veja o site e marque diretamente.`,
    alternates: { canonical: `${enderecoDaApp()}${p.caminho}/${slug}` },
    ...(diretorioAberto(profissao) ? {} : { robots: { index: false } }),
  };
}

export async function PaginaDaCidade({ profissao, params, searchParams }) {
  aberto(profissao);
  const p = palavrasDoDiretorio(profissao);
  const { cidade: slug } = await params;
  const { area = '', lingua = '' } = await searchParams;
  const pagina = paginaDe(profissao, slug);
  if (!pagina) notFound();

  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <ListaParaOGoogle nome={titulo(p, pagina)} profissao={profissao} profissionais={pagina.aqui} />
        <a className="voltar" href={p.caminho}>
          ← Todos os {p.varios}
        </a>
        <h1 className="titulo-pagina">{titulo(p, pagina)}</h1>
        <p className="intro">
          Com as vagas atualizadas por eles.{pagina.aqui.length + pagina.maisOnline.length >= FILTROS_A_PARTIR_DE ? ' Escolha pela área, veja o site' : ' Veja o site'} e marque diretamente.
        </p>
        <Diretorio
          profissao={profissao}
          profissionais={comLingua(comArea(pagina.aqui, area), lingua)}
          maisOnline={comLingua(comArea(pagina.maisOnline, area), lingua)}
          cidades={cidades(pagina.todos)}
          temOnline={online(pagina.todos).length > 0}
          areas={areas([...pagina.aqui, ...pagina.maisOnline])}
          area={area}
          linguas={linguas([...pagina.aqui, ...pagina.maisOnline])}
          lingua={lingua}
          atual={slug}
          caminho={`${p.caminho}/${slug}`}
          total={pagina.aqui.length + pagina.maisOnline.length}
        />
      </main>
    </>
  );
}
