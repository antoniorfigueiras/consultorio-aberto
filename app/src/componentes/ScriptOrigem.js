import Script from 'next/script';
import { scriptOrigem } from '@/lib/origens';

// Conta a visita a uma página do Consultório Aberto para psicólogos e de onde veio (modelos/principal/origem.js).
// de: a origem calculada no servidor (lib/origens.js); convite: o código do link de convite, se for válido.
export default function ScriptOrigem({ pagina, de, convite = '' }) {
  return (
    <Script id="origem" strategy="afterInteractive">
      {scriptOrigem({ pagina, de, convite })}
    </Script>
  );
}
