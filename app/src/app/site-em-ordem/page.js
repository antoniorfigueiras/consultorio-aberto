import { headers } from 'next/headers';
import CabecalhoDoSite from '@/componentes/publico/CabecalhoDoSite';
import ScriptOrigem from '@/componentes/publico/ScriptOrigem';
import TesteDoSite from '@/componentes/publico/TesteDoSite';
import { origemPrincipal } from '@/lib/numeros/origens';
import { preLancamento } from '@/lib/publico/lancamento';
import { enderecoDaApp } from '@/lib/publico/rede';
import { VERIFICADO, respostasValidas } from '@/lib/publico/testeDoSite';
import { configPrincipal } from '@/lib/sites/modelo';

export const dynamic = 'force-dynamic';

// Sem JavaScript, as respostas vão no endereço (?cedula=sim&ers=nao…): o endereço canónico é sempre o sem parâmetros
export function generateMetadata() {
  const titulo = 'O teu site de psicologia está em ordem? Teste em 2 minutos';
  const descricao = 'Dez perguntas para psicólogos que já têm site: a cédula, o registo na ERS, o Livro de Reclamações, a privacidade e o resto. No fim, a lista do que falta. Grátis e sem registo.';
  const endereco = `${enderecoDaApp()}/site-em-ordem`;
  return {
    title: `${titulo} · Consultório Aberto`,
    description: descricao,
    alternates: { canonical: endereco },
    openGraph: {
      title: 'O teu site está em ordem?',
      description: descricao,
      url: endereco,
      siteName: 'Consultório Aberto',
      locale: 'pt_PT',
      type: 'website',
      // A imagem de partilha da página principal, como nas outras ferramentas (antes de abrir, a dos psicólogos)
      images: [
        preLancamento()
          ? { url: `${enderecoDaApp()}/partilha-psicologos.png`, width: 1200, height: 630, alt: 'Consultório Aberto: tu dás as consultas. Do site tratamos nós. Para psicólogos, abrimos em breve.' }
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

// Ferramenta grátis para psicólogos que já têm site (lib/publico/testeDoSite.js): dez perguntas e a lista do que falta,
// útil mesmo a quem fica com o site que tem. No fim, leva à lista ou ao /comecar.
export default async function SiteEmOrdem({ searchParams }) {
  const parametros = await searchParams;
  const origem = origemPrincipal({ de: parametros.de, referer: (await headers()).get('referer') });
  const endereco = enderecoDaApp();
  return (
    <>
      <CabecalhoDoSite pagina="teste" />
      <main>
        <section className="abertura-pinho abertura-pinho--pousada">
          <div className="contentor contentor--estreito">
            <h1 className="titulo-pagina">O teu site está em ordem?</h1>
            <p className="intro">Dez perguntas para psicólogos que já têm site. No fim, vês o que falta e como se resolve.</p>
            <ul className="selos">
              <li>
                <Certo />
                Regras verificadas em {VERIFICADO}
              </li>
              <li>
                <Certo />
                Grátis e sem registo
              </li>
              <li>
                <Certo />
                Não guardamos as respostas
              </li>
            </ul>
          </div>
        </section>
        <div className="contentor contentor--estreito pousado">
          <TesteDoSite
            iniciais={respostasValidas(parametros)}
            origem={parametros.de ? origem : ''}
            antesDeAbrir={preLancamento()}
            endereco={`${endereco.replace(/^https?:\/\//, '')}/site-em-ordem`}
            preco={configPrincipal().precoLancamento}
          />
          <p className="campo__ajuda teste-site__nota">
            Abre o teu site noutro separador enquanto respondes. O teste não substitui aconselhamento jurídico. Ainda não tens site?{' '}
            <a href="/guias/abrir-consultorio-de-psicologia">Vê o que tratar para abrir consultório</a>.
          </p>
        </div>
      </main>
      <ScriptOrigem pagina="teste" de={origem} />
    </>
  );
}
