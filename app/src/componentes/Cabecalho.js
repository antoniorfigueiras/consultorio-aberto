import Link from 'next/link';

// No painel, o logótipo leva ao Início sem recarregar a página, como o menu. Nas outras páginas, a ligação é normal: a
// página principal é HTML dos modelos, e não uma página do Next.
// fixo: nas páginas compridas (a calculadora), o cabeçalho fica no topo ao descer, de lado a lado do ecrã.
export default function Cabecalho({ ligacao = '/', fixo = false, children }) {
  const Ligacao = ligacao.startsWith('/painel') ? Link : 'a';
  const cabecalho = (
    <header className="cabecalho">
      <Ligacao href={ligacao}>
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </Ligacao>
      {children}
    </header>
  );
  return fixo ? <div className="cabecalho-fixo">{cabecalho}</div> : cabecalho;
}
