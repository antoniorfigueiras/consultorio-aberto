import { listaDeLancamento, listarClientes, metasGuardadas, pagamentosPorCliente, visitasPrincipalPorDia } from '../base/bd';
import { agoraEmLisboa, somarDias } from '../agenda/disponibilidade';
import { dataDoLancamento } from '../publico/lancamento';
import { FIM_DA_META, LANCAMENTO_PREVISTO, clientesEsperados, contaParaALista, faturacaoEsperada, listaEsperada } from './meta';

// As metas de cada mês, que se marcam no painel (/painel/metas) e aparecem no Início. Cada indicador conta-se a partir
// da base de dados; sem meta marcada, vale a sugerida pelo plano (lib/numeros/meta.js), quando o plano diz alguma coisa
// sobre esse mês. Uma meta 0 quer dizer "sem meta" nesse mês.
export const INDICADORES = {
  inscritos: {
    nome: 'Psicólogos confirmados na lista',
    unidade: 'confirmados',
    ajuda: 'Inscrições de psicólogos na lista de lançamento confirmadas no mês. As outras profissões não contam, como na meta da lista.',
  },
  visitas: { nome: 'Visitas às páginas para psicólogos', unidade: 'visitas', ajuda: 'A página principal, a calculadora, o /comecar e os guias.' },
  pedidos: { nome: 'Pedidos de site', unidade: 'pedidos', ajuda: 'Pedidos feitos no /comecar.' },
  clientes: { nome: 'Clientes novos', unidade: 'clientes', ajuda: 'Pagaram a entrada no mês.' },
  faturacao: { nome: 'Faturação', unidade: 'euros', ajuda: 'Entradas e anuidades recebidas no mês, em euros.' },
};

const MAXIMO = 10_000_000;
const ZERO = () => Object.fromEntries(Object.keys(INDICADORES).map((indicador) => [indicador, 0]));

export const mesDe = (dia) => dia.slice(0, 7);
export const diaEmLisboa = (momento) => agoraEmLisboa(new Date(momento)).dia;

export function somarMeses(mes, n) {
  const [ano, numero] = mes.split('-').map(Number);
  const total = ano * 12 + numero - 1 + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

export const ultimoDia = (mes) => somarDias(`${somarMeses(mes, 1)}-01`, -1);

// "novembro de 2026"
export const nomeDoMes = (mes) => new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${mes}-15T12:00:00Z`));

// O que aconteceu em cada mês: { 'AAAA-MM': { inscritos, visitas, pedidos, clientes, faturacao } } (faturação em euros)
export function realPorMes() {
  const porMes = {};
  const mes = (chave) => (porMes[chave] ??= ZERO());
  for (const inscrito of listaDeLancamento()) if (inscrito.confirmadoEm && contaParaALista(inscrito)) mes(mesDe(diaEmLisboa(inscrito.confirmadoEm))).inscritos++;
  for (const visita of visitasPrincipalPorDia('0000-00-00')) mes(mesDe(visita.dia)).visitas += visita.total;
  for (const cliente of listarClientes()) if (cliente.estado !== 'exemplo') mes(mesDe(diaEmLisboa(cliente.criadoEm))).pedidos++;
  const pagantes = {};
  for (const pagamentos of pagamentosPorCliente().values()) {
    for (const pagamento of pagamentos) {
      mes(mesDe(pagamento.dia)).faturacao += pagamento.valorCentimos / 100;
      if (pagamento.tipo === 'entrada') (pagantes[mesDe(pagamento.dia)] ??= new Set()).add(pagamento.clienteId);
    }
  }
  for (const [chave, clientes] of Object.entries(pagantes)) mes(chave).clientes = clientes.size;
  return porMes;
}

// As metas que o plano sugere para um mês: a parte do caminho da lista que cai nesse mês e, depois de abrir e até ao
// fim da meta (31 de dezembro de 2027), a dos clientes e da faturação
export function sugeridas(mes, lancamento = dataDoLancamento() || LANCAMENTO_PREVISTO) {
  const fim = ultimoDia(mes);
  const antes = ultimoDia(somarMeses(mes, -1));
  const noMes = (caminho) => Math.round(caminho(fim)) - Math.round(caminho(antes));
  const sugestoes = {};
  const inscritos = noMes(listaEsperada);
  if (inscritos > 0) sugestoes.inscritos = inscritos;
  if (fim >= lancamento && antes < FIM_DA_META) {
    sugestoes.clientes = noMes((dia) => clientesEsperados(lancamento, dia));
    sugestoes.faturacao = noMes((dia) => faturacaoEsperada(lancamento, dia));
  }
  return sugestoes;
}

/**
 * Como vai uma meta: { estado, projecao, porDia }.
 * estado: 'cumprida', 'falhada' (mês que já passou), 'futura', 'cedo' (os 3 primeiros dias do mês: ainda não há ritmo),
 * 'no-ritmo' ou 'atras'. A projeção é o ritmo de agora levado ao fim do mês; porDia, quanto falta por dia até lá.
 */
export function avaliar({ alvo, real, mes, hoje }) {
  const atual = mesDe(hoje);
  if (real >= alvo) return { estado: 'cumprida' };
  if (mes < atual) return { estado: 'falhada' };
  if (mes > atual) return { estado: 'futura' };
  const total = Number(ultimoDia(mes).slice(8));
  const passados = Number(hoje.slice(8));
  const porDia = (alvo - real) / (total - passados + 1);
  if (passados < 4) return { estado: 'cedo', porDia };
  const projecao = Math.round((real / passados) * total);
  return { estado: projecao >= alvo ? 'no-ritmo' : 'atras', projecao, porDia };
}

// As metas de um mês, prontas a mostrar: [{ indicador, nome, unidade, ajuda, alvo, sugerida, real, estado, projecao, porDia }]
export function metasDoMes(mes, { hoje = agoraEmLisboa().dia, guardadas = metasGuardadas(), real = realPorMes() } = {}) {
  const marcadas = guardadas[mes] ?? {};
  const doPlano = sugeridas(mes);
  const feito = real[mes] ?? ZERO();
  return Object.entries(INDICADORES).flatMap(([indicador, info]) => {
    const alvo = marcadas[indicador] ?? doPlano[indicador];
    if (!alvo) return [];
    const valor = Math.round(feito[indicador]);
    return [{ indicador, ...info, alvo, sugerida: marcadas[indicador] === undefined, real: valor, ...avaliar({ alvo, real: valor, mes, hoje }) }];
  });
}

// O que o painel envia: { mes: 'AAAA-MM', alvos: { indicador: '12' } }. Em branco, vale a sugerida pelo plano; 0, sem meta.
// Devolve { mes, alvos } (null apaga a meta marcada) ou { erros }.
export function normalizarMetas(corpo) {
  const mes = String(corpo?.mes ?? '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return { erros: { mes: 'Escolhe o mês.' } };
  const alvos = {};
  const erros = {};
  for (const indicador of Object.keys(INDICADORES)) {
    // "3.000 €" e "3 000" também servem
    const texto = String(corpo?.alvos?.[indicador] ?? '').replace(/[\s.€]/g, '');
    if (!texto) alvos[indicador] = null;
    else if (!/^\d+$/.test(texto) || Number(texto) > MAXIMO) erros[indicador] = 'Escreve um número inteiro (0 para não ter meta).';
    else alvos[indicador] = Number(texto);
  }
  return Object.keys(erros).length ? { erros } : { mes, alvos };
}
