'use client';

import { useEffect, useState } from 'react';
import { euros } from '@/lib/pagamentos/pagamentos';

/**
 * O link de convite na app do cliente (lib/publico/convites.js): para enviar a colegas, com quantos já entraram por ele
 * e o desconto que isso dá na próxima anuidade. valor: o desconto de cada convite, em euros (por exemplo, "20").
 */
export default function ConviteMeu({ link, entraram, descontoCentimos, valor, clinica = false }) {
  const [podePartilhar, setPodePartilhar] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  useEffect(() => setPodePartilhar(typeof navigator.share === 'function'), []);

  // Numa clínica, quem convida fala pela clínica
  const quem = clinica ? 'Fizemos o nosso site com o Consultório Aberto e mudamos' : 'Fiz o site do meu consultório com o Consultório Aberto e mudo';
  const texto = `Olá! ${quem} as vagas no telemóvel. Se quiseres experimentar, entra por este link e tens ${valor} € de desconto na primeira anuidade: ${link}`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setMensagem({ tipo: 'ok', texto: 'Link copiado.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível copiar. Seleciona o link e copia à mão.' });
    }
  }

  async function partilhar() {
    try {
      await navigator.share({ title: 'Consultório Aberto', text: texto });
    } catch {}
  }

  return (
    <section className="grupo" aria-labelledby="t-convite">
      <h2 id="t-convite">Convida um colega</h2>
      <p className="campo__ajuda">
        Por cada colega que fizer o site pelo teu link e pagar a entrada, tens {valor} € de desconto na próxima anuidade. O teu colega tem o mesmo desconto na
        primeira anuidade dele. O desconto não passa do valor da anuidade.
      </p>
      <p className="convite-link">{link}</p>
      <div className="acoes">
        <a className="botao botao--tinta botao--pequeno" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener">
          Enviar por WhatsApp
        </a>
        <button type="button" className="botao botao--contorno botao--pequeno" onClick={copiar}>
          Copiar o link
        </button>
        {podePartilhar && (
          <button type="button" className="botao botao--contorno botao--pequeno" onClick={partilhar}>
            Partilhar
          </button>
        )}
      </div>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
      <p className="nota-app">
        {entraram === 0 ? 'Ainda nenhum colega entrou pelo teu link.' : entraram === 1 ? 'Já entrou 1 colega pelo teu link.' : `Já entraram ${entraram} colegas pelo teu link.`}
        {descontoCentimos > 0 && ` Tens ${euros(descontoCentimos)} de desconto na próxima anuidade.`}
      </p>
    </section>
  );
}
