'use client';

import { useEffect, useRef, useState } from 'react';
import { liquidoPorPreco, parametrosDaLigacao, precoPorConsulta } from '@/lib/calculadora';

const INICIAIS = {
  modo: 'cobrar',
  liquidoMes: '1200',
  preco: '50',
  consultasSemana: '15',
  semanasAno: '44',
  faltas: '5',
  custosMes: '250',
  salario: 'nao',
  salarioMes: '1000',
  inicio: '3',
  jovem: 'nao',
  anoJovem: '1',
};

// Os números, cada um com uma régua para arrastar: [mínimo, máximo, passo]. Pode escrever-se um valor fora da régua.
const NUMEROS = {
  liquidoMes: {
    rotulo: 'Quanto queres ganhar por mês',
    ajuda: 'Livre de impostos e de custos. Contamos 12 meses: a recibos verdes, não há subsídios de férias nem de Natal.',
    unidade: '€',
    regua: [300, 5000, 50],
  },
  preco: { rotulo: 'Quanto cobras por consulta', ajuda: 'As consultas de psicologia estão isentas de IVA.', unidade: '€', regua: [15, 150, 1] },
  consultasSemana: { rotulo: 'Consultas por semana', ajuda: 'As que contas ter em média, não o máximo que aguentas.', regua: [1, 40, 1] },
  semanasAno: { rotulo: 'Semanas de trabalho por ano', ajuda: 'Tira as férias, os feriados e alguns dias de doença.', regua: [20, 52, 1] },
  faltas: {
    rotulo: 'Consultas que não se pagam',
    ajuda: 'Em cada 100 marcadas: as faltas e as desmarcações em cima da hora que não cobras.',
    unidade: '%',
    regua: [0, 30, 1],
  },
  custosMes: {
    rotulo: 'Custos do consultório por mês',
    ajuda: 'O gabinete, a quota da Ordem, o seguro, a formação e a supervisão, o contabilista, o telemóvel e o site.',
    unidade: '€',
    regua: [0, 1500, 10],
  },
  salarioMes: { rotulo: 'Salário bruto por mês', ajuda: 'Antes dos descontos. Contamos 14 salários por ano.', unidade: '€', regua: [500, 5000, 10] },
};

// Para onde vai cada consulta, pela ordem da barra (as cores estão no CSS, validadas umas ao lado das outras)
const PARTES = [
  { chave: 'liquido', classe: 'liquido', nome: 'Fica para ti' },
  { chave: 'custos', classe: 'custos', nome: 'Custos do consultório' },
  { chave: 'segurancaSocial', classe: 'seguranca', nome: 'Segurança Social' },
  { chave: 'irs', classe: 'irs', nome: 'IRS' },
];

// "1 200,50" ou "1200.5" passam a 1200.5; um campo vazio não é zero
const numero = (texto) => {
  const limpo = String(texto).replace(/\s/g, '').replace(',', '.');
  return limpo === '' ? NaN : Number(limpo);
};

const EUROS = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const CENTIMOS = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
// + 0 tira o sinal ao zero negativo ("-0 €")
const euros = (valor) => EUROS.format(Math.round(valor) + 0);
const centimos = (valor) => CENTIMOS.format(valor);
// O espaço antes do % não parte a linha
const percentagem = (valor) => `${new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 2 }).format(valor * 100)} %`;
const juntar = (partes) => (partes.length > 1 ? `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}` : partes[0]);
const comMaiuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

const situacaoDe = (valores, fiscal) => ({
  salarioMes: valores.salario === 'sim' ? numero(valores.salarioMes) : 0,
  anoAtividade: Number(valores.inicio),
  irsJovemAno: valores.jovem === 'sim' && Number(valores.anoJovem) <= fiscal.irsJovem.percentagens.length ? Number(valores.anoJovem) : 0,
});

// As contas do modo escolhido. "Quanto cobrar?" arredonda o preço para cima e mostra as contas a esse preço.
function calcular(valores, situacao, fiscal) {
  if (!Number.isFinite(situacao.salarioMes) || situacao.salarioMes < 0) return null;
  const comum = {
    consultasSemana: numero(valores.consultasSemana),
    semanasAno: numero(valores.semanasAno),
    faltas: numero(valores.faltas) / 100,
    custosMes: numero(valores.custosMes),
    ...situacao,
  };
  if (valores.modo === 'fica') return liquidoPorPreco({ ...comum, preco: numero(valores.preco) }, fiscal);
  const minimo = precoPorConsulta({ ...comum, liquidoMes: numero(valores.liquidoMes) }, fiscal);
  return minimo && liquidoPorPreco({ ...comum, preco: Math.max(1, Math.ceil(minimo.preco - 0.005)) }, fiscal);
}

// O ano que vem, se só mudar o tempo: acaba a isenção da Segurança Social do início, o desconto do IRS do início baixa
// e o IRS Jovem avança um ano. Devolve { muda: a frase com o que muda, entao, valor: o novo preço ou o que fica por mês },
// ou null se nada mudar.
function proximoAno(valores, situacao, contas, fiscal) {
  const depois = {
    ...situacao,
    anoAtividade: Math.min(3, situacao.anoAtividade + 1),
    irsJovemAno: situacao.irsJovemAno && situacao.irsJovemAno < fiscal.irsJovem.percentagens.length ? situacao.irsJovemAno + 1 : 0,
  };
  const contasDepois = calcular(valores, depois, fiscal);
  if (!contas || !contasDepois) return null;

  const muda = [];
  if (!contas.segurancaSocial && contasDepois.segurancaSocial) muda.push('começas a pagar Segurança Social');
  if (!situacao.salarioMes && situacao.anoAtividade < 3) {
    const [primeiro, segundo] = fiscal.irs.reducaoInicio;
    muda.push(situacao.anoAtividade === 1 ? `o desconto de início de atividade no IRS baixa de ${percentagem(primeiro)} para ${percentagem(segundo)}` : 'acaba o desconto de início de atividade no IRS');
  }
  const isento = (ano) => (ano ? fiscal.irsJovem.percentagens[ano - 1] : 0);
  if (isento(situacao.irsJovemAno) !== isento(depois.irsJovemAno)) {
    muda.push(depois.irsJovemAno ? `o IRS Jovem passa de ${percentagem(isento(situacao.irsJovemAno))} para ${percentagem(isento(depois.irsJovemAno))} isento` : 'acaba o IRS Jovem');
  }

  const fica = valores.modo === 'fica';
  if (!muda.length || (fica ? Math.abs(contasDepois.liquidoMes - contas.liquidoMes) < 5 : contasDepois.preco === contas.preco)) return null;
  return {
    muda: `Em ${fiscal.ano + 1}, ${juntar(muda)}.`,
    entao: fica ? 'Com as regras de hoje, a cobrar o mesmo, ficas com' : 'Com as regras de hoje, o preço mínimo passa a',
    valor: fica ? `${euros(contasDepois.liquidoMes)} por mês` : euros(contasDepois.preco),
  };
}

function CampoNumero({ nome, valor, mudar }) {
  const { rotulo, ajuda, unidade, regua } = NUMEROS[nome];
  const [minimo, maximo, passo] = regua;
  const id = `c-${nome}`;
  const atual = numero(valor);
  return (
    <div className="campo deslizante">
      <div className="deslizante__topo">
        <label htmlFor={id}>{rotulo}</label>
        <div className="com-unidade">
          <input
            id={id}
            type="text"
            inputMode="decimal"
            maxLength={7}
            value={valor}
            aria-describedby={`${id}-ajuda`}
            onChange={(evento) => mudar(nome, evento.target.value.replace(/[^\d.,\s]/g, ''))}
          />
          {/* Sempre, mesmo vazio: as caixas ficam alinhadas umas com as outras */}
          <span aria-hidden="true">{unidade}</span>
        </div>
      </div>
      {/* A régua é um atalho para o rato e o dedo: no teclado e nos leitores de ecrã, o campo de cima chega */}
      <input
        className="deslizante__regua"
        type="range"
        min={minimo}
        max={maximo}
        step={passo}
        value={Number.isFinite(atual) ? Math.min(Math.max(atual, minimo), maximo) : minimo}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(evento) => mudar(nome, evento.target.value)}
      />
      <p className="campo__ajuda" id={`${id}-ajuda`}>
        {ajuda}
      </p>
    </div>
  );
}

function Escolhas({ nome, pergunta, ajuda, opcoes, valor, mudar }) {
  return (
    <fieldset className="campo campo--escolhas" aria-describedby={ajuda ? `c-${nome}-ajuda` : undefined}>
      <legend>{pergunta}</legend>
      {ajuda && (
        <p className="campo__ajuda" id={`c-${nome}-ajuda`}>
          {ajuda}
        </p>
      )}
      <div className="escolhas">
        {opcoes.map((opcao) => (
          <label key={opcao.valor} className="escolha">
            <input type="radio" name={nome} value={opcao.valor} checked={valor === opcao.valor} onChange={() => mudar(nome, opcao.valor)} />
            {opcao.nome}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// A barra com o que sai de cada consulta, e a legenda com os valores. Passar o rato (ou o dedo) por uma parte destaca-a
// nas duas.
function Reparticao({ contas }) {
  const [ativa, setAtiva] = useState(null);
  const partes = PARTES.map((parte) => ({ ...parte, valor: Math.max(0, contas[parte.chave]) }));
  return (
    <div onMouseLeave={() => setAtiva(null)}>
      <div className="reparticao" aria-hidden="true">
        {partes
          .filter((parte) => parte.valor > 0)
          .map((parte) => (
            <span
              key={parte.chave}
              className={`reparticao__parte reparticao__parte--${parte.classe}`}
              style={{ flexGrow: parte.valor }}
              data-apagada={ativa && ativa !== parte.chave ? '' : undefined}
              onMouseEnter={() => setAtiva(parte.chave)}
            />
          ))}
      </div>
      <ul className="reparticao__legenda">
        {partes.map((parte) => (
          <li key={parte.chave} data-ativa={ativa === parte.chave ? '' : undefined} onMouseEnter={() => setAtiva(parte.chave)}>
            <span className={`reparticao__cor reparticao__parte--${parte.classe}`} aria-hidden="true" />
            <span className="reparticao__nome">
              {parte.nome}
              <span className="reparticao__percentagem">{percentagem(Math.round((parte.valor / contas.faturacao) * 100) / 100)} do preço</span>
            </span>
            <span className="reparticao__valor">{centimos(parte.valor / contas.consultas)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// As contas do ano, por mês ou no ano inteiro
function ContasDoAno({ contas, situacao, fiscal }) {
  const [periodo, setPeriodo] = useState('mes');
  const divisor = periodo === 'mes' ? 12 : 1;
  // Os negativos com o sinal de menos, como as linhas que se tiram; e nada de "− 0 €"
  const valor = (total) => (Math.round(total / divisor) < 0 ? `− ${euros(-total / divisor)}` : euros(total / divisor));
  const menos = (total) => (Math.round(total / divisor) > 0 ? `− ${euros(total / divisor)}` : euros(0));
  const limiteAcumulacao = fiscal.segurancaSocial.acumulacaoIAS * fiscal.ias;
  const comSalario = situacao.salarioMes >= fiscal.segurancaSocial.salarioMinimoIAS * fiscal.ias;

  const notas = [];
  if (!contas.segurancaSocial && situacao.anoAtividade === 1) {
    notas.push('Segurança Social isenta nos primeiros 12 meses, se é a primeira vez que passas recibos verdes.');
  } else if (comSalario) {
    notas.push(
      `Como também tens salário, só pagas Segurança Social sobre o que passar de ${centimos(limiteAcumulacao)} por mês de rendimento relevante (${percentagem(fiscal.segurancaSocial.base)} do que faturas).`,
    );
  }
  if (situacao.salarioMes > 0) notas.push('O IRS é o que as consultas acrescentam ao IRS do teu salário.');
  if (situacao.irsJovemAno) {
    notas.push(
      `O IRS Jovem isenta ${percentagem(fiscal.irsJovem.percentagens[situacao.irsJovemAno - 1])} do que ganhas a trabalhar, até ${euros(fiscal.irsJovem.limiteIAS * fiscal.ias)} por ano.`,
    );
  }

  return (
    <section className="grupo" aria-labelledby="t-contas">
      <div className="contas__topo">
        <h2 id="t-contas">As contas</h2>
        <fieldset className="modos modos--pequenos">
          <legend className="escondido">Ver as contas</legend>
          {[
            ['mes', 'Por mês'],
            ['ano', 'No ano'],
          ].map(([chave, nome]) => (
            <label key={chave} className="modo">
              <input type="radio" name="periodo" value={chave} checked={periodo === chave} onChange={() => setPeriodo(chave)} />
              {nome}
            </label>
          ))}
        </fieldset>
      </div>
      <table className="contas">
        <tbody>
          <tr>
            <th scope="row">
              O que faturas
              <span className="contas__detalhe">
                {new Intl.NumberFormat('pt-PT').format(Math.round(contas.consultas / divisor))} consultas pagas, a {euros(contas.preco)}
              </span>
            </th>
            <td>{valor(contas.faturacao)}</td>
          </tr>
          <tr>
            <th scope="row">Segurança Social</th>
            <td>{contas.segurancaSocial ? menos(contas.segurancaSocial) : 'Isenta'}</td>
          </tr>
          <tr>
            <th scope="row">IRS</th>
            <td>{menos(contas.irs)}</td>
          </tr>
          <tr>
            <th scope="row">Custos do consultório</th>
            <td>{menos(contas.custos)}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Fica para ti</th>
            <td>{valor(contas.liquido)}</td>
          </tr>
        </tfoot>
      </table>
      {notas.length > 0 && (
        <ul className="contas__notas">
          {notas.map((nota) => (
            <li key={nota}>{nota}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

// As regras que as contas seguem, com os valores de modelos/fiscal.json e as fontes
function ComoFazemos({ fiscal }) {
  const { irs, segurancaSocial: ss, ias } = fiscal;
  const verificado = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(fiscal.verificado));
  return (
    <details className="grupo calculadora__metodo">
      <summary>
        <h2>Como fazemos as contas</h2>
      </summary>
      <ul>
        <li>
          <strong>Segurança Social:</strong> {percentagem(ss.taxa)} sobre {percentagem(ss.base)} do que faturas ({percentagem(ss.taxa * ss.base)}), com o mínimo de{' '}
          {euros(ss.minimoMensal)} por mês. Nada nos primeiros 12 meses, se é a primeira vez que passas recibos verdes. Com um salário de pelo menos{' '}
          {centimos(ss.salarioMinimoIAS * ias)} por mês, de outra entidade, só pagas sobre o que passar de {centimos(ss.acumulacaoIAS * ias)} por mês de rendimento
          relevante.
        </li>
        <li>
          <strong>IRS:</strong> no regime simplificado, conta {percentagem(irs.coeficiente)} do que faturas. No ano em que começas e no seguinte, se não tiveres
          salário, conta {percentagem(irs.coeficiente * (1 - irs.reducaoInicio[0]))} e {percentagem(irs.coeficiente * (1 - irs.reducaoInicio[1]))}. A Segurança
          Social acima de {percentagem(irs.segurancaSocialDedutivelAcima)} do que faturas desconta. Se as despesas com fatura (como a renda do consultório e a
          formação) e a dedução de {centimos(irs.deducaoEspecificaIAS * ias)} não chegarem a {percentagem(irs.despesasJustificadas)} do que faturas, a diferença
          também conta.
        </li>
        <li>
          Depois, os escalões de {fiscal.ano}, o mínimo de existência, o IRS Jovem (até {euros(fiscal.irsJovem.limiteIAS * ias)} isentos por ano) e a dedução de{' '}
          {euros(irs.despesasGerais)} das despesas gerais familiares. Com salário, contamos só o IRS que as consultas acrescentam.
        </li>
        <li>
          Contamos uma pessoa sozinha e sem as outras deduções (saúde, educação, casa e filhos), que baixam o IRS. Onde a lei deixa dúvidas, seguimos a leitura que dá
          mais imposto: o preço sugerido fica do lado seguro.
        </li>
      </ul>
      <p className="calculadora__fontes">
        Regras de {fiscal.ano}, verificadas a {verificado}, com:
      </p>
      <ul className="calculadora__fontes">
        {fiscal.fontes.map((fonte) => (
          <li key={fonte}>{fonte}</li>
        ))}
      </ul>
      <p className="calculadora__fontes">É uma estimativa: antes de decidires, confirma com um contabilista.</p>
    </details>
  );
}

// iniciais: os valores de uma ligação partilhada (lib/calculadora.js, valoresDaLigacao).
// preLancamento: antes de abrir, o botão do fim leva à lista de lançamento em vez do /comecar
export default function CalculadoraPreco({ fiscal, iniciais = {}, preLancamento = false }) {
  const [valores, setValores] = useState(() => ({ ...INICIAIS, ...iniciais }));
  const [mensagemPartilha, setMensagemPartilha] = useState('');
  const mudar = (nome, valor) => {
    setValores((atuais) => ({ ...atuais, [nome]: valor }));
    setMensagemPartilha('');
  };

  const situacao = situacaoDe(valores, fiscal);
  const contas = calcular(valores, situacao, fiscal);
  const proximo = proximoAno(valores, situacao, contas, fiscal);
  const fica = valores.modo === 'fica';
  const perde = fica && contas && contas.liquido <= 0;

  // Ao trocar de pergunta, os números continuam os mesmos: o preço passa para o outro lado, ou o que fica
  const mudarModo = (modo) => {
    setValores((atuais) => {
      if (!contas || atuais.modo === modo) return { ...atuais, modo };
      if (modo === 'fica') return { ...atuais, modo, preco: String(contas.preco) };
      return { ...atuais, modo, liquidoMes: contas.liquidoMes > 0 ? String(Math.floor(contas.liquidoMes)) : atuais.liquidoMes };
    });
    setMensagemPartilha('');
  };

  // Enquanto o resultado está mais abaixo, o número fica numa barra no fundo do ecrã
  const resultado = useRef(null);
  const [resultadoAbaixo, setResultadoAbaixo] = useState(false);
  useEffect(() => {
    const observador = new IntersectionObserver(([entrada]) => setResultadoAbaixo(!entrada.isIntersecting && entrada.boundingClientRect.top > 0));
    observador.observe(resultado.current);
    return () => observador.disconnect();
  }, []);

  // No telemóvel abre a partilha do sistema; no computador, copia a ligação
  const partilhar = async () => {
    const ligacao = `${window.location.origin}/quanto-cobrar?${parametrosDaLigacao(valores)}&de=calculadora-partilha`;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: 'Quanto cobrar por consulta?', text: 'Fiz as contas ao preço da consulta, com a Segurança Social e o IRS:', url: ligacao });
      } catch {
        // Fechou a partilha sem escolher
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(ligacao);
      setMensagemPartilha('Ligação copiada. Quem a abrir vê estas contas.');
    } catch {
      setMensagemPartilha(`Copia esta ligação: ${ligacao}`);
    }
  };

  return (
    <>
      <div className="calculadora__entradas">
        <fieldset className="modos">
          <legend className="escondido">O que queres saber?</legend>
          {[
            ['cobrar', 'Quanto cobrar?'],
            ['fica', 'Quanto me fica?'],
          ].map(([chave, nome]) => (
            <label key={chave} className="modo">
              <input type="radio" name="modo" value={chave} checked={valores.modo === chave} onChange={() => mudarModo(chave)} />
              {nome}
            </label>
          ))}
        </fieldset>

        <form className="grupo" onSubmit={(evento) => evento.preventDefault()} aria-labelledby="t-numeros">
          <h2 id="t-numeros">Os teus números</h2>
          <div className="calculadora__campos">
            {[fica ? 'preco' : 'liquidoMes', 'consultasSemana', 'semanasAno', 'faltas', 'custosMes'].map((nome) => (
              <CampoNumero key={nome} nome={nome} valor={valores[nome]} mudar={mudar} />
            ))}
          </div>
        </form>

        <form className="grupo" onSubmit={(evento) => evento.preventDefault()} aria-labelledby="t-situacao">
          <h2 id="t-situacao">A tua situação</h2>
          <div className="calculadora__situacao">
            <Escolhas
              nome="salario"
              pergunta="Também recebes um salário?"
              ajuda="De um trabalho por conta de outrem. Muda o IRS e, muitas vezes, livra-te da Segurança Social."
              opcoes={[
                { valor: 'nao', nome: 'Não' },
                { valor: 'sim', nome: 'Sim' },
              ]}
              valor={valores.salario}
              mudar={mudar}
            />
            {valores.salario === 'sim' && <CampoNumero nome="salarioMes" valor={valores.salarioMes} mudar={mudar} />}
            <Escolhas
              nome="inicio"
              pergunta="Quando começaste a passar recibos verdes?"
              ajuda={`Se já tiveste atividade aberta antes, escolhe «Antes de ${fiscal.ano - 1}»: as ajudas do início são só para quem começa pela primeira vez.`}
              opcoes={[
                { valor: '1', nome: `Em ${fiscal.ano}, ou vou começar` },
                { valor: '2', nome: `Em ${fiscal.ano - 1}` },
                { valor: '3', nome: `Antes de ${fiscal.ano - 1}` },
              ]}
              valor={valores.inicio}
              mudar={mudar}
            />
            <Escolhas
              nome="jovem"
              pergunta={`Tens ${fiscal.irsJovem.idadeMaxima} anos ou menos?`}
              ajuda="Para o IRS Jovem. Não conta se fores dependente dos teus pais no IRS."
              opcoes={[
                { valor: 'nao', nome: 'Não' },
                { valor: 'sim', nome: 'Sim' },
              ]}
              valor={valores.jovem}
              mudar={mudar}
            />
            {valores.jovem === 'sim' && (
              <div className="campo">
                <label htmlFor="c-anoJovem">Há quantos anos tens rendimentos do trabalho?</label>
                <p className="campo__ajuda" id="c-anoJovem-ajuda">
                  De salário ou de recibos verdes, a contar com este. Os anos sem nenhuns não contam.
                </p>
                <select id="c-anoJovem" value={valores.anoJovem} aria-describedby="c-anoJovem-ajuda" onChange={(evento) => mudar('anoJovem', evento.target.value)}>
                  {fiscal.irsJovem.percentagens.map((isento, indice) => (
                    <option key={indice} value={String(indice + 1)}>
                      {indice + 1}.º ano, {percentagem(isento)} isento
                    </option>
                  ))}
                  <option value={String(fiscal.irsJovem.percentagens.length + 1)}>Mais de {fiscal.irsJovem.percentagens.length}: já não tens</option>
                </select>
              </div>
            )}
          </div>
        </form>
      </div>

      {contas && resultadoAbaixo && (
        <a className="calculadora__resumo" href="#resultado">
          <span>{fica ? 'Ficas com' : 'Cobra pelo menos'}</span>
          <strong>{fica ? `${euros(contas.liquidoMes)} por mês` : `${euros(contas.preco)} por consulta`}</strong>
          <span className="calculadora__resumo-ver">Ver as contas</span>
        </a>
      )}

      <section className="resultado" id="resultado" ref={resultado} aria-live="polite" aria-labelledby="t-resultado">
        {!contas ? (
          <h2 id="t-resultado">Preenche os números para veres as contas.</h2>
        ) : fica && perde ? (
          <>
            <h2 id="t-resultado">A {euros(contas.preco)} por consulta, não sobra nada</h2>
            <p className="resultado__nota">As consultas não pagam os custos e os impostos: faltam {euros(-contas.liquidoMes)} por mês.</p>
            <div className="acoes">
              <button type="button" className="botao botao--luz" onClick={() => mudarModo('cobrar')}>
                Ver o preço mínimo
              </button>
            </div>
          </>
        ) : fica ? (
          <>
            <h2 id="t-resultado">Ficas com</h2>
            <p className="resultado__preco">
              {euros(contas.liquidoMes)} <span>por mês</span>
            </p>
            <p className="resultado__nota">Livres de impostos e de custos, a cobrar {euros(contas.preco)} por consulta.</p>
          </>
        ) : (
          <>
            <h2 id="t-resultado">Cobra pelo menos</h2>
            <p className="resultado__preco">
              {euros(contas.preco)} <span>por consulta</span>
            </p>
            <p className="resultado__nota">Para ficares com {euros(numero(valores.liquidoMes))} por mês, livres de impostos e de custos.</p>
          </>
        )}
        {proximo && !perde && (
          <p className="resultado__proximo">
            {proximo.muda} {proximo.entao} <strong>{proximo.valor}</strong>.
          </p>
        )}
      </section>

      {contas && !perde && (
        <section className="grupo calculadora__reparticao" aria-labelledby="t-reparticao">
          <h2 id="t-reparticao">Para onde vai cada consulta de {euros(contas.preco)}</h2>
          <Reparticao contas={contas} />
          <div className="acoes">
            <button type="button" className="botao botao--contorno" onClick={partilhar}>
              Partilhar estas contas
            </button>
          </div>
          <p className="calculadora__partilha" role="status">
            {mensagemPartilha}
          </p>
        </section>
      )}

      {contas && <ContasDoAno contas={contas} situacao={situacao} fiscal={fiscal} />}

      <ComoFazemos fiscal={fiscal} />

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
