import Link from 'next/link';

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
