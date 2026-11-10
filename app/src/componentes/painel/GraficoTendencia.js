'use client';

import { useEffect, useRef, useState } from 'react';

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const numero = (valor) => new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 0, useGrouping: 'always' }).format(valor);
const diaCurto = (dia) => `${Number(dia.slice(8))} ${MESES[Number(dia.slice(5, 7)) - 1]}`;
const diaLongo = (dia) => new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${dia}T12:00:00Z`));

// O desenho: a área do gráfico tem 200 px de altura; por baixo, a faixa das datas; à direita, o rótulo do fim do plano
const ALTURA = 200;
const CIMA = 14;
const BAIXO = 30;
const DIREITA = 58;

// Um teto redondo para o eixo, dividido em 4: 180 → 200, 843 → 1 000, 12 000 → 12 000
function teto(valor) {
  if (valor <= 0) return 4;
  const ordem = 10 ** Math.floor(Math.log10(valor));
  return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map((passo) => passo * ordem).find((limite) => limite >= valor);
}

// As datas por baixo: o primeiro dia, o início de cada mês e o último, sem se encavalitarem (pelo menos 44 px entre elas)
function datasDoEixo(pontos, x) {
  const candidatas = [
    { i: 0, texto: diaCurto(pontos[0].dia), ancora: 'start' },
    ...pontos.flatMap((ponto, i) => (i > 0 && i < pontos.length - 1 && ponto.dia.endsWith('-01') ? [{ i, texto: MESES[Number(ponto.dia.slice(5, 7)) - 1], ancora: 'middle' }] : [])),
  ];
  const ultima = { i: pontos.length - 1, texto: diaCurto(pontos.at(-1).dia), ancora: 'end' };
  const escolhidas = [];
  for (const data of candidatas) if (!escolhidas.length || x(data.i) - x(escolhidas.at(-1).i) >= 44) escolhidas.push(data);
  while (escolhidas.length > 1 && x(ultima.i) - x(escolhidas.at(-1).i) < 52) escolhidas.pop();
  return [...escolhidas, ultima];
}

/**
 * O acumulado real face ao que o plano contava, dia a dia: a lista até aos 110 psicólogos, ou a faturação do 1.º ano.
 * pontos: [{ dia, real (null nos dias que ainda não chegaram), plano }]; euros: os valores são euros;
 * unidade: [um, vários] ("confirmado", "confirmados"); vazio: o que dizer enquanto não há nada real.
 * Ao passar o rato, ao tocar ou com as setas do teclado, a linha de cima diz o real e o plano desse dia.
 */
export default function GraficoTendencia({ titulo, pontos, euros = false, unidade = ['', ''], vazio = '' }) {
  const caixa = useRef(null);
  const [largura, setLargura] = useState(640);
  const [ativo, setAtivo] = useState(null);

  useEffect(() => {
    const observador = new ResizeObserver(([entrada]) => setLargura(Math.max(260, Math.round(entrada.contentRect.width))));
    observador.observe(caixa.current);
    return () => observador.disconnect();
  }, []);

  const valor = (total) => (euros ? `${numero(total)} €` : `${numero(total)} ${total === 1 ? unidade[0] : unidade[1]}`);
  const reais = pontos.flatMap((ponto, i) => (ponto.real === null ? [] : [i]));
  const ultimoReal = reais.at(-1);
  const maximo = teto(Math.max(...pontos.map((ponto) => Math.max(ponto.real ?? 0, ponto.plano))));
  const esquerda = euros ? 66 : 40;
  const x = (i) => esquerda + (i / Math.max(1, pontos.length - 1)) * (largura - esquerda - DIREITA);
  const y = (total) => CIMA + (1 - total / maximo) * ALTURA;
  const linha = (indices, chave) => indices.map((i, k) => `${k ? 'L' : 'M'}${x(i).toFixed(1)} ${y(pontos[i][chave]).toFixed(1)}`).join(' ');
  const todos = pontos.map((_, i) => i);

  // A leitura de cima: o dia escolhido, ou o último dia com dados
  const lido = ativo ?? ultimoReal;
  const ponto = lido === undefined ? null : pontos[lido];
  const leitura = ponto ? (
    ponto.real === null ? (
      <>
        Plano para {diaLongo(ponto.dia)}: <strong>{valor(ponto.plano)}</strong>
      </>
    ) : (
      <>
        <strong>{valor(ponto.real)}</strong> {ativo === null ? 'até hoje' : `a ${diaLongo(ponto.dia)}`} · o plano contava com {valor(ponto.plano)}
      </>
    )
  ) : (
    vazio
  );

  const escolher = (evento) => {
    const caixaDoGrafico = evento.currentTarget.getBoundingClientRect();
    const posicao = ((evento.clientX - caixaDoGrafico.left) / caixaDoGrafico.width) * largura;
    setAtivo(Math.min(pontos.length - 1, Math.max(0, Math.round(((posicao - esquerda) / (largura - esquerda - DIREITA)) * (pontos.length - 1)))));
  };
  const teclas = (evento) => {
    const passos = { ArrowLeft: -1, ArrowRight: 1, PageDown: -7, PageUp: 7 };
    if (evento.key === 'Home' || evento.key === 'End') setAtivo(evento.key === 'Home' ? 0 : pontos.length - 1);
    else if (passos[evento.key]) setAtivo((atual) => Math.min(pontos.length - 1, Math.max(0, (atual ?? ultimoReal ?? 0) + passos[evento.key])));
    else return;
    evento.preventDefault();
  };
  // Na tabela: uma linha por semana, e o último dia com dados
  const linhasDaTabela = todos.filter((i) => i % 7 === 0 || i === ultimoReal || i === pontos.length - 1);

  return (
    <div className="tendencia">
      <h3 className="grafico__titulo">{titulo}</h3>
      <ul className="tendencia__legenda">
        <li>
          <span className="tendencia__chave tendencia__chave--real" aria-hidden="true" />
          Real
        </li>
        <li>
          <span className="tendencia__chave tendencia__chave--plano" aria-hidden="true" />
          Plano
        </li>
      </ul>
      <p className="grafico__dica" aria-live="polite">
        {leitura}
      </p>
      <div
        ref={caixa}
        className="tendencia__grafico"
        tabIndex={0}
        role="group"
        aria-label={`${titulo}. Usa as setas para ver cada dia.`}
        onKeyDown={teclas}
        onBlur={() => setAtivo(null)}
      >
        <svg width={largura} height={CIMA + ALTURA + BAIXO} viewBox={`0 0 ${largura} ${CIMA + ALTURA + BAIXO}`} aria-hidden="true">
          {[0, 0.25, 0.5, 0.75, 1].map((parte) => (
            <g key={parte}>
              <line className={parte ? 'tendencia__grelha' : 'tendencia__base'} x1={esquerda} x2={largura - DIREITA} y1={y(maximo * parte)} y2={y(maximo * parte)} />
              <text className="tendencia__eixo" x={esquerda - 8} y={y(maximo * parte) + 4} textAnchor="end">
                {euros ? `${numero(maximo * parte)} €` : numero(maximo * parte)}
              </text>
            </g>
          ))}
          {datasDoEixo(pontos, x).map((data) => (
            <text key={data.i} className="tendencia__eixo" x={x(data.i)} y={CIMA + ALTURA + 20} textAnchor={data.ancora}>
              {data.texto}
            </text>
          ))}
          <path className="tendencia__plano" d={linha(todos, 'plano')} />
          <text className="tendencia__rotulo" x={x(pontos.length - 1) + 8} y={y(pontos.at(-1).plano) + 4}>
            {euros ? `${numero(pontos.at(-1).plano)} €` : numero(pontos.at(-1).plano)}
          </text>
          {reais.length > 0 && (
            <>
              <path className="tendencia__area" d={`${linha(reais, 'real')} L${x(ultimoReal)} ${y(0)} L${x(reais[0])} ${y(0)} Z`} />
              <path className="tendencia__real" d={linha(reais, 'real')} />
              {ativo === null && (
                <>
                  <circle className="tendencia__ponto" cx={x(ultimoReal)} cy={y(pontos[ultimoReal].real)} r="4.5" />
                  <text
                    className="tendencia__rotulo tendencia__rotulo--real"
                    x={x(ultimoReal)}
                    y={y(pontos[ultimoReal].real) < CIMA + 16 ? y(pontos[ultimoReal].real) + 22 : y(pontos[ultimoReal].real) - 12}
                    textAnchor="middle"
                  >
                    {euros ? `${numero(pontos[ultimoReal].real)} €` : numero(pontos[ultimoReal].real)}
                  </text>
                </>
              )}
            </>
          )}
          {ativo !== null && (
            <>
              <line className="tendencia__cursor" x1={x(ativo)} x2={x(ativo)} y1={CIMA} y2={CIMA + ALTURA} />
              <circle className="tendencia__ponto tendencia__ponto--plano" cx={x(ativo)} cy={y(pontos[ativo].plano)} r="4" />
              {pontos[ativo].real !== null && <circle className="tendencia__ponto" cx={x(ativo)} cy={y(pontos[ativo].real)} r="4.5" />}
            </>
          )}
          <rect
            className="tendencia__toque"
            x={esquerda}
            y={CIMA}
            width={largura - esquerda - DIREITA}
            height={ALTURA}
            onPointerMove={escolher}
            onPointerDown={escolher}
            onPointerLeave={() => setAtivo(null)}
          />
        </svg>
      </div>
      <details className="grafico__tabela">
        <summary>Ver os números</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Dia</th>
              <th scope="col">Real</th>
              <th scope="col">Plano</th>
            </tr>
          </thead>
          <tbody>
            {linhasDaTabela.map((i) => (
              <tr key={pontos[i].dia}>
                <td>{diaLongo(pontos[i].dia)}</td>
                <td>{pontos[i].real === null ? '—' : euros ? `${numero(pontos[i].real)} €` : numero(pontos[i].real)}</td>
                <td>{euros ? `${numero(pontos[i].plano)} €` : numero(pontos[i].plano)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
