'use client';

import { useState } from 'react';
import { diaPorExtenso } from '@/lib/disponibilidade';

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];

const numero = (valor) => new Intl.NumberFormat('pt-PT').format(valor);
// "29 set." no eixo; "29 de setembro" na leitura de cada coluna e na tabela
const diaCurto = (dia) => `${Number(dia.slice(8))} ${MESES[Number(dia.slice(5, 7)) - 1]}`;
const diaLongo = (dia) => diaPorExtenso(dia, { day: 'numeric', month: 'long' });
const visitasPorExtenso = (total) => (total === 1 ? '1 visita' : `${numero(total)} visitas`);

// "+12 %" ou "−8 %" face aos dias anteriores. Sem dados antes, não há comparação.
function Variacao({ valor, dias }) {
  if (valor === null) return <p className="numero__variacao">Sem dados dos {dias} dias anteriores</p>;
  const sinal = valor > 0 ? '▲ +' : valor < 0 ? '▼ −' : '';
  return (
    <p className={`numero__variacao numero__variacao--${valor > 0 ? 'sobe' : valor < 0 ? 'desce' : 'igual'}`}>
      {sinal}
      {Math.abs(valor)} % face aos {dias} dias anteriores
    </p>
  );
}

// Lista com uma barra de proporção (uma só cor): de onde vêm as visitas, como te contactaram, os textos mais lidos
function Partes({ titulo, itens }) {
  if (!itens.length) return null;
  const maximo = Math.max(...itens.map((item) => item.total));
  return (
    <div className="partes">
      <h3>{titulo}</h3>
      <ul>
        {itens.map((item) => (
          <li key={item.nome}>
            <span className="partes__nome">{item.nome}</span>
            <span className="partes__valor">{numero(item.total)}</span>
            <span className="partes__trilho" aria-hidden="true">
              <span className="partes__barra" style={{ width: `${(item.total / maximo) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Visitas e contactos do site nos últimos dias (lib/estatisticas.js, resumoEstatisticas).
 * Cada coluna do gráfico mostra o dia e as visitas ao passar o rato, ao tocar ou com o teclado.
 */
export default function EstatisticasSite({ resumo, titulo = 'O teu site' }) {
  const [ativo, setAtivo] = useState(null);
  const { dias, porDia } = resumo;
  const maximo = Math.max(...porDia.map((dia) => dia.visitas), 1);
  const escolhido = ativo === null ? null : porDia[ativo];

  return (
    <section className="grupo estatisticas" aria-labelledby="t-estatisticas">
      <h2 id="t-estatisticas">{titulo}</h2>
      <p className="campo__ajuda">
        Nos últimos {dias} dias. Contamos as visitas e os toques nos contactos, sem cookies e sem saber quem visita.
      </p>

      <div className="numeros">
        <div className="numero">
          <p className="numero__rotulo">Visitas</p>
          <p className="numero__valor">{numero(resumo.visitas)}</p>
          <Variacao valor={resumo.variacaoVisitas} dias={dias} />
        </div>
        <div className="numero">
          <p className="numero__rotulo">Contactos</p>
          <p className="numero__valor">{numero(resumo.contactos)}</p>
          <Variacao valor={resumo.variacaoContactos} dias={dias} />
        </div>
      </div>

      {resumo.visitas === 0 ? (
        <p className="campo__ajuda">Ainda não há visitas contadas. Partilha o teu site: as visitas aparecem aqui no próprio dia.</p>
      ) : (
        <>
          <div className="grafico">
            <h3 className="grafico__titulo">Visitas por dia</h3>
            <p className="grafico__dica" aria-live="polite">
              {escolhido ? (
                <>
                  <strong>{visitasPorExtenso(escolhido.visitas)}</strong> a {diaLongo(escolhido.dia)}
                </>
              ) : (
                'Toca numa coluna para ver o dia.'
              )}
            </p>
            <div className="grafico__area">
              <span className="grafico__maximo" aria-hidden="true">
                {numero(maximo)}
              </span>
              <div className="grafico__colunas" onPointerLeave={() => setAtivo(null)}>
                {porDia.map((dia, i) => (
                  <span
                    key={dia.dia}
                    className="grafico__coluna"
                    role="img"
                    tabIndex={0}
                    aria-label={`${diaLongo(dia.dia)}: ${visitasPorExtenso(dia.visitas)}`}
                    aria-current={ativo === i ? 'true' : undefined}
                    onPointerEnter={() => setAtivo(i)}
                    onPointerDown={() => setAtivo(i)}
                    onFocus={() => setAtivo(i)}
                    onBlur={() => setAtivo(null)}
                  >
                    {dia.visitas > 0 && <span className="grafico__barra" style={{ height: `${(dia.visitas / maximo) * 100}%` }} />}
                  </span>
                ))}
              </div>
            </div>
            <div className="grafico__eixo" aria-hidden="true">
              <span>{diaCurto(porDia[0].dia)}</span>
              <span>{diaCurto(porDia.at(-1).dia)}</span>
            </div>
            <details className="grafico__tabela">
              <summary>Ver os números de cada dia</summary>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Dia</th>
                    <th scope="col">Visitas</th>
                  </tr>
                </thead>
                <tbody>
                  {[...porDia].reverse().map((dia) => (
                    <tr key={dia.dia}>
                      <td>{diaLongo(dia.dia)}</td>
                      <td>{numero(dia.visitas)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </div>

          <Partes titulo="De onde vêm as visitas" itens={resumo.origens} />
          <Partes titulo="Como te contactaram" itens={resumo.contactosPorTipo} />
          <Partes titulo="Textos mais lidos" itens={resumo.leituras.map((leitura) => ({ nome: leitura.titulo, total: leitura.total }))} />
          {resumo.colegas > 0 && (
            <p className="campo__ajuda">
              {resumo.colegas === 1 ? '1 pessoa foi' : `${numero(resumo.colegas)} pessoas foram`} ver colegas com vagas a partir do teu site.
            </p>
          )}
        </>
      )}
    </section>
  );
}
