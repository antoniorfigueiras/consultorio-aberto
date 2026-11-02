'use client';

import { useEffect, useState } from 'react';

// As secções de cada documento, pela ordem dos modelos (modelos/imprimir/consentimento.html e contrato.html), com as
// linhas de texto a fingir de cada uma. "online" só aparece a quem dá consultas online; "preco" e "duracao" mostram o
// que se escreveu no formulário.
const DOCUMENTOS = {
  consentimento: {
    titulo: 'Consentimento informado',
    seccoes: [
      ['O acompanhamento', 3, 'duracao'],
      ['Confidencialidade', 3],
      ['Registos', 2],
      ['Consultas online', 2, 'online'],
      ['Honorários e faltas', 1, 'preco'],
      ['Contactos entre consultas', 1],
      ['Declaração', 1],
    ],
  },
  contrato: {
    titulo: 'Contrato terapêutico',
    seccoes: [
      ['Objetivos', 3],
      ['As consultas', 1, 'duracao'],
      ['Pagamento', 1, 'preco'],
      ['Desmarcações, faltas e atrasos', 2],
      ['Fim do acompanhamento', 2],
    ],
  },
};

// As larguras das linhas a fingir, para parecer texto a sério
const LARGURAS = ['100%', '94%', '72%', '98%', '86%', '60%'];

/**
 * A folha do documento em miniatura, ao lado do formulário da ferramenta grátis do consentimento: preenche-se enquanto
 * se escreve (o formulário é lido pelo id, e continua a funcionar sem JavaScript) e muda com o documento escolhido.
 * É só para ver: os leitores de ecrã saltam-na. cor: a cor do texto da profissão, como no documento.
 */
export default function PreVisualizacaoDocumento({ formulario, cor }) {
  const [valores, setValores] = useState({ peca: 'consentimento', onde: 'ambos', duracao: '50' });

  useEffect(() => {
    const elemento = document.getElementById(formulario);
    if (!elemento) return undefined;
    const ler = () => setValores(Object.fromEntries(new FormData(elemento)));
    ler();
    elemento.addEventListener('input', ler);
    elemento.addEventListener('change', ler);
    return () => {
      elemento.removeEventListener('input', ler);
      elemento.removeEventListener('change', ler);
    };
  }, [formulario]);

  // O que se escreveu ou, em cinzento, um exemplo
  const valor = (chave, exemplo) => {
    const escrito = String(valores[chave] ?? '').trim();
    return escrito ? <span>{escrito}</span> : <span className="previa__vazio">{exemplo}</span>;
  };
  const documento = DOCUMENTOS[valores.peca] ?? DOCUMENTOS.consentimento;
  const online = valores.onde !== 'consultorio';
  const lugar = String(valores.morada || valores.cidade || '').trim() || (valores.onde === 'online' ? 'Consultas online' : '');
  const identidade = (
    <>
      {valor('nome', 'O teu nome')}, {valor('titulo', 'Psicóloga clínica')}
    </>
  );
  const destaques = {
    duracao: <>Consultas de {valores.duracao || '50'} minutos.</>,
    preco: <>Cada consulta custa {valor('preco', '55')} €.</>,
  };

  return (
    <figure className="previa" aria-hidden="true">
      <div className="previa__folha" style={{ '--previa-cor': cor }}>
        <p className="previa__titulo">{documento.titulo}</p>
        {valores.peca === 'contrato' ? (
          <p className="previa__identidade">
            Acordo entre {identidade} (cédula profissional n.º {valor('cedula', '00000')}), e
          </p>
        ) : (
          <>
            <p className="previa__sub">Acompanhamento psicológico</p>
            <p className="previa__identidade">
              {identidade}, membro da Ordem dos Psicólogos Portugueses com a cédula profissional n.º {valor('cedula', '00000')}.
              <br />
              {lugar ? <span>{lugar}</span> : <span className="previa__vazio">A tua cidade</span>} · {valor('telefone', 'O teu telefone')} ·{' '}
              {valor('email', 'O teu email')}
            </p>
          </>
        )}
        {documento.seccoes
          .filter(([, , tipo]) => tipo !== 'online' || online)
          .map(([titulo, linhas, tipo], indice) => (
            <div key={titulo} className="previa__seccao">
              <p className="previa__subtitulo">{titulo}</p>
              {destaques[tipo] && <p className="previa__texto">{destaques[tipo]}</p>}
              {Array.from({ length: linhas }, (_, linha) => (
                <span key={linha} className="previa__linha" style={{ width: LARGURAS[(indice + linha) % LARGURAS.length] }} />
              ))}
            </div>
          ))}
        <div className="previa__assinaturas">
          <span>Assinatura</span>
          <span>Assinatura de {String(valores.nome ?? '').trim() || 'quem acompanha'}</span>
        </div>
      </div>
      <figcaption className="previa__legenda">Vai sair assim, com o texto todo. A folha preenche-se enquanto escreves.</figcaption>
    </figure>
  );
}
