import { notFound, redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import EditorCliente from '@/componentes/EditorCliente';
import { obterCliente } from '@/lib/bd';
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
        <EditorCliente cliente={cliente} profissoes={opcoes} />
      </main>
    </>
  );
}
