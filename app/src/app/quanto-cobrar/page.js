import { headers } from 'next/headers';
import CalculadoraPreco from '@/componentes/CalculadoraPreco';
import Cabecalho from '@/componentes/Cabecalho';
import ScriptOrigem from '@/componentes/ScriptOrigem';
import { quemConvida } from '@/lib/convites';
import { colegaQueConvida, preLancamento } from '@/lib/lancamento';
import { dadosFiscais } from '@/lib/modelo';
import { origemPrincipal } from '@/lib/origens';

export const metadata = {
  title: 'Quanto cobrar por consulta de psicologia? · Consultório Aberto',
  description: 'Calcula o preço mínimo da tua consulta, já com a Segurança Social, o IRS e o IRS Jovem. Grátis, para psicólogos em Portugal.',
};

// Lê os valores fiscais de modelos/fiscal.json a cada pedido
export const dynamic = 'force-dynamic';

// Ferramenta grátis para atrair psicólogos: no fim, leva ao questionário ou, antes de abrir, à lista de lançamento
// (com a origem e o convite, de um cliente ou de um colega da lista, se houver)
export default async function QuantoCobrar({ searchParams }) {
  const { de, convite, colega } = await searchParams;
  const codigo = quemConvida(convite) ? String(convite) : '';
  const codigoDoColega = colegaQueConvida(colega) ? String(colega) : '';
  const origem = origemPrincipal({ de, convite: codigo, colega: codigoDoColega, referer: (await headers()).get('referer') });
  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Quanto cobrar por consulta?</h1>
        <p className="intro">Diz quanto queres ganhar e quantas consultas dás. Calculamos o preço mínimo, já com a Segurança Social e o IRS.</p>
        <CalculadoraPreco fiscal={dadosFiscais()} preLancamento={preLancamento()} />
      </main>
      <ScriptOrigem pagina="calculadora" de={origem} convite={codigo} colega={codigoDoColega} />
    </>
  );
}
