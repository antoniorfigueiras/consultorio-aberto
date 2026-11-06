import Script from 'next/script';
import { cabecalhoDoSite } from '@/lib/publico/cabecalho';
import { preLancamento } from '@/lib/publico/lancamento';

// O cabeçalho comum das páginas para psicólogos (lib/publico/cabecalho.js) nas páginas do Next (a calculadora e o
// consentimento): o mesmo HTML, o mesmo estilo e o mesmo script das páginas dos modelos. O invólucro não ocupa caixa
// (display: contents), para o cabeçalho ficar no topo ao descer a página toda.
// pagina, chamada e topo: como em cabecalhoDoSite (sem chamada nem topo, os botões levam à lista ou ao /comecar).
export default function CabecalhoDoSite({ pagina, chamada, topo }) {
  return (
    <>
      <link rel="stylesheet" href="/recursos/partilhado/cabecalho.css" precedence="cabecalho" />
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: cabecalhoDoSite({ pagina, antesDeAbrir: preLancamento(), chamada, topo }) }} />
      <Script src="/recursos/partilhado/cabecalho.js" strategy="afterInteractive" />
    </>
  );
}
