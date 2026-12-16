'use client';

import { useState } from 'react';
import DadosParaCopiar from '../comuns/DadosParaCopiar';
import { limparOrigem } from '@/lib/numeros/campanhas';

// Monta as ligações de uma campanha (?de=<nome>) para a página principal, a calculadora, o /comecar,
// o consentimento grátis, o teste do site e os guias. endereco: o endereço público da app, sem a barra do fim.
export default function LigacoesDeCampanha({ endereco }) {
  const [nome, setNome] = useState('');
  const de = limparOrigem(nome);

  return (
    <>
      <div className="campo campo--separado">
        <label htmlFor="campanha-nome">Nome da campanha</label>
        <p className="campo__ajuda" id="campanha-nome-ajuda">
          Por exemplo, instagram, grupo-psicologos ou sessao-uminho. Sem acentos nem espaços: a app trata disso.
        </p>
        <input id="campanha-nome" type="text" maxLength={60} aria-describedby="campanha-nome-ajuda" value={nome} onChange={(evento) => setNome(evento.target.value)} />
      </div>
      {de && (
        <DadosParaCopiar
          dados={[
            { chave: 'inicio', nome: 'Página principal', valor: `${endereco}/?de=${de}` },
            { chave: 'calculadora', nome: 'Calculadora', valor: `${endereco}/quanto-cobrar?de=${de}` },
            { chave: 'comecar', nome: 'Começar o site', valor: `${endereco}/comecar?de=${de}` },
            { chave: 'consentimento', nome: 'Consentimento informado grátis', valor: `${endereco}/consentimento-informado?de=${de}` },
            { chave: 'teste', nome: 'O teu site está em ordem?', valor: `${endereco}/site-em-ordem?de=${de}` },
            { chave: 'guias', nome: 'Guias', valor: `${endereco}/guias?de=${de}` },
          ]}
        />
      )}
    </>
  );
}
