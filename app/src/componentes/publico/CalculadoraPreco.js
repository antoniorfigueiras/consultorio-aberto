'use client';

import { useEffect, useRef, useState } from 'react';
import { liquidoPorPreco, parametrosDaLigacao, precoPorConsulta, salarioEquivalente } from '@/lib/publico/calculadora';
import { daProfissao } from '@/lib/pedido/profissao';

const INICIAIS = {
  profissao: 'psicologia',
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

// As palavras da profissão escolhida: "consulta" ou "sessão" (lib/pedido/profissao.js) e o nome da área ("psicologia")
const palavrasDe = (profissao) => {
  const { nome, sessao, sessoes } = daProfissao(profissao);
  return { profissao, consulta: sessao, consultas: sessoes.toLowerCase(), Consultas: sessoes, area: nome.toLowerCase() };
};

// O que entra nos custos de cada profissão, com a quota da Ordem (verificada a 3/11/2026: pesquisa/10-outras-profissoes.md)
const CUSTOS = {
  psicologia: 'O gabinete, a quota da Ordem, o seguro, a formação e a supervisão, o contabilista, o telemóvel e o site.',
  nutricao: 'O gabinete, a quota da Ordem (75 € por ano nos dois primeiros anos, depois 150 €), o seguro, a formação, o contabilista, o telemóvel e o site.',
  fisioterapia: 'O espaço e o equipamento, a quota da Ordem (144 € por ano), o seguro, a formação, o contabilista, o telemóvel e o site.',
  'terapia-da-fala': 'O gabinete, os materiais, o seguro, a formação, o contabilista, o telemóvel e o site. Não há quota de Ordem.',
};

// Os números, cada um com uma régua para arrastar: [mínimo, máximo, passo]. Pode escrever-se um valor fora da régua.
// p: as palavras da profissão (palavrasDe)
const numeros = (p) => ({
  liquidoMes: {
    rotulo: 'Quanto queres ganhar por mês',
    ajuda: 'Livre de impostos e de custos. Contamos 12 meses: a recibos verdes, não há subsídios de férias nem de Natal.',
    unidade: '€',
    regua: [300, 5000, 50],
  },
  preco: { rotulo: `Quanto cobras por ${p.consulta}`, ajuda: `As ${p.consultas} de ${p.area} estão isentas de IVA.`, unidade: '€', regua: [15, 150, 1] },
  consultasSemana: { rotulo: `${p.Consultas} por semana`, ajuda: 'As que contas ter em média, não o máximo que aguentas.', regua: [1, 40, 1] },
  semanasAno: { rotulo: 'Semanas de trabalho por ano', ajuda: 'Tira as férias, os feriados e alguns dias de doença.', regua: [20, 52, 1] },
  faltas: {
    rotulo: `${p.Consultas} que não se pagam`,
    ajuda: 'Em cada 100 marcadas: as faltas e as desmarcações em cima da hora que não cobras.',
    unidade: '%',
    regua: [0, 30, 1],
  },
  custosMes: {
    rotulo: 'Custos do consultório por mês',
    ajuda: CUSTOS[p.profissao] ?? CUSTOS.psicologia,
    unidade: '€',
    regua: [0, 1500, 10],
  },
  salarioMes: { rotulo: 'Salário bruto por mês', ajuda: 'Antes dos descontos. Contamos 14 salários por ano.', unidade: '€', regua: [500, 5000, 10] },
});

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
const diferenca = (valor) => (valor > 0 ? `+${euros(valor)}` : `− ${euros(-valor)}`);
const juntar = (partes) => (partes.length > 1 ? `${partes.slice(0, -1).join(', ')} e ${partes.at(-1)}` : partes[0]);
const comMaiuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

// Os números que faltam ou não servem: as consultas e as semanas não podem ser zero, e as faltas vão até 90 %
function emFalta(valores) {
  const nomes = [valores.modo === 'fica' ? 'preco' : 'liquidoMes', 'consultasSemana', 'semanasAno', 'faltas', 'custosMes'];
  if (valores.salario === 'sim') nomes.push('salarioMes');
  return nomes.filter((nome) => {
    const valor = numero(valores[nome]);
    if (!Number.isFinite(valor) || valor < 0) return true;
    return (['consultasSemana', 'semanasAno'].includes(nome) && valor === 0) || (nome === 'faltas' && valor > 90);
  });
}

const situacaoDe = (valores, fiscal) => ({
  salarioMes: valores.salario === 'sim' ? numero(valores.salarioMes) : 0,
  anoAtividade: Number(valores.inicio),
  irsJovemAno: valores.jovem === 'sim' && Number(valores.anoJovem) <= fiscal.irsJovem.percentagens.length ? Number(valores.anoJovem) : 0,
});

// As contas do modo escolhido. "Quanto cobrar?" arredonda o preço para cima e mostra as contas a esse preço.
function calcular(valores, situacao, fiscal) {
  if (emFalta(valores).length) return null;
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

// O ano seguinte da mesma pessoa: acaba a isenção da Segurança Social do início, o desconto do IRS do início baixa e o
// IRS Jovem avança um ano
const avancar = (situacao, fiscal) => ({
  ...situacao,
  anoAtividade: Math.min(3, situacao.anoAtividade + 1),
  irsJovemAno: situacao.irsJovemAno && situacao.irsJovemAno < fiscal.irsJovem.percentagens.length ? situacao.irsJovemAno + 1 : 0,
});

// O que muda de um ano para o seguinte, em frases curtas
function oQueMuda(antes, depois, contasAntes, contasDepois, fiscal) {
  const muda = [];
  if (!contasAntes.segurancaSocial && contasDepois.segurancaSocial) muda.push('começas a pagar Segurança Social');
  if (!antes.salarioMes && antes.anoAtividade < 3) {
    const [primeiro, segundo] = fiscal.irs.reducaoInicio;
    muda.push(antes.anoAtividade === 1 ? `o desconto do início no IRS baixa de ${percentagem(primeiro)} para ${percentagem(segundo)}` : 'acaba o desconto do início no IRS');
  }
  const isento = (ano) => (ano ? fiscal.irsJovem.percentagens[ano - 1] : 0);
  if (isento(antes.irsJovemAno) !== isento(depois.irsJovemAno)) {
    muda.push(depois.irsJovemAno ? `o IRS Jovem baixa de ${percentagem(isento(antes.irsJovemAno))} para ${percentagem(isento(depois.irsJovemAno))}` : 'acaba o IRS Jovem');
  }
  return muda;
}

// Este ano e os dois seguintes, se só passar o tempo, com as regras de hoje. null se o preço (ou o que fica) não mudar.
function proximosAnos(valores, situacao, contas, fiscal) {
  if (!contas) return null;
  const anos = [{ ano: fiscal.ano, contas, muda: [] }];
  let antes = situacao;
  for (let i = 1; i <= 2; i++) {
    const depois = avancar(antes, fiscal);
    const contasDepois = calcular(valores, depois, fiscal);
    if (!contasDepois) return null;
    anos.push({ ano: fiscal.ano + i, contas: contasDepois, muda: oQueMuda(antes, depois, anos[i - 1].contas, contasDepois, fiscal) });
    antes = depois;
  }
  const valor = ({ contas: c }) => (valores.modo === 'fica' ? Math.round(c.liquidoMes) : c.preco);
  return anos.some((ano) => valor(ano) !== valor(anos[0])) ? anos : null;
}

function CampoNumero({ nome, valor, mudar, p, destaque = false, invalido = false }) {
  const { rotulo, ajuda, unidade, regua } = numeros(p)[nome];
  const [minimo, maximo, passo] = regua;
  const id = `c-${nome}`;
  const atual = numero(valor);
  return (
    <div className={`campo deslizante${destaque ? ' deslizante--destaque' : ''}`}>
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
            aria-invalid={invalido || undefined}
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
        {partes.map((parte) => (
          <span
            key={parte.chave}
            className={`reparticao__parte reparticao__parte--${parte.classe}`}
            style={{ flexGrow: parte.valor }}
            data-vazia={parte.valor > 0 ? undefined : ''}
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

// Este ano e os seguintes, para quem está a começar ou tem IRS Jovem
function ProximosAnos({ anos, fica }) {
  const valor = ({ contas }) => (fica ? contas.liquidoMes : contas.preco);
  const desteAno = valor(anos[0]);
  return (
    <section className="grupo" id="proximos-anos" data-seccao="Os próximos anos" aria-labelledby="t-anos">
      <h2 id="t-anos">E nos próximos anos?</h2>
      <p className="campo__ajuda">
        {fica ? 'O que te fica por mês a cobrar o mesmo' : 'O preço mínimo para ficares com o mesmo'}, se só passar o tempo, com as regras de hoje:
      </p>
      <ol className="anos">
        {anos.map((ano, indice) => (
          <li key={ano.ano} className="ano" aria-current={indice === 0 ? 'true' : undefined}>
            <p className="ano__topo">
              <span className="ano__nome">{indice ? ano.ano : `Este ano (${ano.ano})`}</span>
              <span className="ano__valor">
                {fica ? `${euros(valor(ano))} por mês` : euros(valor(ano))}
                {indice > 0 && Math.round(valor(ano)) !== Math.round(desteAno) && <span className="ano__diferenca">{diferenca(valor(ano) - desteAno)}</span>}
              </span>
            </p>
            {indice > 0 && <p className="ano__muda">{ano.muda.length ? `${comMaiuscula(juntar(ano.muda))}.` : 'Nada muda.'}</p>}
          </li>
        ))}
      </ol>
      {!fica && <p className="anos__nota">É mais fácil começar com o preço certo do que subir o preço a quem já é teu paciente.</p>}
    </section>
  );
}

// As contas do ano, por mês ou no ano inteiro
function ContasDoAno({ contas, situacao, fiscal, p }) {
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
  if (situacao.salarioMes > 0) notas.push(`O IRS é o que as ${p.consultas} acrescentam ao IRS do teu salário.`);
  if (situacao.irsJovemAno) {
    notas.push(
      `O IRS Jovem isenta ${percentagem(fiscal.irsJovem.percentagens[situacao.irsJovemAno - 1])} do que ganhas a trabalhar, até ${euros(fiscal.irsJovem.limiteIAS * fiscal.ias)} por ano.`,
    );
  }

  return (
    <section className="grupo" id="contas" data-seccao="As contas" aria-labelledby="t-contas">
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
                {new Intl.NumberFormat('pt-PT').format(Math.round(contas.consultas / divisor))} {p.consultas} pagas, a {euros(contas.preco)}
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
function ComoFazemos({ fiscal, p }) {
  const { irs, segurancaSocial: ss, ias } = fiscal;
  const verificado = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(fiscal.verificado));
  return (
    <details className="grupo calculadora__metodo" id="como-fazemos" data-seccao="Como fazemos as contas">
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
          {euros(irs.despesasGerais)} das despesas gerais familiares. Com salário, contamos só o IRS que as {p.consultas} acrescentam.
        </li>
        <li>
          Contamos uma pessoa sozinha e sem as outras deduções (saúde, educação, casa e filhos), que baixam o IRS. Onde a lei deixa dúvidas, seguimos a leitura que dá
          mais imposto: o preço sugerido fica do lado seguro.
        </li>
        <li>
          <strong>A comparação com um emprego:</strong> o salário bruto, 14 vezes por ano, que depois de {percentagem(ss.taxaTrabalhador)} de Segurança Social e do
          IRS deixa o mesmo dinheiro no ano. Não entram as férias pagas, as baixas e o subsídio de desemprego, que um emprego também dá.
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

// Logo a seguir ao resultado: antes de abrir, a inscrição na lista de lançamento ali mesmo (o formulário da página
// principal, que funciona sem JavaScript, com a origem e o código do colega que convidou), com o preço de lançamento de
// quem está na lista; depois, o /comecar. O resultado nunca fica atrás do email: o consentimento tem de ser livre.
function Chamada({ preLancamento, oferta, origem, colega, profissoes, profissao }) {
  return (
    <section className="grupo calculadora__chamada" id="avisa-me" data-seccao={preLancamento ? 'Avisa-me no lançamento' : 'O teu site'} aria-labelledby="t-site">
      <h2 id="t-site">Já sabes quanto cobrar. Falta o site.</h2>
      {preLancamento ? (
        <>
          <p className="campo__ajuda">
            O Consultório Aberto faz sites para psicólogos, prontos em até 3 dias úteis. Abrimos em breve: deixa o teu email e avisamos-te no dia. É só esse email, nada de newsletters.
          </p>
          {oferta && (
            <p className="calculadora__oferta">
              <strong>Preço de lançamento para quem está na lista:</strong> {oferta.precoLancamento} € em vez de {oferta.preco} €, e {oferta.anuidadeLancamento} € por
              ano em vez de {oferta.anuidade} € nas duas primeiras renovações. Basta pedires o site nos {oferta.dias} dias a seguir à abertura.
            </p>
          )}
          <form className="calculadora__lista" method="post" action="/api/lancamento">
            <input type="hidden" name="origem" value={origem} />
            {colega && <input type="hidden" name="colega" value={colega} />}
            <p className="escondido-robos" aria-hidden="true">
              <label>
                Empresa <input name="empresa" tabIndex={-1} autoComplete="off" />
              </label>
            </p>
            {/* Antes de abrir, só a psicologia (pesquisa/17): a profissão vai escondida, como na lista da página principal */}
            {Object.keys(profissoes).length === 1 ? (
              <input type="hidden" name="profissao" value={Object.keys(profissoes)[0]} />
            ) : (
              <div className="campo">
                <label htmlFor="calc-profissao">A tua profissão</label>
                {/* Começa com a profissão escolhida lá em cima, e segue-a enquanto não se mexer aqui */}
                <select key={profissao} id="calc-profissao" name="profissao" required defaultValue={Object.hasOwn(profissoes, profissao) ? profissao : 'psicologia'}>
                  {Object.entries(profissoes).map(([valor, nome]) => (
                    <option key={valor} value={valor}>
                      {nome}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="campo">
              <label htmlFor="calc-email">O teu email</label>
              <input id="calc-email" name="email" type="email" autoComplete="email" maxLength={200} required />
            </div>
            <div className="caixa-verificacao">
              <input id="calc-consentimento" name="consentimento" type="checkbox" value="sim" required />
              <label htmlFor="calc-consentimento">
                Aceito receber um email quando o Consultório Aberto abrir. Posso sair da lista quando quiser (
                <a href="/privacidade" target="_blank" rel="noopener">
                  aviso de privacidade
                </a>
                ).
              </label>
            </div>
            <div className="acoes">
              <button className="botao botao--luz" type="submit">
                Avisa-me no lançamento
              </button>
              <a className="botao botao--contorno" href="/exemplo">
                Ver um site de exemplo
              </a>
            </div>
          </form>
        </>
      ) : (
        <>
          <p className="campo__ajuda">Responde a umas perguntas e vê o teu site a ganhar forma. Vês o site pronto antes de pagar.</p>
          <div className="acoes">
            <a className="botao botao--luz" href="/comecar">
              Vê o teu site em 3 minutos
            </a>
            <a className="botao botao--contorno" href="/exemplo">
              Ver um site de exemplo
            </a>
          </div>
        </>
      )}
    </section>
  );
}

// iniciais: os valores de uma ligação partilhada (lib/publico/calculadora.js, valoresDaLigacao).
// preLancamento: antes de abrir, a calculadora inscreve na lista de lançamento, com a origem e o colega, e mostra a
// oferta ({ preco, precoLancamento, anuidade, anuidadeLancamento, dias }); depois, leva ao /comecar.
export default function CalculadoraPreco({ fiscal, iniciais = {}, preLancamento = false, oferta = null, origem = '', colega = '', profissoes = { psicologia: 'Psicologia' } }) {
  const [valores, setValores] = useState(() => ({ ...INICIAIS, ...iniciais }));
  const [mensagemPartilha, setMensagemPartilha] = useState('');
  const mudar = (nome, valor) => {
    setValores((atuais) => ({ ...atuais, [nome]: valor }));
    setMensagemPartilha('');
  };

  const p = palavrasDe(valores.profissao);
  const situacao = situacaoDe(valores, fiscal);
  const contas = calcular(valores, situacao, fiscal);
  const faltam = emFalta(valores);
  const fica = valores.modo === 'fica';
  const perde = fica && contas && contas.liquido <= 0;
  const anos = perde ? null : proximosAnos(valores, situacao, contas, fiscal);
  // A comparação com um emprego só faz sentido a quem não tem já um salário
  const equivalente = contas && !perde && !situacao.salarioMes ? salarioEquivalente(contas.liquido, situacao, fiscal) : 0;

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
        await navigator.share({ title: `Quanto cobrar por ${p.consulta}?`, text: `Fiz as contas ao preço da ${p.consulta}, com a Segurança Social e o IRS:`, url: ligacao });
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

        <form className="grupo" id="numeros" data-seccao="Os teus números" onSubmit={(evento) => evento.preventDefault()} aria-labelledby="t-numeros">
          <h2 id="t-numeros">Os teus números</h2>
          {/* A profissão muda os textos ("consulta" ou "sessão", o IVA e a quota da Ordem); as contas são as mesmas. Com uma
              só (antes de abrir, a psicologia), não há o que escolher */}
          {Object.keys(profissoes).filter((valor) => valor !== 'outra').length > 1 && (
            <div className="calculadora__profissao">
              <Escolhas
                nome="profissao"
                pergunta="A tua profissão"
                opcoes={Object.entries(profissoes)
                  .filter(([valor]) => valor !== 'outra')
                  .map(([valor, nome]) => ({ valor, nome }))}
                valor={valores.profissao}
                mudar={mudar}
              />
            </div>
          )}
          <div className="calculadora__campos">
            {[fica ? 'preco' : 'liquidoMes', 'consultasSemana', 'semanasAno', 'faltas', 'custosMes'].map((nome, indice) => (
              <CampoNumero key={nome} nome={nome} valor={valores[nome]} mudar={mudar} p={p} destaque={indice === 0} invalido={faltam.includes(nome)} />
            ))}
          </div>
        </form>

        <form className="grupo" id="situacao" data-seccao="A tua situação" onSubmit={(evento) => evento.preventDefault()} aria-labelledby="t-situacao">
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
            {valores.salario === 'sim' && <CampoNumero nome="salarioMes" valor={valores.salarioMes} mudar={mudar} p={p} invalido={faltam.includes('salarioMes')} />}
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
          <strong>{fica ? `${euros(contas.liquidoMes)} por mês` : `${euros(contas.preco)} por ${p.consulta}`}</strong>
          <span className="calculadora__resumo-ver">Ver as contas</span>
        </a>
      )}

      <section className="resultado" id="resultado" data-seccao="O resultado" ref={resultado} aria-live="polite" aria-labelledby="t-resultado">
        {!contas ? (
          <>
            <h2 id="t-resultado">Falta um número para as contas</h2>
            <p className="resultado__nota">Confirma: {juntar(faltam.map((nome) => numeros(p)[nome].rotulo.toLowerCase()))}.</p>
          </>
        ) : perde ? (
          <>
            <h2 id="t-resultado">A {euros(contas.preco)} por {p.consulta}, não sobra nada</h2>
            <p className="resultado__nota">As {p.consultas} não pagam os custos e os impostos: faltam {euros(-contas.liquidoMes)} por mês.</p>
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
            <p className="resultado__nota">Livres de impostos e de custos, a cobrar {euros(contas.preco)} por {p.consulta}.</p>
          </>
        ) : (
          <>
            <h2 id="t-resultado">Cobra pelo menos</h2>
            <p className="resultado__preco">
              {euros(contas.preco)} <span>por {p.consulta}</span>
            </p>
            <p className="resultado__nota">Para ficares com {euros(numero(valores.liquidoMes))} por mês, livres de impostos e de custos.</p>
          </>
        )}
        {equivalente > 0 && (
          <p className="resultado__equivalente">
            É como ganhar <strong>{euros(Math.round(equivalente / 10) * 10)} brutos por mês</strong> num emprego, com subsídios de férias e de Natal.
          </p>
        )}
        {/* Antes de abrir, o cartão que todos veem aponta para a inscrição (que nunca esconde o resultado) */}
        {preLancamento && contas && !perde && (
          <p className="resultado__lancamento">
            Abrimos em breve, com preço de lançamento para quem está na lista. <a href="#avisa-me">Avisa-me ↓</a>
          </p>
        )}
      </section>

      {anos && <ProximosAnos anos={anos} fica={fica} />}

      {contas && !perde && (
        <section className="grupo calculadora__reparticao" id="reparticao" data-seccao={`Para onde vai cada ${p.consulta}`} aria-labelledby="t-reparticao">
          <h2 id="t-reparticao">Para onde vai cada {p.consulta} de {euros(contas.preco)}</h2>
          <Reparticao contas={contas} />
          <div className="acoes">
            <button type="button" className="botao botao--contorno" onClick={partilhar}>
              Partilhar estas contas
            </button>
            {/* A outra ferramenta grátis, com este preço já escrito (nos honorários do consentimento) */}
            <a className="botao botao--contorno" href={`/consentimento-informado?preco=${contas.preco}`}>
              Usar este preço no consentimento
            </a>
          </div>
          <p className="calculadora__partilha" role="status">
            {mensagemPartilha}
          </p>
        </section>
      )}

      <Chamada preLancamento={preLancamento} oferta={oferta} origem={origem} colega={colega} profissoes={profissoes} profissao={valores.profissao} />

      {contas && <ContasDoAno contas={contas} situacao={situacao} fiscal={fiscal} p={p} />}

      <ComoFazemos fiscal={fiscal} p={p} />

      {/* Para quem lê até ao fim: volta à inscrição (ou ao /comecar) */}
      <p className="calculadora__fim">
        {preLancamento ? (
          <a className="botao botao--luz" href="#avisa-me">
            Avisa-me no lançamento
          </a>
        ) : (
          <a className="botao botao--luz" href="/comecar">
            Vê o teu site em 3 minutos
          </a>
        )}
      </p>
    </>
  );
}
