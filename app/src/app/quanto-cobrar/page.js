import CalculadoraPreco from '@/componentes/CalculadoraPreco';
import Cabecalho from '@/componentes/Cabecalho';
import { dadosFiscais } from '@/lib/modelo';

export const metadata = {
  title: 'Quanto cobrar por consulta de psicologia? · Consultório Aberto',
  description: 'Calcula o preço mínimo da tua consulta, já com a Segurança Social, o IRS e o IRS Jovem. Grátis, para psicólogos em Portugal.',
};

// Lê os valores fiscais de modelos/fiscal.json a cada pedido
export const dynamic = 'force-dynamic';

// Ferramenta grátis para atrair psicólogos: no fim, leva ao questionário
export default function QuantoCobrar() {
  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Quanto cobrar por consulta?</h1>
        <p className="intro">Diz quanto queres ganhar e quantas consultas dás. Calculamos o preço mínimo, já com a Segurança Social e o IRS.</p>
        <CalculadoraPreco fiscal={dadosFiscais()} />
      </main>
    </>
  );
}
