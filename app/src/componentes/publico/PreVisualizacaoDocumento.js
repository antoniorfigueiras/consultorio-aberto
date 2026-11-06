'use client';

import { useEffect, useState } from 'react';
import { juntarTelefone } from '@/lib/pedido/telefone';

// As secções de cada documento, pela ordem dos modelos (modelos/imprimir/consentimento.html e contrato.html), com as
// linhas de texto a fingir de cada uma. "online" só aparece a quem dá consultas online; "preco" e "duracao" mostram o
// que se escreveu no formulário; "declaracao" fica numa caixa, sem número.
const DOCUMENTOS = {
  consentimento: {
    titulo: 'Consentimento informado',
    seccoes: [
      ['O acompanhamento', 2, 'duracao'],
      ['Participação voluntária', 1],
      ['Confidencialidade e os seus limites', 3],
      ['Registos e dados pessoais', 2],
      ['{Consultas} online', 1, 'online'],
      ['Honorários, desmarcações e faltas', 1, 'preco'],
      ['Contactos entre {consultas} e urgências', 1],
      ['Declaração de consentimento', 1, 'declaracao'],
    ],
  },
  contrato: {
    titulo: 'Contrato terapêutico',
    seccoes: [
      ['Objetivos', 3],
      ['As {consultas}', 1, 'duracao'],
      ['Honorários e pagamento', 1, 'preco'],
      ['Desmarcações e faltas', 1],
      ['Fim do acompanhamento', 2],
    ],
  },
};

// As larguras das linhas a fingir, para parecer texto a sério
const LARGURAS = ['100%', '94%', '72%', '98%', '86%', '60%'];

/**
 * A folha do documento em miniatura, ao lado do formulário da ferramenta grátis do consentimento: preenche-se enquanto
 * se escreve (o formulário é lido pelo id, e continua a funcionar sem JavaScript) e muda com o documento escolhido.
 * É só para ver: os leitores de ecrã saltam-na. profissoes: de cada profissão, a ordem (ou a ACSS), a cor do texto, o
 * acompanhamento e a palavra das sessões, como no documento; a escolhida vem do campo profissao do formulário.
 */
export default function PreVisualizacaoDocumento({ formulario, profissoes }) {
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
  const profissao = profissoes[valores.profissao] ?? profissoes.psicologia;
  // "Consultas" ou "Sessões" nos títulos das secções
  const comPalavras = (titulo) => titulo.replace('{Consultas}', profissao.sessoes).replace('{consultas}', profissao.sessoes.toLowerCase());
  const cedula = (
    <>
      {profissao.regulador === 'acss' ? 'com a cédula profissional n.º ' : `membro da ${profissao.ordem} com a cédula profissional n.º `}
      {valor('cedula', '00000')}
      {profissao.regulador === 'acss' ? `, emitida pela ${profissao.ordem}` : ''}
    </>
  );
  // Como no documento: os números de outros países com o indicativo da lista ao lado (componentes/comuns/CampoTelefone.js)
  const telefone = String(valores.telefone ?? '').trim() && juntarTelefone(valores.indicativo, valores.telefone);
  const online = valores.onde !== 'consultorio';
  const lugar = String(valores.morada || valores.cidade || '').trim() || (valores.onde === 'online' ? 'Consultas online' : '');
  const identidade = (
    <>
      {valor('nome', 'O teu nome')}, {valor('titulo', profissao.exemploTitulo)}
    </>
  );
  const destaques = {
    duracao: (
      <>
        {profissao.sessoes} de {valores.duracao || '50'} minutos.
      </>
    ),
    preco: (
      <>
        Cada {profissao.sessoes === 'Sessões' ? 'sessão' : 'consulta'} custa {valor('preco', '55')} €.
      </>
    ),
  };

  return (
    <figure className="previa" aria-hidden="true">
      <div className="previa__folha" style={{ '--previa-cor': profissao.cor }}>
        <p className="previa__titulo">{documento.titulo}</p>
        {valores.peca === 'contrato' ? (
          <>
            <p className="previa__sub">Acordo de {profissao.acompanhamento}</p>
            <p className="previa__identidade">
              Entre {identidade}, {cedula}, e{' '}
              <span className="previa__vazio">____________________</span>, paciente, é feito este acordo.
            </p>
          </>
        ) : (
          <>
            <p className="previa__sub">{profissao.acompanhamento.charAt(0).toUpperCase() + profissao.acompanhamento.slice(1)}</p>
            <p className="previa__identidade">
              {identidade}, {cedula}.
              <br />
              {lugar ? <span>{lugar}</span> : <span className="previa__vazio">A tua cidade</span>} · {telefone ? <span>{telefone}</span> : <span className="previa__vazio">O teu telefone</span>} ·{' '}
              {valor('email', 'O teu email')}
            </p>
          </>
        )}
        {documento.seccoes
          .filter(([, , tipo]) => tipo !== 'online' || online)
          .map(([titulo, linhas, tipo], indice) => (
            // Numeradas como no documento; a declaração vai numa caixa, sem número
            <div key={titulo} className={tipo === 'declaracao' ? 'previa__seccao previa__seccao--caixa' : 'previa__seccao'}>
              <p className="previa__subtitulo">
                {tipo !== 'declaracao' && <span className="previa__numero">{indice + 1}.</span>} {comPalavras(titulo)}
              </p>
              {destaques[tipo] && <p className="previa__texto">{destaques[tipo]}</p>}
              {Array.from({ length: linhas }, (_, linha) => (
                <span key={linha} className="previa__linha" style={{ width: LARGURAS[(indice + linha) % LARGURAS.length] }} />
              ))}
            </div>
          ))}
        {/* Como no documento: o paciente à esquerda e o profissional à direita */}
        <div className="previa__assinaturas">
          <span>Paciente</span>
          <span>{String(valores.nome ?? '').trim() || 'O teu nome'}</span>
        </div>
      </div>
      <figcaption className="previa__legenda">Vai sair assim, com o texto todo. A folha preenche-se enquanto escreves.</figcaption>
    </figure>
  );
}
