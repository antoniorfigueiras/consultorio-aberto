// Contas da calculadora "Quanto cobrar por consulta?" (/quanto-cobrar), com os valores de modelos/fiscal.json.
// Corre no browser e nos testes (testes/calculadora.cjs): só importa lib/pedido/profissao.js, que não importa nada.
//
// Para um psicólogo a recibos verdes, no regime simplificado (a psicologia está na tabela do artigo 151.º do Código do IRS;
// a nutrição, a fisioterapia e a terapia da fala também, com o mesmo coeficiente, e as quatro estão isentas de IVA):
// - IRS: conta 75 % do que se fatura (menos no 1.º e no 2.º ano, a quem não tem salário: art. 31.º, n.º 10); a Segurança
//   Social acima de 10 % da faturação abate (n.º 2); se as despesas não chegarem a 15 % da faturação, a diferença soma
//   (n.º 13, com a dedução específica e os custos do consultório); o IRS Jovem (art. 12.º-B); o mínimo de existência
//   (art. 70.º); a dedução das despesas gerais familiares (art. 78.º-B). Com salário, conta só o IRS a mais por causa
//   das consultas.
// - Segurança Social: 21,4 % sobre 70 % da faturação, com o mínimo de 20 € por mês e o teto de 12 IAS; nada nos
//   primeiros 12 meses; com um salário de pelo menos 1 IAS, só sobre o que passar de 4 IAS por mês.
// Onde a lei deixa dúvidas, as contas seguem a leitura que dá mais imposto: o preço sugerido nunca fica curto.
//
// situacao: { salarioMes (bruto, 14 meses; 0 sem salário), anoAtividade (1, 2 ou 3, que quer dizer "há mais tempo"),
//             irsJovemAno (1 a 10, o ano de obtenção de rendimentos do trabalho; 0 sem IRS Jovem) }
import { profissaoValida } from '../pedido/profissao.js';

// IRS de um rendimento coletável, escalão a escalão
function irsPorEscaloes(coletavel, escaloes) {
  let imposto = 0;
  let anterior = 0;
  for (const { ate, taxa } of escaloes) {
    if (coletavel <= anterior) break;
    const topo = ate ?? Infinity;
    imposto += (Math.min(coletavel, topo) - anterior) * taxa;
    anterior = topo;
  }
  return imposto;
}

/**
 * Segurança Social de um ano de consultas (euros).
 * Nada nos primeiros 12 meses (o 1.º ano). Com um salário de pelo menos 1 IAS, isenta até 4 IAS de rendimento relevante
 * por mês, e paga só sobre o que passar. Sem salário, nunca menos de 20 € por mês.
 */
export function segurancaSocialDoAno(faturacao, { salarioMes = 0, anoAtividade = 3 }, fiscal) {
  const regras = fiscal.segurancaSocial;
  if (faturacao <= 0 || anoAtividade === 1) return 0;
  const relevanteMes = (faturacao * regras.base) / 12;
  const teto = regras.tetoIAS * fiscal.ias;
  if (salarioMes >= regras.salarioMinimoIAS * fiscal.ias) {
    return Math.min(Math.max(0, relevanteMes - regras.acumulacaoIAS * fiscal.ias), teto) * regras.taxa * 12;
  }
  return Math.max(Math.min(relevanteMes, teto) * regras.taxa, regras.minimoMensal) * 12;
}

// O abatimento do mínimo de existência (art. 70.º), sobre o rendimento coletável. brutos: todos os rendimentos do ano,
// também os isentos; deducoes: as específicas (a do salário, e a parte da faturação que o coeficiente deixa de fora).
export function abatimentoMinimoDeExistencia(brutos, deducoes, fiscal) {
  const { ias, irs } = fiscal;
  const regras = fiscal.minimoExistencia;
  if (brutos <= 0 || brutos > regras.excluiAcimaIAS * ias) return 0;
  const referencia = Math.max(regras.referencia, regras.referenciaIAS * ias);
  const taxa1 = irs.escaloes[0].taxa;
  const limite1 = irs.escaloes[0].ate;
  const despesasGerais = irs.despesasGerais / taxa1;
  const L = referencia - irs.despesasGerais / (taxa1 * 3.6) + limite1 / 3.6;
  let abatimento;
  if (brutos <= referencia) abatimento = referencia - (deducoes + despesasGerais);
  else if (brutos <= L) abatimento = referencia - 2.6 * (brutos - referencia) - (deducoes + despesasGerais);
  else abatimento = L - limite1 - 1.35 * (brutos - L) - deducoes;
  return Math.min(Math.max(0, abatimento), Math.max(0, brutos - deducoes));
}

/**
 * O IRS do ano (euros) de quem tem este salário e esta faturação de consultas.
 * custos: as despesas do consultório com fatura (contam para os 15 %); segurancaSocial: a das consultas.
 */
export function irsDoAno({ salarioAno = 0, faturacao = 0, custos = 0, segurancaSocial = 0, anoAtividade = 3, irsJovemAno = 0 }, fiscal) {
  const { irs: regras, ias } = fiscal;
  const deducaoEspecifica = regras.deducaoEspecificaIAS * ias;

  // O salário (categoria A): a dedução específica, ou as contribuições de 11 % se forem mais (art. 25.º)
  const deducaoSalario = salarioAno > 0 ? Math.min(salarioAno, Math.max(deducaoEspecifica, salarioAno * fiscal.segurancaSocial.taxaTrabalhador)) : 0;

  // O coeficiente: 0,75, reduzido em 50 % e 25 % no 1.º e no 2.º ano a quem não tem salário (art. 31.º, n.º 10)
  const reducao = salarioAno > 0 ? 0 : (regras.reducaoInicio[anoAtividade - 1] ?? 0);
  const coeficiente = regras.coeficiente * (1 - reducao);

  // O IRS Jovem: uma parte dos rendimentos fica isenta, com o limite de 55 IAS para o salário e as consultas juntos.
  // Tira-se do rendimento bruto e o limite gasta-se primeiro no salário: as leituras que dão mais imposto às consultas.
  const percentagem = irsJovemAno ? (fiscal.irsJovem.percentagens[irsJovemAno - 1] ?? 0) : 0;
  const limiteJovem = fiscal.irsJovem.limiteIAS * ias;
  const isentoSalario = Math.min(salarioAno * percentagem, limiteJovem);
  const isentoConsultas = Math.min(faturacao * percentagem, limiteJovem - isentoSalario);

  const tributavelSalario = Math.max(0, salarioAno - isentoSalario - deducaoSalario);

  // As consultas: o coeficiente sobre o que não está isento, menos a Segurança Social acima de 10 % da faturação (n.º 2),
  // mais o que faltar para 15 % de despesas (n.º 13)
  const segurancaSocialDedutivel = Math.max(0, segurancaSocial - regras.segurancaSocialDedutivelAcima * faturacao);
  const presumido = coeficiente * (faturacao - isentoConsultas);
  const despesas = Math.max(deducaoEspecifica, Math.min(segurancaSocial, regras.segurancaSocialDedutivelAcima * faturacao)) + custos;
  const acrescimo = Math.max(0, regras.despesasJustificadas * faturacao - despesas);
  const tributavelConsultas = Math.max(0, presumido - segurancaSocialDedutivel) + acrescimo;

  // O mínimo de existência
  const deducoes = deducaoSalario + faturacao * (1 - coeficiente) + segurancaSocialDedutivel;
  const abatimento = abatimentoMinimoDeExistencia(salarioAno + faturacao, deducoes, fiscal);
  const coletavel = Math.max(0, tributavelSalario + tributavelConsultas - abatimento);

  // O rendimento isento conta para a taxa (art. 12.º-B, n.º 4): a taxa média de tudo aplica-se só à parte não isenta
  const paraTaxa = coletavel + isentoSalario + coeficiente * isentoConsultas;
  const coleta = paraTaxa > 0 ? (irsPorEscaloes(paraTaxa, regras.escaloes) / paraTaxa) * coletavel : 0;
  return Math.max(0, coleta - regras.despesasGerais);
}

/**
 * As contas de um ano de consultas: { faturacao, segurancaSocial, irs (o que as consultas acrescentam), custos, liquido }.
 * custosAno: os custos do consultório no ano.
 */
export function contasDoAno(faturacao, custosAno, situacao, fiscal) {
  const salarioAno = (situacao.salarioMes ?? 0) * 14;
  const segurancaSocial = segurancaSocialDoAno(faturacao, situacao, fiscal);
  const comum = { salarioAno, anoAtividade: situacao.anoAtividade, irsJovemAno: situacao.irsJovemAno };
  const irs = irsDoAno({ ...comum, faturacao, custos: custosAno, segurancaSocial }, fiscal) - irsDoAno(comum, fiscal);
  return { faturacao, segurancaSocial, irs, custos: custosAno, liquido: faturacao - segurancaSocial - irs - custosAno };
}

const numerosValidos = (numeros) => numeros.every((numero) => Number.isFinite(numero) && numero >= 0);

// As consultas pagas num ano: as marcadas, menos as que não se pagam (faltas e desmarcações em cima da hora)
const consultasPagas = ({ consultasSemana, semanasAno, faltas = 0 }) => consultasSemana * semanasAno * (1 - Math.min(faltas, 0.9));

/**
 * "Quanto cobrar?": o preço mínimo por consulta para ficar com liquidoMes por mês, depois dos impostos e dos custos.
 * Devolve { preco, consultas, ...contasDoAno } ou null se faltar algum número.
 */
export function precoPorConsulta({ liquidoMes, consultasSemana, semanasAno, faltas = 0, custosMes, ...situacao }, fiscal) {
  if (!numerosValidos([liquidoMes, consultasSemana, semanasAno, faltas, custosMes]) || !consultasSemana || !semanasAno) return null;
  const objetivo = liquidoMes * 12;
  const custosAno = custosMes * 12;
  // O que fica cresce sempre com a faturação: procura-se a faturação certa por divisões sucessivas
  let baixo = 0;
  let alto = (objetivo + custosAno) * 3 + 1000;
  for (let i = 0; i < 70; i++) {
    const meio = (baixo + alto) / 2;
    if (contasDoAno(meio, custosAno, situacao, fiscal).liquido < objetivo) baixo = meio;
    else alto = meio;
  }
  const consultas = consultasPagas({ consultasSemana, semanasAno, faltas });
  return { ...contasDoAno(alto, custosAno, situacao, fiscal), consultas, preco: alto / consultas };
}

/**
 * "Quanto me fica?": o que fica por mês a quem cobra este preço. Devolve { liquidoMes, consultas, ...contasDoAno } ou null.
 */
export function liquidoPorPreco({ preco, consultasSemana, semanasAno, faltas = 0, custosMes, ...situacao }, fiscal) {
  if (!numerosValidos([preco, consultasSemana, semanasAno, faltas, custosMes]) || !consultasSemana || !semanasAno) return null;
  const consultas = consultasPagas({ consultasSemana, semanasAno, faltas });
  const contas = contasDoAno(preco * consultas, custosMes * 12, situacao, fiscal);
  return { ...contas, consultas, preco, liquidoMes: contas.liquido / 12 };
}

/**
 * O salário bruto por mês (14 salários) que, num emprego, deixa o mesmo dinheiro no ano: depois dos 11 % de Segurança
 * Social e do IRS, com o IRS Jovem da mesma pessoa. Para comparar as consultas com uma proposta de emprego.
 */
export function salarioEquivalente(liquidoAno, { irsJovemAno = 0 }, fiscal) {
  if (!(liquidoAno > 0)) return 0;
  const liquidoDoSalario = (mes) => mes * 14 * (1 - fiscal.segurancaSocial.taxaTrabalhador) - irsDoAno({ salarioAno: mes * 14, irsJovemAno }, fiscal);
  // O que fica cresce sempre com o salário: procura-se por divisões sucessivas, como o preço
  let baixo = 0;
  let alto = (liquidoAno / 14) * 3 + 1000;
  for (let i = 0; i < 60; i++) {
    const meio = (baixo + alto) / 2;
    if (liquidoDoSalario(meio) < liquidoAno) baixo = meio;
    else alto = meio;
  }
  return alto;
}

// A ligação para partilhar as contas, por exemplo /quanto-cobrar?modo=fica&preco=50&consultas=15. Os nomes dos
// parâmetros e os campos da calculadora (componentes/publico/CalculadoraPreco.js) que preenchem.
const NA_LIGACAO = { liquido: 'liquidoMes', preco: 'preco', consultas: 'consultasSemana', semanas: 'semanasAno', faltas: 'faltas', custos: 'custosMes', salario: 'salarioMes' };

// Os valores que vêm na ligação, só os que fazem sentido (o resto fica como está na calculadora)
export function valoresDaLigacao(parametros) {
  const valores = {};
  for (const [nome, campo] of Object.entries(NA_LIGACAO)) {
    const valor = String(parametros[nome] ?? '');
    if (/^\d{1,6}([.,]\d{1,2})?$/.test(valor)) valores[campo] = valor.replace('.', ',');
  }
  if (profissaoValida(parametros.profissao)) valores.profissao = parametros.profissao;
  if (parametros.modo === 'cobrar' || parametros.modo === 'fica') valores.modo = parametros.modo;
  if (['1', '2', '3'].includes(parametros.inicio)) valores.inicio = parametros.inicio;
  if (Number(valores.salarioMes?.replace(',', '.')) > 0) valores.salario = 'sim';
  if (/^([1-9]|1[01])$/.test(String(parametros.jovem ?? ''))) Object.assign(valores, { jovem: 'sim', anoJovem: parametros.jovem });
  return valores;
}

// O contrário: os parâmetros da ligação com os valores da calculadora
export function parametrosDaLigacao(valores) {
  const parametros = new URLSearchParams({ modo: valores.modo });
  // A psicologia é a predefinida: só as outras vão na ligação
  if (valores.profissao && valores.profissao !== 'psicologia') parametros.set('profissao', valores.profissao);
  for (const [nome, campo] of Object.entries(NA_LIGACAO)) {
    if (campo === (valores.modo === 'fica' ? 'liquidoMes' : 'preco') || (campo === 'salarioMes' && valores.salario !== 'sim')) continue;
    parametros.set(nome, String(valores[campo]).replace(/\s/g, '').replace(',', '.'));
  }
  parametros.set('inicio', valores.inicio);
  if (valores.jovem === 'sim') parametros.set('jovem', valores.anoJovem);
  return parametros.toString();
}
