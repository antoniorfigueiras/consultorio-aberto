import { notFound, redirect } from 'next/navigation';
import EditarTexto from '@/componentes/app/EditarTexto';
import { clienteDaSessao } from '@/lib/acesso/sessao';
import { pastaDosTextos } from '@/lib/textos/textosDoCliente';

export const metadata = { title: 'Texto · O meu consultório' };

// Escrever um texto novo (/meu/textos/novo) ou mudar um que já existe
export default async function MeuTexto({ params }) {
  const cliente = await clienteDaSessao();
  if (!cliente) redirect('/meu/');
  const { id } = await params;
  const texto = id === 'novo' ? null : (cliente.dados.textos ?? []).find((candidato) => candidato.id === id);
  if (id !== 'novo' && !texto) notFound();
  const publicado = cliente.estado === 'publicado';

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/meu/textos">
          ← Os meus textos
        </a>
        <h1 className="titulo-pagina">{texto ? 'Mudar o texto' : 'Escrever um texto'}</h1>
        <EditarTexto inicial={texto} publicado={publicado} pastaNoSite={publicado ? pastaDosTextos(cliente) : ''} />
      </main>
    </div>
  );
}
