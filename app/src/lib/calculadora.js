// Contas da calculadora "Quanto cobrar por consulta?" (/quanto-cobrar). Os valores fiscais vêm de modelos/fiscal.json.
// Corre no browser: não pode importar módulos do Node.
//
// Simplificações, todas a favor de um preço mais alto (mais seguro):
// - Regime simplificado, com este rendimento como o único do agregado.
// - Não conta o mínimo de existência nem as deduções à coleta (despesas gerais, saúde, educação).
// - A Segurança Social ignora o teto de 12 vezes o IAS, que só pesa em faturações muito altas.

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

// IRS e Segurança Social de um ano, para uma faturação anual
export function impostosDoAno(faturacao, { primeiroAno, irsJovem }, fiscal) {
  const coletavel = faturacao * fiscal.irs.coeficiente;
  const isencao = fiscal.irsJovem.isencao.find((opcao) => opcao.valor === irsJovem)?.percentagem ?? 0;
  const isento = Math.min(coletavel * isencao, fiscal.irsJovem.limite);
  // No IRS Jovem, o rendimento isento conta para a taxa: a taxa média de todo o rendimento aplica-se só à parte que não está isenta
  const taxaMedia = coletavel > 0 ? irsPorEscaloes(coletavel, fiscal.irs.escaloes) / coletavel : 0;
  const irs = (coletavel - isento) * taxaMedia;

  // Nos primeiros 12 meses de atividade não se paga Segurança Social
  const { taxa, base, minimoMensal } = fiscal.segurancaSocial;
  const segurancaSocial = primeiroAno || faturacao <= 0 ? 0 : Math.max(faturacao * base * taxa, minimoMensal * 12);

  return { irs, segurancaSocial };
}

/**
 * Preço mínimo por consulta para ficar com o líquido pedido, depois de impostos e custos.
 * Recebe valores mensais e semanais; devolve as contas do ano. Devolve null se faltar algum número.
 */
export function precoPorConsulta({ liquidoMes, consultasSemana, semanasAno, custosMes, primeiroAno, irsJovem }, fiscal) {
  const numeros = [liquidoMes, consultasSemana, semanasAno, custosMes];
  if (numeros.some((numero) => !Number.isFinite(numero) || numero < 0) || !consultasSemana || !semanasAno) return null;

  const objetivo = (liquidoMes + custosMes) * 12;
  const sobra = (faturacao) => {
    const { irs, segurancaSocial } = impostosDoAno(faturacao, { primeiroAno, irsJovem }, fiscal);
    return faturacao - irs - segurancaSocial;
  };

  // O que sobra cresce sempre com a faturação: procura-se a faturação certa por divisões sucessivas
  let baixo = 0;
  let alto = objetivo / 0.3 + 1000;
  for (let i = 0; i < 60; i++) {
    const meio = (baixo + alto) / 2;
    if (sobra(meio) < objetivo) baixo = meio;
    else alto = meio;
  }

  const faturacao = alto;
  const consultas = consultasSemana * semanasAno;
  return {
    faturacao,
    consultas,
    preco: faturacao / consultas,
    custos: custosMes * 12,
    liquido: liquidoMes * 12,
    ...impostosDoAno(faturacao, { primeiroAno, irsJovem }, fiscal),
  };
}
