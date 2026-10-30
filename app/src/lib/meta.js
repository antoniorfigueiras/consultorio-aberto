// Em euros, sem cêntimos: "12 000 €"
const euros = (valor) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(valor);

// A meta do 1.º ano (pesquisa/07-crescimento-e-numeros.md, decidida a 30/10/2026): faturar 12.000 € no ano a seguir
// à abertura, com uns 63 clientes, a partir de 180 confirmados na lista. O placar do painel compara o que já há com o
// que devia haver a esta altura, se o ano corresse como o plano.
export const META = { faturacao: 12000, clientes: 63, lista: 180 };

// Antes de abrir: as metas da lista em cada etapa do calendário do Instagram (marketing/plano.md)
const ETAPAS_DA_LISTA = [
  { ate: '2027-01-10', confirmados: 90, nome: 'da semana 4 (até 10 de janeiro)' },
  { ate: '2027-01-24', confirmados: 135, nome: 'da semana 6 (até 24 de janeiro)' },
  { ate: '2027-01-31', confirmados: 180, nome: 'de antes de abrir (até 31 de janeiro)' },
];

// Depois de abrir: ~2.978 € do lançamento, que entram nas duas primeiras semanas (cada site paga-se depois de
// aprovado), e ~833 € por mês depois (3,5 sites e as clínicas), até aos 12.000 €. Em euros.
const DO_LANCAMENTO = 2978;
const POR_MES = 833;

export function faturacaoEsperada(dataDoLancamento, hoje) {
  const dias = Math.max(0, (Date.parse(`${hoje}T12:00:00Z`) - Date.parse(`${dataDoLancamento}T12:00:00Z`)) / 86_400_000);
  if (dias < 14) return Math.round((DO_LANCAMENTO * dias) / 14);
  return Math.min(META.faturacao, Math.round(DO_LANCAMENTO + (POR_MES * (dias - 14)) / 30.44));
}

/**
 * As linhas do placar, para a página inicial do painel.
 * { aberto, dataDoLancamento (AAAA-MM-DD ou ''), confirmados, centimos e clientes (desde a abertura), hoje }.
 * Devolve { linhas, atras }: atras diz se vamos atrás do plano.
 */
export function placarDaMeta({ aberto, dataDoLancamento, confirmados, centimos, clientes, hoje }) {
  if (!aberto) {
    const etapa = ETAPAS_DA_LISTA.find((uma) => hoje <= uma.ate) ?? ETAPAS_DA_LISTA.at(-1);
    const falta = Math.max(0, etapa.confirmados - confirmados);
    return {
      linhas: [
        `Lista de lançamento: ${confirmados === 1 ? '1 confirmado' : `${confirmados} confirmados`}, de ${META.lista} antes de abrir.`,
        falta ? `Meta ${etapa.nome}: ${etapa.confirmados}. Faltam ${falta}.` : `Meta ${etapa.nome}: ${etapa.confirmados}. Já lá chegaste.`,
      ],
      atras: falta > 0,
    };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataDoLancamento ?? '')) {
    return {
      linhas: ['Põe a data do lançamento em "dataDoLancamento" (modelos/principal/config.json), para o placar contar desde a abertura.'],
      atras: false,
    };
  }
  const esperado = faturacaoEsperada(dataDoLancamento, hoje);
  const diferenca = Math.round(centimos / 100 - esperado);
  return {
    linhas: [
      `Faturado desde a abertura: ${euros(centimos / 100)} de ${euros(META.faturacao)}, com ${clientes} de ${META.clientes} clientes.`,
      diferenca >= 0
        ? `Vais à frente do plano: a esta altura, o plano contava com ~${euros(esperado)}.`
        : `Vais atrás do plano ~${euros(-diferenca)}: a esta altura, o plano contava com ~${euros(esperado)}.`,
    ],
    atras: diferenca < 0,
  };
}
