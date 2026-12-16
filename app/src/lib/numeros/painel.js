import { lerDeTodos, listaDeLancamento, listarClientes, pagamentosPorCliente, visitasPrincipalPorDia } from '../base/bd';
import { PAGINAS_PRINCIPAIS, nomeDaOrigem } from './campanhas';
import { agoraEmLisboa, somarDias } from '../agenda/disponibilidade';
import { precosDoCliente } from '../pagamentos/fundadores';
import { estadoGoogle, temConsultorio } from '../presenca/google';
import { DIAS_SEM_CONTACTOS, semContactos } from './estatisticas';
import { CAMINHO_DA_LISTA, ETAPAS_DA_LISTA, FIM_DA_META, clientesEsperados, contaParaALista, faturacaoEsperada, listaEsperada } from './meta';
import { diaEmLisboa, mesDe, somarMeses } from './metas';
import { resumoDasOrigens } from './origens';
import { esperaPorTi, etapaDoPedido } from '../pagamentos/etapas.js';
import { estadoDoPagamento, paraCentimos } from '../pagamentos/pagamentos';

// Os números do painel: o Início (app/painel/page.js) e os filtros da lista de clientes. Calculados a cada visita, a
// partir da base de dados. Antes de abrir, o Início segue a lista de lançamento; depois, a faturação face ao plano.

// Os filtros da lista de clientes, que o Início também conta. "A cobrar": publicados sem pagamentos, a renovar nos
// próximos 30 dias ou em atraso. "Sem Google Maps": publicados com consultório cujo perfil ainda não está pronto.
// "Sem contactos há 60 dias": para falares com a pessoa e melhorares o site antes da renovação.
// contexto: { pagamento (estadoDoPagamento), google (o passo do Google Maps), contactos (ultimosContactos) }
export const FILTROS_DE_CLIENTES = [
  { valor: '', nome: 'Todos', passa: () => true },
  // Os pedidos novos e os que voltaram com alterações; os que estão com o cliente e os aprovados têm o seu filtro
  { valor: 'por_rever', nome: 'Por rever', passa: (cliente) => esperaPorTi(cliente) },
  { valor: 'com_o_cliente', nome: 'Com o cliente', passa: (cliente) => etapaDoPedido(cliente) === 'enviado' },
  { valor: 'aprovados', nome: 'Aprovados', passa: (cliente) => etapaDoPedido(cliente) === 'aprovado' },
  { valor: 'publicados', nome: 'Publicados', passa: (cliente) => cliente.estado === 'publicado' },
  { valor: 'a_cobrar', nome: 'A cobrar', passa: (_cliente, { pagamento }) => ['sem', 'renova', 'atraso'].includes(pagamento?.estado) },
  {
    valor: 'google',
    nome: 'Sem Google Maps',
    passa: (cliente, { google }) => cliente.estado === 'publicado' && temConsultorio(cliente) && estadoGoogle(google).estado !== 'feito',
  },
  { valor: 'sem_contactos', nome: `Sem contactos há ${DIAS_SEM_CONTACTOS} dias`, passa: (cliente, { contactos }) => semContactos(cliente, contactos) },
];

const dias = (de, ate) => Math.round((Date.parse(`${ate}T12:00:00Z`) - Date.parse(`${de}T12:00:00Z`)) / 86_400_000);

// A segunda-feira da semana de um dia
export function inicioDaSemana(dia) {
  const diaDaSemana = new Date(`${dia}T12:00:00Z`).getUTCDay();
  return somarDias(dia, -((diaDaSemana + 6) % 7));
}

// Quantos houve em cada uma das últimas n semanas, a acabar na desta (que ainda vai a meio): [{ inicio, total, emCurso }]
function porSemana(diasDosEventos, hoje, n) {
  const atual = inicioDaSemana(hoje);
  const semanas = Array.from({ length: n }, (_, i) => ({ inicio: somarDias(atual, -7 * (n - 1 - i)), total: 0, emCurso: i === n - 1 }));
  const posicao = new Map(semanas.map((semana, i) => [semana.inicio, i]));
  for (const dia of diasDosEventos) {
    const i = posicao.get(inicioDaSemana(dia));
    if (i !== undefined) semanas[i].total++;
  }
  return semanas;
}

// Uma série diária entre dois dias, com o real acumulado (até hoje) e o que o plano contava: [{ dia, real, plano }]
function serieAcumulada({ porDia, antes = 0, de, ate, hoje, plano }) {
  const pontos = [];
  let soma = antes;
  for (let dia = de; dia <= ate; dia = somarDias(dia, 1)) {
    soma += porDia.get(dia) ?? 0;
    pontos.push({ dia, real: dia <= hoje ? soma : null, plano: plano(dia) });
  }
  return pontos;
}

const contarPor = (itens, chave) => {
  const contagem = new Map();
  for (const item of itens) contagem.set(chave(item), (contagem.get(chave(item)) ?? 0) + 1);
  return contagem;
};

// As visitas às páginas para psicólogos nos n dias até hoje (inclusive)
const visitasEm = (visitas, hoje, de, ate) =>
  visitas.filter((visita) => visita.dia > somarDias(hoje, -de) && visita.dia <= somarDias(hoje, -ate)).reduce((soma, visita) => soma + visita.total, 0);

/**
 * Antes de abrir: a lista de lançamento, só com os psicólogos, como a meta (lib/numeros/meta.js; as outras profissões
 * estão em /painel/lancamento).
 * { confirmados, porConfirmar, ultimos7, anteriores7, esperadoHoje, etapa: { ate, confirmados, nome, falta, porDia },
 *   pontos (o caminho até aos 110), semanas (as últimas 10), origens (dos últimos 30 dias), visitas7, visitasAnteriores7 }
 */
export function numerosDaLista(hoje = agoraEmLisboa().dia) {
  const lista = listaDeLancamento().filter(contaParaALista);
  const confirmacoes = lista.filter((inscrito) => inscrito.confirmadoEm).map((inscrito) => ({ dia: diaEmLisboa(inscrito.confirmadoEm), origem: inscrito.origem }));
  const ate = (n) => confirmacoes.filter((confirmacao) => confirmacao.dia > somarDias(hoje, -n) && confirmacao.dia <= hoje).length;
  const etapa = ETAPAS_DA_LISTA.find((uma) => hoje <= uma.ate) ?? ETAPAS_DA_LISTA.at(-1);
  const falta = Math.max(0, etapa.confirmados - confirmacoes.length);
  // O gráfico vai do início do plano (ou da primeira confirmação, se for antes) ao fim do plano (ou a hoje, se já passou)
  const de = [CAMINHO_DA_LISTA[0][0], ...confirmacoes.map((confirmacao) => confirmacao.dia)].sort()[0];
  const visitas = visitasPrincipalPorDia(somarDias(hoje, -13));
  const recentes = confirmacoes.filter((confirmacao) => confirmacao.dia > somarDias(hoje, -30));
  return {
    confirmados: confirmacoes.length,
    porConfirmar: lista.length - confirmacoes.length,
    ultimos7: ate(7),
    anteriores7: ate(14) - ate(7),
    esperadoHoje: Math.round(listaEsperada(hoje)),
    etapa: { ...etapa, falta, porDia: falta / Math.max(1, dias(hoje, etapa.ate) + 1) },
    pontos: serieAcumulada({
      porDia: contarPor(confirmacoes, (confirmacao) => confirmacao.dia),
      de,
      ate: [CAMINHO_DA_LISTA.at(-1)[0], hoje].sort().at(-1),
      hoje,
      plano: (dia) => Math.round(listaEsperada(dia)),
    }),
    semanas: porSemana(
      confirmacoes.map((confirmacao) => confirmacao.dia),
      hoje,
      10,
    ),
    origens: [...contarPor(recentes, (confirmacao) => (confirmacao.origem ? nomeDaOrigem(confirmacao.origem) : 'Sem origem registada'))]
      .map(([nome, total]) => ({ nome, total }))
      .sort((a, b) => b.total - a.total),
    visitas7: visitasEm(visitas, hoje, 7, 0),
    visitasAnteriores7: visitasEm(visitas, hoje, 14, 7),
  };
}

/**
 * Depois de abrir: a faturação e os clientes face ao plano, os pedidos, o que há por receber e o funil.
 * { centimos, clientes, faturacaoEsperada, clientesEsperados, pontos (até ao fim da meta, em euros), pedidosMes, pedidosMesPassado,
 *   semanas (os pedidos das últimas 12), porReceber: { atraso, renovar, semEntrada } (cada um { numero, centimos }),
 *   funil (dos últimos 30 dias), origens (os pedidos dos últimos 30 dias) }
 */
export function numerosDaFaturacao(abertura, hoje = agoraEmLisboa().dia) {
  const clientes = listarClientes().filter((cliente) => cliente.estado !== 'exemplo');
  const pagamentos = pagamentosPorCliente();
  // Da abertura ao fim da meta (31 de dezembro de 2027; depois, a meta nova muda-se em lib/numeros/meta.js)
  const desdeAbertura = [...pagamentos.values()].flat().filter((pagamento) => pagamento.dia >= abertura && pagamento.dia <= hoje && pagamento.dia <= FIM_DA_META);
  const euroPorDia = new Map();
  for (const pagamento of desdeAbertura) euroPorDia.set(pagamento.dia, (euroPorDia.get(pagamento.dia) ?? 0) + pagamento.valorCentimos / 100);

  // O que há por receber: os em atraso e a renovar (a anuidade de cada um) e os publicados ainda sem a entrada
  const fundadores = lerDeTodos('fundador');
  const porReceber = { atraso: { numero: 0, centimos: 0 }, renovar: { numero: 0, centimos: 0 }, semEntrada: { numero: 0, centimos: 0 } };
  for (const cliente of clientes) {
    const estado = estadoDoPagamento(cliente, pagamentos.get(cliente.id) ?? [], hoje)?.estado;
    const grupo = { atraso: 'atraso', renova: 'renovar', sem: 'semEntrada' }[estado];
    if (!grupo) continue;
    const precos = precosDoCliente(fundadores.get(cliente.id), cliente, pagamentos.get(cliente.id) ?? []);
    porReceber[grupo].numero++;
    porReceber[grupo].centimos += paraCentimos(grupo === 'semEntrada' ? precos.entrada : precos.anuidade) ?? 0;
  }

  const pedidos = clientes.map((cliente) => diaEmLisboa(cliente.criadoEm));
  const mes = mesDe(hoje);
  const { total, linhas } = resumoDasOrigens(30);
  const visitas = Object.keys(PAGINAS_PRINCIPAIS).reduce((soma, pagina) => soma + total[pagina], 0);
  return {
    centimos: desdeAbertura.reduce((soma, pagamento) => soma + pagamento.valorCentimos, 0),
    clientes: new Set(desdeAbertura.filter((pagamento) => pagamento.tipo === 'entrada').map((pagamento) => pagamento.clienteId)).size,
    faturacaoEsperada: faturacaoEsperada(abertura, hoje),
    clientesEsperados: Math.round(clientesEsperados(abertura, hoje)),
    pontos: serieAcumulada({ porDia: euroPorDia, de: abertura, ate: FIM_DA_META > abertura ? FIM_DA_META : hoje, hoje, plano: (dia) => faturacaoEsperada(abertura, dia) }),
    pedidosMes: pedidos.filter((dia) => mesDe(dia) === mes).length,
    pedidosMesPassado: pedidos.filter((dia) => mesDe(dia) === somarMeses(mes, -1)).length,
    semanas: porSemana(pedidos, hoje, 12),
    porReceber,
    funil: [
      { nome: 'Visitas às páginas para psicólogos', total: visitas },
      { nome: 'Abriram o /comecar', total: total.comecar },
      { nome: 'Pediram o site', total: total.pedidos },
      { nome: 'Pagaram a entrada', total: total.pagaram },
    ],
    origens: linhas
      .filter((linha) => linha.pedidos > 0)
      .map((linha) => ({ nome: linha.nome, total: linha.pedidos }))
      .sort((a, b) => b.total - a.total),
  };
}
