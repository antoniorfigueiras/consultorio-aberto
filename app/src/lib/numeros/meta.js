// Em euros, sem cêntimos e sempre com o separador dos milhares: "12 000 €" e "3 804 €" (sem o useGrouping, o português
// só separa a partir de 10 000, e o painel misturava os dois)
export const euros = (valor) =>
  new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, useGrouping: 'always' }).format(valor);

// A meta (pesquisa/07-crescimento-e-numeros.md): decidida a 30/10/2026 como 12.000 € no 1.º ano; a 6/11/2026 passou a
// 15.000 € faturados em 2027, do lançamento a 31 de dezembro, que é também o limite da isenção de IVA (artigo 53.º do
// Código do IVA, contado por ano civil). Uns 73 clientes, a partir de 180 confirmados na lista. O Início do painel
// compara o que já há com o que devia haver a esta altura, se o ano corresse como o plano.
export const META = { faturacao: 15000, clientes: 73, lista: 180 };
export const FIM_DA_META = '2027-12-31';
export const ANO_DA_META = FIM_DA_META.slice(0, 4);

// A isenção de IVA: até 15.000 € faturados no ano; acima disso, o IVA começa a 1 de janeiro, e acima de 18.750 €,
// logo (pesquisa/13-atividade-conta-e-pagamentos.md). O Início avisa quando o ano se aproxima.
export const LIMITE_DO_IVA = 15000;
export const LIMITE_DO_IVA_IMEDIATO = 18750;

// O dia do lançamento que o plano prevê (a semana de 19 a 25 de abril de 2027; o calendário passou para a frente a
// 3/11/2026): conta para as metas sugeridas enquanto "dataDoLancamento" (modelos/principal/config.json) está em branco
export const LANCAMENTO_PREVISTO = '2027-04-20';

// Antes de abrir: as metas da lista em cada etapa do calendário do Instagram (marketing/plano.md)
export const ETAPAS_DA_LISTA = [
  { ate: '2027-03-28', confirmados: 90, nome: 'da semana 4 (até 28 de março)' },
  { ate: '2027-04-11', confirmados: 135, nome: 'da semana 6 (até 11 de abril)' },
  { ate: '2027-04-18', confirmados: 180, nome: 'de antes de abrir (até 18 de abril)' },
];

// O caminho da lista até aos 180, para o gráfico do Início e as metas de cada mês: o Instagram começa a 27 de
// fevereiro, as três primeiras semanas levam-na a ~68 (três quartos das 90 da semana 4), e depois vêm as etapas, sem
// pausa: na Páscoa, os psicólogos não param como no Natal.
export const CAMINHO_DA_LISTA = [['2027-02-27', 0], ['2027-03-21', 68], ...ETAPAS_DA_LISTA.map((etapa) => [etapa.ate, etapa.confirmados])];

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
// depois de aprovado), e depois em linha reta até aos 15.000 € e aos 73 clientes a 31 de dezembro: com o lançamento a
// 20 de abril, ~1.500 € e ~6,4 clientes por mês (5 a 6 sites e uma clínica a cada mês e meio).
const DO_LANCAMENTO = { euros: 2978, clientes: 22 };
const ALVO = { euros: META.faturacao, clientes: META.clientes };

function esperado(chave, dataDoLancamento, hoje) {
  const passados = Math.max(0, dias(dataDoLancamento, hoje));
  if (passados < 14) return (DO_LANCAMENTO[chave] * passados) / 14;
  const restantes = Math.max(1, dias(dataDoLancamento, FIM_DA_META) - 14);
  return Math.min(ALVO[chave], DO_LANCAMENTO[chave] + ((ALVO[chave] - DO_LANCAMENTO[chave]) * (passados - 14)) / restantes);
}

// O que o plano contava ter faturado (em euros) e quantos clientes, neste dia
export const faturacaoEsperada = (dataDoLancamento, hoje) => Math.round(esperado('euros', dataDoLancamento, hoje));
export const clientesEsperados = (dataDoLancamento, hoje) => esperado('clientes', dataDoLancamento, hoje);
