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

// "▲ 12 %" ou "▼ 8 %" face aos dias anteriores; sem dados antes, não há comparação
function Variacao({ valor, dias }) {
  if (valor === null) return <span className="m-numero__variacao">Sem dados dos {dias} dias anteriores</span>;
  return (
    <span className="m-numero__variacao">
      {valor !== 0 && <em className={valor > 0 ? 'm-sobe' : 'm-desce'}>{`${valor > 0 ? '▲' : '▼'} ${Math.abs(valor)} %`}</em>}
      {valor === 0 ? 'Igual aos' : ' face aos'} {dias} dias anteriores
    </span>
  );
}

/**
 * As visitas do site, na aba «O site» (lib/numeros/estatisticas.js, resumoEstatisticas): os dois números grandes, as
 * visitas de cada dia (toca-se numa coluna para ler o dia; os números também estão numa tabela) e de onde vêm, como
 * contactaram e os textos mais lidos. Sem cookies e sem saber quem visita. Só com o site publicado.
 */
export default function VisitasMeu({ resumo, clinica }) {
  const { dias, porDia } = resumo;
  return (
    <section className="m-bloco m-visitas" aria-labelledby="t-estatisticas">
      <h2 className="m-bloco__titulo" id="t-estatisticas">
        As visitas
      </h2>
      <p className="m-bloco__texto">Nos últimos {dias} dias. Contamos as visitas e os toques nos contactos, sem cookies e sem saber quem visita.</p>

      <div className="m-numeros">
        <div className="m-numero">
          <small>Visitas</small>
          <b className="numero__valor">{numero(resumo.visitas)}</b>
          <Variacao valor={resumo.variacaoVisitas} dias={dias} />
        </div>
        <div className="m-numero">
          <small>Contactos</small>
          <b className="numero__valor">{numero(resumo.contactos)}</b>
          <Variacao valor={resumo.variacaoContactos} dias={dias} />
        </div>
      </div>

      {resumo.visitas === 0 ? (
        <p className="m-nota">Ainda não há visitas contadas. Partilha {clinica ? 'o site' : 'o teu site'}: as visitas aparecem aqui no próprio dia.</p>
      ) : (
        <>
          <GraficoColunas
            titulo="Visitas por dia"
            dica="Toca numa coluna para ver o dia."
            itens={porDia.map((dia) => ({ chave: dia.dia, nome: diaLongo(dia.dia), valor: visitasPorExtenso(dia.visitas), texto: `a ${diaLongo(dia.dia)}`, total: dia.visitas }))}
            eixo={[diaCurto(porDia[0].dia), diaCurto(porDia.at(-1).dia)]}
            tabela={{ resumo: 'Ver os números de cada dia', colunas: ['Dia', 'Visitas'] }}
          />
          <Partes titulo="De onde vêm as visitas" itens={resumo.origens} />
          <Partes titulo={clinica ? 'Como vos contactaram' : 'Como te contactaram'} itens={resumo.contactosPorTipo} />
          <Partes titulo="Textos mais lidos" itens={resumo.leituras.map((leitura) => ({ nome: leitura.titulo, total: leitura.total }))} />
        </>
      )}
      {resumo.colegas > 0 && (
        <p className="m-nota">{`${resumo.colegas === 1 ? '1 pessoa foi' : `${numero(resumo.colegas)} pessoas foram`} ver colegas com vagas a partir ${clinica ? 'do site' : 'do teu site'}.`}</p>
      )}
    </section>
  );
}
