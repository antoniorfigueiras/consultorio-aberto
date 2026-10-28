import { apagarEstatisticasAntes, clientesComNotificacoes, listarClientes, marcarTarefa, obterCliente, pagamentosPorCliente } from './bd';
import { urlPublico } from './caminhos';
import { agoraEmLisboa, horariosFuturos, somarDias } from './disponibilidade';
import { resumoEstatisticas } from './estatisticas';
import { notificarAdmin, notificarCliente } from './notificacoes';
import { estadoDoPagamento } from './pagamentos';

// Tarefas periódicas da app: o resumo semanal nas notificações dos clientes, os avisos de renovação para ti
// e a limpeza das estatísticas antigas.
// Correm dentro do servidor, de hora a hora. A tabela "tarefas" garante que cada uma só se faz uma vez.

const DIAS_PARA_CONFIRMAR_VAGAS = 30;
const DIAS_DE_ESTATISTICAS = 400;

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
  if (Date.now() - Date.parse(vagasDesde) > DIAS_PARA_CONFIRMAR_VAGAS * 86_400_000) {
    partes.push(dados.vagas === 'nao' ? 'Continuas sem vagas? Confirma na app.' : 'As tuas vagas continuam certas? Confirma na app.');
  }

  if (dados.vagas !== 'nao' && (dados.horariosLivres ?? []).length && !horariosFuturos(dados.horariosLivres, agora).length) {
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

export async function correrTarefas(agora = agoraEmLisboa()) {
  // Uma vez por dia: as estatísticas guardam pouco mais de um ano
  if (marcarTarefa(`limpar-estatisticas-${agora.dia}`)) apagarEstatisticasAntes(somarDias(agora.dia, -DIAS_DE_ESTATISTICAS));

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
