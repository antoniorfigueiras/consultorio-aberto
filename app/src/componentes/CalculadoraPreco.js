'use client';

import { useState } from 'react';
import { precoPorConsulta } from '@/lib/calculadora';

const CAMPOS = [
  {
    nome: 'liquidoMes',
    rotulo: 'Quanto queres ganhar por mês',
    ajuda: 'Livre de impostos e custos. Contamos 12 meses: não há subsídios de férias nem de Natal.',
    unidade: '€',
  },
  { nome: 'consultasSemana', rotulo: 'Consultas por semana', ajuda: 'As que contas ter em média, não o máximo que aguentas.' },
  { nome: 'semanasAno', rotulo: 'Semanas de trabalho por ano', ajuda: 'Tira as férias, os feriados e alguns dias de doença.' },
  { nome: 'custosMes', rotulo: 'Custos do consultório por mês', ajuda: 'Gabinete, quota da Ordem, seguro, telemóvel e site.', unidade: '€' },
];

const INICIAIS = { liquidoMes: '1200', consultasSemana: '15', semanasAno: '44', custosMes: '250', primeiroAno: false, irsJovem: '' };

// "1 200,50" ou "1200.5" passam a 1200.5; um campo vazio não é zero
const numero = (texto) => {
  const limpo = String(texto).replace(/\s/g, '').replace(',', '.');
  return limpo === '' ? NaN : Number(limpo);
};

const euros = (valor) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(valor);

// preLancamento: antes de abrir, o botão do fim leva à lista de lançamento em vez do /comecar
export default function CalculadoraPreco({ fiscal, preLancamento = false }) {
  const [valores, setValores] = useState(INICIAIS);
  const mudar = (nome, valor) => setValores((atuais) => ({ ...atuais, [nome]: valor }));

  const contas = precoPorConsulta(
    {
      liquidoMes: numero(valores.liquidoMes),
      consultasSemana: numero(valores.consultasSemana),
      semanasAno: numero(valores.semanasAno),
      custosMes: numero(valores.custosMes),
      primeiroAno: valores.primeiroAno,
      irsJovem: valores.irsJovem,
    },
    fiscal,
  );

  return (
    <>
      <form className="grupo" onSubmit={(evento) => evento.preventDefault()} aria-label="Os teus números">
        <div className="calculadora__campos">
          {CAMPOS.map(({ nome, rotulo, ajuda, unidade }) => (
            <div className="campo" key={nome}>
              <label htmlFor={`c-${nome}`}>{rotulo}</label>
              <p className="campo__ajuda" id={`c-${nome}-ajuda`}>
                {ajuda}
              </p>
              <div className="com-unidade">
                <input
                  id={`c-${nome}`}
                  type="text"
                  inputMode="decimal"
                  maxLength={7}
                  value={valores[nome]}
                  aria-describedby={`c-${nome}-ajuda`}
                  onChange={(evento) => mudar(nome, evento.target.value.replace(/[^\d.,\s]/g, ''))}
                />
                {unidade && <span aria-hidden="true">{unidade}</span>}
              </div>
            </div>
          ))}

          <div className="campo">
            <label htmlFor="c-irs-jovem">IRS Jovem</label>
            <p className="campo__ajuda" id="c-irs-jovem-ajuda">
              Até aos 35 anos, parte do rendimento fica isenta de IRS nos primeiros 10 anos de trabalho.
            </p>
            <select id="c-irs-jovem" value={valores.irsJovem} aria-describedby="c-irs-jovem-ajuda" onChange={(evento) => mudar('irsJovem', evento.target.value)}>
              <option value="">Não tenho</option>
              {fiscal.irsJovem.isencao.map((opcao) => (
                <option key={opcao.valor} value={opcao.valor}>
                  {opcao.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="caixa-verificacao calculadora__primeiro-ano">
            <input id="c-primeiro-ano" type="checkbox" checked={valores.primeiroAno} onChange={(evento) => mudar('primeiroAno', evento.target.checked)} />
            <label htmlFor="c-primeiro-ano">Estou nos primeiros 12 meses de atividade (não pago Segurança Social)</label>
          </div>
        </div>
      </form>

      <section className="resultado" aria-live="polite" aria-labelledby="t-resultado">
        {contas ? (
          <>
            <h2 id="t-resultado">Cobra pelo menos</h2>
            <p className="resultado__preco">
              {euros(Math.ceil(contas.preco))} <span>por consulta</span>
            </p>
            <p className="resultado__nota">
              Em {fiscal.precoMedio.ano}, uma consulta de psicologia custava em média {fiscal.precoMedio.valor} €.
            </p>
          </>
        ) : (
          <h2 id="t-resultado">Preenche os números para veres o preço.</h2>
        )}
      </section>

      {contas && (
        <section className="grupo" aria-labelledby="t-contas">
          <h2 id="t-contas">As contas do ano</h2>
          <dl className="contas">
            <div>
              <dt>Faturas {contas.consultas.toLocaleString('pt-PT')} consultas</dt>
              <dd>{euros(contas.faturacao)}</dd>
            </div>
            <div>
              <dt>Segurança Social</dt>
              <dd>{valores.primeiroAno ? 'Isento' : `− ${euros(contas.segurancaSocial)}`}</dd>
            </div>
            <div>
              <dt>IRS (estimativa)</dt>
              <dd>− {euros(contas.irs)}</dd>
            </div>
            <div>
              <dt>Custos do consultório</dt>
              <dd>− {euros(contas.custos)}</dd>
            </div>
            <div className="contas__total">
              <dt>Fica para ti</dt>
              <dd>{euros(contas.liquido)}</dd>
            </div>
          </dl>
          <p className="campo__ajuda contas__nota">
            Estimativa com os valores de {fiscal.ano}, no regime simplificado, para quem só tem este rendimento. As consultas de psicologia estão isentas de
            IVA. Se também trabalhas por conta de outrem, o IRS sobe e podes estar isento de Segurança Social. Antes de decidires, confirma com um
            contabilista.
          </p>
        </section>
      )}

      <section className="grupo" aria-labelledby="t-site">
        <h2 id="t-site">Já sabes quanto cobrar. Falta o site.</h2>
        {preLancamento ? (
          <>
            <p className="campo__ajuda">O Consultório Aberto abre em breve. Deixa o teu email e avisamos-te no dia.</p>
            <div className="acoes">
              <a className="botao botao--luz" href="/#lista">
                Avisa-me no lançamento
              </a>
            </div>
          </>
        ) : (
          <>
            <p className="campo__ajuda">Responde a umas perguntas e vê o teu site a ganhar forma. Só pagas se o aprovares.</p>
            <div className="acoes">
              <a className="botao botao--luz" href="/comecar">
                Vê o teu site em 3 minutos
              </a>
            </div>
          </>
        )}
      </section>
    </>
  );
}
