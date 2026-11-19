'use client';

import { diaPorExtenso } from '@/lib/agenda/disponibilidade';
import GraficoColunas from '../comuns/GraficoColunas';
import Partes from '../comuns/Partes';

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

/**
 * Visitas e contactos do site nos últimos dias (lib/numeros/estatisticas.js, resumoEstatisticas).
 * Cada coluna do gráfico mostra o dia e as visitas ao passar o rato, ao tocar ou com o teclado.
 * compacto: na app, os dois números ficam à vista, e o gráfico e as origens abrem ao tocar.
 */
export default function EstatisticasSite({ resumo, titulo = 'O teu site', compacto = false }) {
  const { dias, porDia } = resumo;
  const detalhe = (
    <>
      <GraficoColunas
        titulo="Visitas por dia"
        dica="Toca numa coluna para ver o dia."
        itens={porDia.map((dia) => ({ chave: dia.dia, nome: diaLongo(dia.dia), valor: visitasPorExtenso(dia.visitas), texto: `a ${diaLongo(dia.dia)}`, total: dia.visitas }))}
        eixo={[diaCurto(porDia[0].dia), diaCurto(porDia.at(-1).dia)]}
        tabela={{ resumo: 'Ver os números de cada dia', colunas: ['Dia', 'Visitas'] }}
      />

      <Partes titulo="De onde vêm as visitas" itens={resumo.origens} />
      <Partes titulo="Como te contactaram" itens={resumo.contactosPorTipo} />
      <Partes titulo="Textos mais lidos" itens={resumo.leituras.map((leitura) => ({ nome: leitura.titulo, total: leitura.total }))} />
      {resumo.colegas > 0 && (
        <p className="campo__ajuda">
          {resumo.colegas === 1 ? '1 pessoa foi' : `${numero(resumo.colegas)} pessoas foram`} ver colegas com vagas a partir do teu site.
        </p>
      )}
    </>
  );

  return (
    <section className={`grupo estatisticas${compacto ? ' estatisticas--compactas' : ''}`} aria-labelledby="t-estatisticas">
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
      ) : compacto ? (
        <details className="resumo-dobravel estatisticas__mais">
          <summary>Ver o gráfico e de onde vêm as visitas</summary>
          {detalhe}
        </details>
      ) : (
        detalhe
      )}
    </section>
  );
}
