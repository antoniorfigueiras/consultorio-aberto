import { redirect } from 'next/navigation';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import FormularioEntrar from '@/componentes/entrar/FormularioEntrar';
import { eAdmin } from '@/lib/acesso/sessao';

export const metadata = { title: 'Entrar · Consultório Aberto', robots: { index: false } };

export default async function Entrar() {
  if (await eAdmin()) redirect('/painel/');
  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Painel</h1>
        <p className="intro">Entra para veres os pedidos e publicares os sites.</p>
        <FormularioEntrar />
      </main>
    </>
  );
}
