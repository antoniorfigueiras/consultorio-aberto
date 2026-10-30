// Em euros, sem cêntimos e sempre com o separador dos milhares: "12 000 €" e "3 804 €" (sem o useGrouping, o português
// só separa a partir de 10 000, e o painel misturava os dois)
export const euros = (valor) =>
  new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(valor);

// A meta do 1.º ano (pesquisa/07-crescimento-e-numeros.md, decidida a 30/10/2026): faturar 12.000 € no ano a seguir
// à abertura, com uns 63 clientes, a partir de 180 confirmados na lista. O Início do painel compara o que já há com o
// que devia haver a esta altura, se o ano corresse como o plano.
export const META = { faturacao: 12000, clientes: 63, lista: 180 };

// O dia do lançamento que o plano prevê (1 a 7 de fevereiro de 2027): conta para as metas sugeridas enquanto
// "dataDoLancamento" (modelos/principal/config.json) está em branco
export const LANCAMENTO_PREVISTO = '2027-02-01';

// Antes de abrir: as metas da lista em cada etapa do calendário do Instagram (marketing/plano.md)
export const ETAPAS_DA_LISTA = [
  { ate: '2027-01-10', confirmados: 90, nome: 'da semana 4 (até 10 de janeiro)' },
  { ate: '2027-01-24', confirmados: 135, nome: 'da semana 6 (até 24 de janeiro)' },
  { ate: '2027-01-31', confirmados: 180, nome: 'de antes de abrir (até 31 de janeiro)' },
];

// O caminho da lista até aos 180, para o gráfico do Início e as metas de cada mês: o Instagram começa a 28 de
// novembro, as três primeiras semanas levam-na a ~68 (três quartos das 90 da semana 4), a pausa do Natal (21 de
// dezembro a 3 de janeiro) quase não traz inscrições, e depois vêm as etapas.
export const CAMINHO_DA_LISTA = [['2026-11-28', 0], ['2026-12-20', 68], ['2027-01-03', 68], ...ETAPAS_DA_LISTA.map((etapa) => [etapa.ate, etapa.confirmados])];

const dias = (de, ate) => (Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 86_400_000;

// Quantos confirmados o plano contava ter neste dia (em linha reta entre os pontos do caminho)
export function listaEsperada(dia) {
  if (dia <= CAMINHO_DA_LISTA[0][0]) return 0;
  for (let i = 1; i < CAMINHO_DA_LISTA.length; i++) {
    const [ate, total] = CAMINHO_DA_LISTA[i];
    if (dia > ate) continue;
    const [de, antes] = CAMINHO_DA_LISTA[i - 1];
    return antes + ((total - antes) * dias(de, dia)) / dias(de, ate);
  }
  return META.lista;
}

// Depois de abrir: ~2.978 € e 22 clientes do lançamento, que entram nas duas primeiras semanas (cada site paga-se
// depois de aprovado), e depois ~833 € e 3,5 clientes por mês (sites e clínicas), até aos 12.000 € e aos 63 clientes.
const DO_LANCAMENTO = { euros: 2978, clientes: 22 };
const POR_MES = { euros: 833, clientes: 3.5 };

function esperado(chave, maximo, dataDoLancamento, hoje) {
  const passados = Math.max(0, dias(dataDoLancamento, hoje));
  if (passados < 14) return (DO_LANCAMENTO[chave] * passados) / 14;
  return Math.min(maximo, DO_LANCAMENTO[chave] + (POR_MES[chave] * (passados - 14)) / 30.44);
}

// O que o plano contava ter faturado (em euros) e quantos clientes, neste dia
export const faturacaoEsperada = (dataDoLancamento, hoje) => Math.round(esperado('euros', META.faturacao, dataDoLancamento, hoje));
export const clientesEsperados = (dataDoLancamento, hoje) => esperado('clientes', META.clientes, dataDoLancamento, hoje);
