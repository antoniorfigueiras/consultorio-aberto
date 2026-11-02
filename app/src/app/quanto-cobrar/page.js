import { headers } from 'next/headers';
import CalculadoraPreco from '@/componentes/CalculadoraPreco';
import Cabecalho from '@/componentes/Cabecalho';
import ScriptOrigem from '@/componentes/ScriptOrigem';
import { valoresDaLigacao } from '@/lib/calculadora';
import { quemConvida } from '@/lib/convites';
import { colegaQueConvida, preLancamento } from '@/lib/lancamento';
import { dadosFiscais, dataPorExtenso } from '@/lib/modelo';
import { origemPrincipal } from '@/lib/origens';
import { enderecoDaApp } from '@/lib/rede';

// Lê os valores fiscais de modelos/fiscal.json a cada pedido
export const dynamic = 'force-dynamic';

// As ligações partilhadas (?modo=fica&preco=50) mostram a mesma página: o endereço canónico é sempre o sem parâmetros
export function generateMetadata() {
  const { ano } = dadosFiscais();
  const titulo = `Quanto cobrar por consulta de psicologia? Calculadora ${ano}`;
  const descricao = `O preço mínimo da tua consulta, ou quanto te fica ao fim do mês, com a Segurança Social, o IRS de ${ano}, o IRS Jovem e os custos do consultório. Grátis e sem registo, para psicólogos em Portugal.`;
  const endereco = `${enderecoDaApp()}/quanto-cobrar`;
  return {
    title: `${titulo} · Consultório Aberto`,
    description: descricao,
    alternates: { canonical: endereco },
    openGraph: {
      title: titulo,
      description: descricao,
      url: endereco,
      siteName: 'Consultório Aberto',
      locale: 'pt_PT',
      type: 'website',
      images: [{ url: `${enderecoDaApp()}/icone-app-1024.png`, width: 1024, height: 1024 }],
    },
  };
}

// Ferramenta grátis para atrair psicólogos: no fim, leva ao questionário ou, antes de abrir, à lista de lançamento
// (com a origem e o convite, de um cliente ou de um colega da lista, se houver). Uma ligação partilhada traz os números.
export default async function QuantoCobrar({ searchParams }) {
  const parametros = await searchParams;
  const { de, convite, colega } = parametros;
  const codigo = quemConvida(convite) ? String(convite) : '';
  const codigoDoColega = colegaQueConvida(colega) ? String(colega) : '';
  const origem = origemPrincipal({ de, convite: codigo, colega: codigoDoColega, referer: (await headers()).get('referer') });
  const fiscal = dadosFiscais();
  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Quanto cobrar por consulta?</h1>
        <p className="intro">
          O preço mínimo da tua consulta, ou quanto te fica ao fim do mês com o preço que cobras. Já com a Segurança Social, o IRS, o IRS Jovem e os custos do
          consultório.
        </p>
        <p className="calculadora__confianca">
          Regras de {fiscal.ano}, verificadas a {dataPorExtenso(fiscal.verificado)}. Grátis e sem registo: as contas fazem-se no teu browser e não guardamos nada do
          que escreves.
        </p>
        <CalculadoraPreco fiscal={fiscal} iniciais={valoresDaLigacao(parametros)} preLancamento={preLancamento()} />
      </main>
      <ScriptOrigem pagina="calculadora" de={origem} convite={codigo} colega={codigoDoColega} />
    </>
  );
}
