import { notFound, redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import EditorCliente from '@/componentes/EditorCliente';
import EstatisticasSite from '@/componentes/EstatisticasSite';
import { obterCliente } from '@/lib/bd';
import { resumoEstatisticas } from '@/lib/estatisticas';
import { listaDePecas } from '@/lib/imprimir';
import { profissoes } from '@/lib/modelo';
import { eAdmin } from '@/lib/sessao';

export const metadata = { title: 'Cliente · Consultório Aberto', robots: { index: false } };

export default async function PaginaCliente({ params }) {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) notFound();

  const opcoes = Object.entries(profissoes()).map(([valor, profissao]) => ({ valor, nome: profissao.nome }));

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/painel/">
          ← Clientes
        </a>
        <h1 className="titulo-pagina">{cliente.dados.nome}</h1>
        {cliente.estado === 'publicado' && (
          <EstatisticasSite resumo={resumoEstatisticas(cliente.id, { textos: cliente.dados.textos ?? [] })} titulo="O site nos últimos 30 dias" />
        )}
        <EditorCliente cliente={cliente} profissoes={opcoes} />
        <section className="grupo painel-imprimir" aria-labelledby="t-imprimir">
          <h2 id="t-imprimir">Para imprimir</h2>
          <p className="campo__ajuda">O que o cliente vê na app, com os dados guardados. Os documentos são modelos: revê-os com um jurista antes de os venderes.</p>
          <ul className="lista-imprimir">
            {listaDePecas().map(({ peca, titulo }) => (
              <li key={peca}>
                <a href={`/meu/imprimir/${peca}?cliente=${cliente.id}`} target="_blank" rel="noopener">
                  {titulo}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
