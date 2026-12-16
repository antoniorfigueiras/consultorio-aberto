'use client';

import { useState } from 'react';

const numero = (valor) => new Intl.NumberFormat('pt-PT').format(valor);

/**
 * Colunas de uma só série (por dia ou por semana): ao passar o rato, ao tocar ou com o teclado, a linha de cima diz o
 * valor de cada coluna, e os números estão também numa tabela. No painel: o Início e as visitas do site de cada cliente.
 * itens: [{ chave, nome (na tabela), valor (em destaque na leitura, por exemplo "3 visitas"), texto (o resto, por
 * exemplo "a 29 de setembro"), total, emCurso (a semana de agora, que ainda vai a meio: mais clara) }]
 * eixo: [o primeiro, o último]; tabela: { resumo, colunas: [dia, valor] }
 */
export default function GraficoColunas({ titulo, itens, eixo, dica, tabela }) {
  const [ativo, setAtivo] = useState(null);
  const maximo = Math.max(...itens.map((item) => item.total), 1);
  const escolhido = ativo === null ? null : itens[ativo];

  return (
    <div className="grafico">
      <h3 className="grafico__titulo">{titulo}</h3>
      <p className="grafico__dica" aria-live="polite">
        {escolhido ? (
          <>
            <strong>{escolhido.valor}</strong> {escolhido.texto}
          </>
        ) : (
          dica
        )}
      </p>
      <div className="grafico__area">
        <span className="grafico__maximo" aria-hidden="true">
          {numero(maximo)}
        </span>
        <div className="grafico__colunas" onPointerLeave={() => setAtivo(null)}>
          {itens.map((item, i) => (
            <span
              key={item.chave}
              className={item.emCurso ? 'grafico__coluna grafico__coluna--em-curso' : 'grafico__coluna'}
              role="img"
              tabIndex={0}
              aria-label={`${item.nome}: ${item.valor}`}
              aria-current={ativo === i ? 'true' : undefined}
              onPointerEnter={() => setAtivo(i)}
              onPointerDown={() => setAtivo(i)}
              onFocus={() => setAtivo(i)}
              onBlur={() => setAtivo(null)}
            >
              {item.total > 0 && <span className="grafico__barra" style={{ height: `${(item.total / maximo) * 100}%` }} />}
            </span>
          ))}
        </div>
      </div>
      <div className="grafico__eixo" aria-hidden="true">
        <span>{eixo[0]}</span>
        <span>{eixo[1]}</span>
      </div>
      <details className="grafico__tabela">
        <summary>{tabela.resumo}</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{tabela.colunas[0]}</th>
              <th scope="col">{tabela.colunas[1]}</th>
            </tr>
          </thead>
          <tbody>
            {[...itens].reverse().map((item) => (
              <tr key={item.chave}>
                <td>{item.nome}</td>
                <td>{numero(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
