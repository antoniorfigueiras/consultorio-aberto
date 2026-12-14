import { headers } from 'next/headers';
import CalculadoraPreco from '@/componentes/publico/CalculadoraPreco';
import CabecalhoDoSite from '@/componentes/publico/CabecalhoDoSite';
import ScriptOrigem from '@/componentes/publico/ScriptOrigem';
import { valoresDaLigacao } from '@/lib/publico/calculadora';
import { quemConvida } from '@/lib/publico/convites';
import { colegaQueConvida, preLancamento, profissoesParaEscolher } from '@/lib/publico/lancamento';
import { configPrincipal, dadosFiscais } from '@/lib/sites/modelo';
import { origemPrincipal } from '@/lib/numeros/origens';
import { enderecoDaApp } from '@/lib/publico/rede';

// Lê os valores fiscais de modelos/fiscal.json a cada pedido
export const dynamic = 'force-dynamic';

// As ligações partilhadas (?modo=fica&preco=50) mostram a mesma página: o endereço canónico é sempre o sem parâmetros
export function generateMetadata() {
  const { ano } = dadosFiscais();
  // Antes de abrir, só para psicólogos (pesquisa/17), também no Google e no que aparece ao partilhar
  const soPsicologos = preLancamento();
  const titulo = soPsicologos ? `Quanto cobrar por consulta de psicologia? Calculadora ${ano}` : `Quanto cobrar por consulta? Calculadora ${ano} para psicólogos, nutricionistas e fisioterapeutas`;
  const descricao = `O preço mínimo da tua consulta, ou quanto te fica ao fim do mês, com a Segurança Social, o IRS de ${ano}, o IRS Jovem e os custos do consultório. Grátis e sem registo, para ${
    soPsicologos ? 'psicólogos' : 'psicólogos, nutricionistas, fisioterapeutas e terapeutas da fala'
  } em Portugal.`;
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
      // A imagem de partilha da página principal (marketing/fonte/pecas.cjs, partilha-principal; antes de abrir, a dos
      // psicólogos, partilha-psicologos)
      images: [
        soPsicologos
          ? { url: `${enderecoDaApp()}/partilha-psicologos.png`, width: 1200, height: 630, alt: 'Consultório Aberto: vais abrir consultório? Começa com tudo em ordem. Para psicólogos, abrimos em breve.' }
          : { url: `${enderecoDaApp()}/partilha.png`, width: 1200, height: 630, alt: 'Consultório Aberto: sites para profissionais de saúde, prontos em 3 dias úteis' },
      ],
    },
    twitter: { card: 'summary_large_image' },
  };
}

const Certo = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Ferramenta grátis para atrair profissionais: no fim, inscreve na lista de lançamento ou, depois de abrir, leva ao
// questionário (com a origem e o convite, de um cliente ou de um colega da lista, se houver). Uma ligação partilhada
// traz os números.
export default async function QuantoCobrar({ searchParams }) {
  const parametros = await searchParams;
  const { de, convite, colega } = parametros;
  const codigo = quemConvida(convite) ? String(convite) : '';
  const codigoDoColega = colegaQueConvida(colega) ? String(colega) : '';
  const origem = origemPrincipal({ de, convite: codigo, colega: codigoDoColega, referer: (await headers()).get('referer') });
  const fiscal = dadosFiscais();
  const verificado = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(fiscal.verificado));
  // Antes de abrir, a inscrição mostra o preço de lançamento de quem está na lista (os mesmos valores dos termos)
  const antesDeAbrir = preLancamento();
  const config = configPrincipal();
  const oferta = antesDeAbrir
    ? { preco: config.preco, precoLancamento: config.precoLancamento, anuidade: config.anuidade, anuidadeLancamento: config.anuidadeLancamento, dias: config.diasPrecoLancamento }
    : null;
  return (
    <>
      {/* Antes de abrir, os botões do cabeçalho levam à inscrição desta página */}
      <CabecalhoDoSite
        pagina="calculadora"
        topo={antesDeAbrir ? { ligacao: '#avisa-me', texto: 'Avisa-me' } : undefined}
        chamada={antesDeAbrir ? { ligacao: '#avisa-me', texto: 'Avisa-me no lançamento' } : undefined}
      />
      <main>
        {/* A abertura verde-pinho, como a das outras páginas (modelos/partilhado/cabecalho.css), com a calculadora pousada na
            fronteira */}
        <section className="abertura-pinho abertura-pinho--pousada">
          <div className="contentor contentor--estreito">
            <h1 className="titulo-pagina">Quanto cobrar por consulta?</h1>
            <p className="intro">O teu preço mínimo, ou quanto te fica ao fim do mês, já com a Segurança Social, o IRS e os custos do consultório.</p>
            <ul className="selos">
              <li>
                <Certo />
                Regras de {fiscal.ano}, verificadas a {verificado}
              </li>
              <li>
                <Certo />
                Grátis e sem registo
              </li>
              <li>
                <Certo />
                Não guardamos nada do que escreves
              </li>
            </ul>
          </div>
        </section>
        <div className="contentor contentor--estreito pousado">
          <CalculadoraPreco fiscal={fiscal} iniciais={antesDeAbrir ? { ...valoresDaLigacao(parametros), profissao: 'psicologia' } : valoresDaLigacao(parametros)} preLancamento={antesDeAbrir} oferta={oferta} origem={origem} colega={codigoDoColega} profissoes={antesDeAbrir ? { psicologia: 'Psicologia' } : profissoesParaEscolher()} />
        </div>
      </main>
      <ScriptOrigem pagina="calculadora" de={origem} convite={codigo} colega={codigoDoColega} />
    </>
  );
}
