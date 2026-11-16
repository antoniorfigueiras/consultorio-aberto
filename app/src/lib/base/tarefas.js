import { pedidasPorLembrar, semPedidasPassadas } from '../agenda/agenda';
import { avisarDaPedida } from '../agenda/pedidas';
import {
  apagarAcessosAntigos,
  apagarCliente,
  apagarEstatisticasAntes,
  apagarInscricoesAntigas,
  atualizarCliente,
  clientesComNotificacoes,
  envioLancamento,
  listarClientes,
  marcarTarefa,
  obterCliente,
  pagamentosPorCliente,
} from './bd';
import { urlPublico } from './caminhos';
import { agoraEmLisboa, horariosFuturos, somarDias } from '../agenda/disponibilidade';
import { resumoEstatisticas } from '../numeros/estatisticas';
import { apagarFotografias } from '../imagens/fotografias';
import { enviarLote } from '../publico/lancamento';
import { enviarCurso, limparCurso } from '../publico/cursoEmail';
import { notificarAdmin, notificarCliente } from './notificacoes';
import { estadoDoPagamento } from '../pagamentos/pagamentos';
import { republicarSePublicado } from '../sites/publicar';

// Tarefas periódicas da app: o resumo semanal nas notificações dos clientes, os avisos de renovação para ti
// e a limpeza das estatísticas antigas e dos pedidos sem resposta.
// Correm dentro do servidor, de hora a hora. A tabela "tarefas" garante que cada uma só se faz uma vez.

const DIAS_PARA_CONFIRMAR_VAGAS = 30;
const DIAS_DE_ESTATISTICAS = 400;
// O aviso de privacidade promete apagar os pedidos que não avançam ao fim de um ano sem novidades
const DIAS_DE_PEDIDOS_PARADOS = 365;

// A segunda-feira da semana de um dia: dá o nome à semana
const segundaFeira = (dia) => somarDias(dia, -((new Date(`${dia}T12:00:00Z`).getUTCDay() + 6) % 7));

const contar = (numero, um, varios) => `${numero} ${numero === 1 ? um : varios}`;

// A notificação da semana de um cliente, ou null se não houver nada a dizer
export function mensagemDaSemana(cliente, agora = agoraEmLisboa()) {
  const { dados } = cliente;
  const partes = [];

  if (cliente.estado === 'publicado') {
    const { visitas, contactos } = resumoEstatisticas(cliente.id, { dias: 7 });
    if (visitas) partes.push(`${contar(visitas, 'visita', 'visitas')} e ${contar(contactos, 'contacto', 'contactos')} nos últimos 7 dias.`);
  }

  const vagasDesde = dados.vagasAtualizadoEm || cliente.publicadoEm || cliente.criadoEm;
  if (dados.vagas !== 'oculto' && Date.now() - Date.parse(vagasDesde) > DIAS_PARA_CONFIRMAR_VAGAS * 86_400_000) {
    partes.push(dados.vagas === 'nao' ? 'Continuas sem vagas? Confirma na app.' : 'As tuas vagas continuam certas? Confirma na app.');
  }

  if (!dados.formaDeMarcar && dados.vagas !== 'nao' && (dados.horariosLivres ?? []).length && !horariosFuturos(dados.horariosLivres, agora).length) {
    partes.push('Os teus horários livres já passaram: tens horas livres esta semana?');
  }

  if (!partes.length) return null;
  return { titulo: 'A tua semana no site', texto: partes.join(' '), url: '/meu/', tag: 'resumo-semanal' };
}

// Envia o resumo a cada cliente com as notificações ativas. Devolve quantas chegaram.
export async function enviarResumosDaSemana() {
  let enviadas = 0;
  for (const id of clientesComNotificacoes()) {
    const cliente = obterCliente(id);
    const mensagem = cliente && mensagemDaSemana(cliente);
    if (mensagem) enviadas += await notificarCliente(id, mensagem);
  }
  return enviadas;
}

// Avisa-te das renovações: quando faltam 30 dias e quando o pagamento passa a estar em atraso. Cada aviso só sai uma vez.
// (Os sites do piloto pagam como os outros, a preço de fundador: já não há o aviso do fim do piloto grátis.)
export async function avisarRenovacoes(hoje = agoraEmLisboa().dia) {
  const pagamentos = pagamentosPorCliente();
  let avisos = 0;
  for (const cliente of listarClientes()) {
    const estado = estadoDoPagamento(cliente, pagamentos.get(cliente.id) ?? [], hoje);
    if (!estado || !['renova', 'atraso'].includes(estado.estado)) continue;
    if (!marcarTarefa(`renovacao-${cliente.id}-${estado.ate}-${estado.estado}`)) continue;
    await notificarAdmin({
      titulo: estado.estado === 'atraso' ? 'Pagamento em atraso' : 'Renovação a chegar',
      texto: `${cliente.dados.nome}: ${estado.texto}.`,
      url: `/painel/${cliente.id}`,
      tag: `renovacao-${cliente.id}`,
    });
    avisos++;
  }
  return avisos;
}

// Apaga os pedidos por rever que não mudam há mais de um ano e nunca pagaram nada: os dados e a fotografia.
// Avisa-te de quantos foram. Devolve quantos apagou.
export async function apagarPedidosParados(hoje = agoraEmLisboa().dia) {
  const limite = somarDias(hoje, -DIAS_DE_PEDIDOS_PARADOS);
  const pagamentos = pagamentosPorCliente();
  const parados = listarClientes().filter(
    (cliente) => cliente.estado === 'por_rever' && cliente.atualizadoEm.slice(0, 10) < limite && !(pagamentos.get(cliente.id) ?? []).length,
  );
  for (const cliente of parados) {
    await apagarFotografias(cliente);
    apagarCliente(cliente.id);
  }
  if (parados.length) {
    await notificarAdmin({
      titulo: 'Pedidos antigos apagados',
      texto: `${contar(parados.length, 'pedido sem novidades há mais de um ano foi apagado', 'pedidos sem novidades há mais de um ano foram apagados')}, como diz o aviso de privacidade.`,
      url: '/painel/clientes',
      tag: 'pedidos-parados',
    });
  }
  return parados.length;
}

// Os sites publicados com a agenda ligada: as horas pedidas sem resposta há 24 horas recebem um lembrete (uma vez cada),
// e as pedidas de horas que já passaram saem. Com todos=true (uma vez por dia), publica-os todos, para as horas avançarem
// um dia. Devolve quantos publicou.
export async function atualizarAgendas(todos = false) {
  let publicados = 0;
  for (const cliente of listarClientes()) {
    if (cliente.estado !== 'publicado' || cliente.dados.formaDeMarcar !== 'horas' || !cliente.dados.agenda) continue;
    for (const { id, chave } of pedidasPorLembrar(cliente.dados.agenda)) {
      if (marcarTarefa(`lembrete-pedida-${cliente.id}-${id}-${chave}`)) await avisarDaPedida(cliente, id, chave, { lembrete: true });
    }
    const limpa = semPedidasPassadas(cliente.dados.agenda);
    if (!limpa && !todos) continue;
    const atualizado = limpa ? atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, agenda: limpa } }) : cliente;
    try {
      await republicarSePublicado(atualizado);
      publicados += 1;
    } catch (erro) {
      console.error(`A agenda de ${cliente.slug} não foi publicada: ${erro.message}`);
    }
  }
  return publicados;
}

export async function correrTarefas(agora = agoraEmLisboa()) {
  // Uma vez por dia: as estatísticas guardam pouco mais de um ano, e os pedidos parados há mais de um ano saem
  if (marcarTarefa(`limpar-estatisticas-${agora.dia}`)) apagarEstatisticasAntes(somarDias(agora.dia, -DIAS_DE_ESTATISTICAS));
  if (marcarTarefa(`limpar-pedidos-${agora.dia}`)) await apagarPedidosParados(agora.dia);
  // A lista de lançamento: as inscrições por confirmar há mais de 7 dias, e as avisadas há mais de 90, saem
  if (marcarTarefa(`limpar-lista-${agora.dia}`)) apagarInscricoesAntigas();
  // O guia por email: as inscrições por confirmar há mais de 7 dias, e as acabadas há mais de 30, saem
  if (marcarTarefa(`limpar-curso-${agora.dia}`)) limparCurso();
  // A entrada nas apps: os aparelhos sem entradas há um ano, e os links e códigos por email fora do prazo
  if (marcarTarefa(`limpar-acessos-${agora.dia}`)) apagarAcessosAntigos();

  // A agenda: o lembrete das horas pedidas sem resposta há 24 horas (de hora a hora), e os dias novos aparecem (uma vez por dia)
  await atualizarAgendas(marcarTarefa(`agendas-${agora.dia}`));

  // O email do lançamento, se estiver a meio: continua a enviar, sem passar o limite diário do serviço de email
  if (envioLancamento()) await enviarLote();

  // O guia «Abrir consultório» por email: o email seguinte a quem já o pode receber (um por dia)
  await enviarCurso();

  // O resumo sai à segunda-feira a partir das 9h. Se o servidor estiver parado nessa altura, sai quando voltar, na mesma semana.
  const semana = segundaFeira(agora.dia);
  if ((agora.dia > semana || agora.hora >= '09:00') && marcarTarefa(`resumo-${semana}`)) await enviarResumosDaSemana();

  // As renovações também só a partir das 9h, para não te acordarem
  if (agora.hora >= '09:00') await avisarRenovacoes(agora.dia);
}

// Liga o relógio quando o servidor arranca (src/instrumentation.js). Só em produção, com o URL_PUBLICO definido.
export function agendarTarefas() {
  if (!urlPublico() || globalThis.__tarefasConsultorio) return;
  const correr = () => correrTarefas().catch((erro) => console.error(`As tarefas periódicas falharam: ${erro.message}`));
  globalThis.__tarefasConsultorio = setInterval(correr, 60 * 60 * 1000);
  globalThis.__tarefasConsultorio.unref?.();
  // A primeira volta é um minuto depois de arrancar. Os testes encurtam esta espera (CONSULTORIO_TAREFAS_INICIO, em segundos).
  setTimeout(correr, Number(process.env.CONSULTORIO_TAREFAS_INICIO ?? 60) * 1000).unref?.();
}
