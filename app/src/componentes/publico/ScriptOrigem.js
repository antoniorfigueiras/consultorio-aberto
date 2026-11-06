import Script from 'next/script';
import { scriptOrigem } from '@/lib/numeros/origens';

// Conta a visita a uma página do Consultório Aberto para psicólogos e de onde veio (modelos/principal/origem.js).
// de: a origem calculada no servidor (lib/numeros/origens.js); convite: o código do link de convite, se for válido;
// colega: o código da ligação de um colega da lista de lançamento, se for válido.
export default function ScriptOrigem({ pagina, de, convite = '', colega = '' }) {
  return (
    <Script id="origem" strategy="afterInteractive">
      {scriptOrigem({ pagina, de, convite, colega })}
    </Script>
  );
}
