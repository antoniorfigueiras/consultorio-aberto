import Link from 'next/link';

// O cabeçalho do painel e das páginas da app. As páginas para psicólogos (a calculadora e o consentimento) usam o
// cabeçalho comum com o menu (componentes/publico/CabecalhoDoSite.js).
// No painel, o logótipo leva ao Início sem recarregar a página, como o menu. Nas outras páginas, a ligação é normal: a
// página principal é HTML dos modelos, e não uma página do Next.
export default function Cabecalho({ ligacao = '/', children }) {
  const Ligacao = ligacao.startsWith('/painel') ? Link : 'a';
  return (
    <header className="cabecalho">
      <Ligacao href={ligacao}>
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </Ligacao>
      {children}
    </header>
  );
}
