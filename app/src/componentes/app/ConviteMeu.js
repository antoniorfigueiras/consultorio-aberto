'use client';

import { useEffect, useState } from 'react';
import { euros } from '@/lib/pagamentos/pagamentos';
import { copiar, useAvisar } from './Recados';

/**
 * O link de convite, em «Divulgar» (lib/publico/convites.js): o desconto em grande, o link para enviar a colegas e
 * quantos já entraram por ele. valor: o desconto de cada convite, em euros (por exemplo, "20").
 */
export default function ConviteMeu({ link, entraram, descontoCentimos, valor, clinica = false }) {
  const avisar = useAvisar();
  const [podePartilhar, setPodePartilhar] = useState(false);
  useEffect(() => setPodePartilhar(typeof navigator.share === 'function'), []);

  // Numa clínica, quem convida fala pela clínica
  const quem = clinica ? 'Fizemos o nosso site com o Consultório Aberto e mudamos' : 'Fiz o site do meu consultório com o Consultório Aberto e mudo';
  const texto = `Olá! ${quem} as vagas no telemóvel. Se quiseres experimentar, entra por este link e tens ${valor} € de desconto na primeira anuidade: ${link}`;
  const quantos = entraram === 0 ? 'Ainda nenhum colega entrou pelo teu link.' : entraram === 1 ? 'Já entrou 1 colega pelo teu link.' : `Já entraram ${entraram} colegas pelo teu link.`;
  const desconto = descontoCentimos > 0 ? ` Tens ${euros(descontoCentimos)} de desconto na próxima anuidade.` : '';

  return (
    <section className="m-bloco" aria-labelledby="t-convite">
      <h2 className="m-bloco__titulo" id="t-convite">
        Convida um colega
      </h2>
      <div className="m-convite">
        <p className="m-convite__valor">{`${valor} €`}</p>
        <p className="m-convite__texto">
          de desconto na próxima anuidade, por cada colega que fizer o site pelo teu link e pagar a entrada. O colega tem o mesmo desconto na primeira anuidade
          dele. O desconto não passa do valor da anuidade.
        </p>
        <p className="m-convite__link">{link}</p>
        <div className="m-convite__botoes">
          <a className="botao botao--tinta" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener">
            Enviar por WhatsApp
          </a>
          <button type="button" className="botao botao--contorno" onClick={() => copiar(link, avisar, 'Link copiado.')}>
            Copiar o link
          </button>
          {podePartilhar && (
            <button type="button" className="botao botao--contorno" onClick={() => navigator.share({ title: 'Consultório Aberto', text: texto }).catch(() => {})}>
              Partilhar
            </button>
          )}
        </div>
        <p className="m-convite__conta">{`${quantos}${desconto}`}</p>
      </div>
    </section>
  );
}
