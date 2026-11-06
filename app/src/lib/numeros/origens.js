import { listaDeLancamento, origensDosClientes, pagamentosPorCliente, visitasPrincipalDesde } from '../base/bd';
import { PAGINAS_PRINCIPAIS, limparOrigem, nomeDaOrigem } from './campanhas';
import { agoraEmLisboa, somarDias } from '../agenda/disponibilidade';
import { origemDaVisita } from './estatisticas';
import { ler } from '../sites/modelo';

// De onde vêm os psicólogos: as visitas à página principal, à calculadora e ao /comecar, e os pedidos, por origem.
// A origem é o ?de= da ligação (as tuas campanhas, por exemplo ?de=instagram), o convite de um cliente ou de um colega
// da lista de lançamento ou, sem nada disso, o site de onde a pessoa veio (o Referer que o browser envia ao abrir a
// página: Google, Instagram…).
export function origemPrincipal({ de, convite, colega, referer }) {
  const marcada = limparOrigem(de);
  if (marcada) return marcada;
  if (convite) return 'convite';
  if (colega) return 'colega';
  let anterior = '';
  try {
    const url = new URL(referer);
    anterior = `${url.hostname}/${url.pathname.split('/')[1] ?? ''}`;
  } catch {}
  return origemDaVisita(anterior) ?? 'direto';
}

// O script de modelos/principal/origem.js, com a configuração dentro: { pagina, de, convite, colega }
export const scriptOrigem = (config) => ler('principal/origem.js').replace('/*CONFIG*/ null', JSON.stringify(config).replace(/</g, '\\u003c'));

/**
 * O resumo para o painel: uma linha por origem, com as visitas de cada página, as inscrições confirmadas na lista
 * de lançamento, os pedidos feitos nesses dias e quantos desses pedidos já pagaram a entrada.
 * Os pedidos de antes de haver origens ficam numa linha à parte.
 */
export function resumoDasOrigens(dias = 30) {
  const inicio = somarDias(agoraEmLisboa().dia, -(dias - 1));
  const linhas = new Map();
  const vazia = () => ({ ...Object.fromEntries(Object.keys(PAGINAS_PRINCIPAIS).map((pagina) => [pagina, 0])), inscritos: 0, pedidos: 0, pagaram: 0 });
  const linha = (origem) => {
    if (!linhas.has(origem)) linhas.set(origem, { origem, nome: origem ? nomeDaOrigem(origem) : 'Sem origem registada', ...vazia() });
    return linhas.get(origem);
  };

  for (const visita of visitasPrincipalDesde(inicio)) {
    if (Object.hasOwn(PAGINAS_PRINCIPAIS, visita.pagina)) linha(visita.origem)[visita.pagina] += visita.total;
  }
  for (const inscrito of listaDeLancamento()) {
    if (inscrito.confirmadoEm && inscrito.criadoEm.slice(0, 10) >= inicio) linha(inscrito.origem).inscritos++;
  }
  const pagamentos = pagamentosPorCliente();
  for (const [id, cliente] of origensDosClientes()) {
    if (cliente.estado === 'exemplo' || cliente.criadoEm.slice(0, 10) < inicio) continue;
    const dela = linha(cliente.origem);
    dela.pedidos++;
    if ((pagamentos.get(id) ?? []).some((pagamento) => pagamento.tipo === 'entrada')) dela.pagaram++;
  }

  const lista = [...linhas.values()].sort(
    (a, b) =>
      b.pedidos - a.pedidos ||
      b.inscritos - a.inscritos ||
      b.inicio + b.calculadora + b.comecar - (a.inicio + a.calculadora + a.comecar) ||
      a.nome.localeCompare(b.nome, 'pt'),
  );
  const total = lista.reduce((soma, item) => Object.fromEntries(Object.entries(soma).map(([chave, valor]) => [chave, valor + item[chave]])), vazia());
  return { dias, linhas: lista, total };
}
