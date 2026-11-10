// A hora pedida no site (a agenda, lib/agenda/agenda.js): quando um paciente toca numa hora livre, o site avisa as
// estatísticas (modelos/site/site.js) com a hora e de quem é. A hora fica «pedida»: sai do site até o profissional
// responder à notificação «Ficou marcado?» («Sim» deixa-a ocupada, «Não» devolve-a ao site), para mais ninguém a pedir e
// para o site nunca a mostrar depois de marcada por telefone. Sem resposta em 24 horas, a app lembra uma vez. Não sabemos quem pediu: a mensagem
// segue pelo WhatsApp, do telemóvel do paciente para o do profissional.
import { horasDoProfissional } from './agenda';
import { atualizarCliente, obterClientePorSlug } from '../base/bd';
import { comMaiuscula, diaPorExtenso } from './disponibilidade';
import { notificarCliente } from '../base/notificacoes';
import { republicarSePublicado } from '../sites/publicar';

const CHAVE = /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/;

// O endereço da app com a pedida (e, com sim, já a responder): /meu/?pedida=<quem>~<hora>&resposta=sim#t-agenda
export const enderecoDaPedida = (quem, chave, resposta = '') =>
  `/meu/?pedida=${encodeURIComponent(`${quem}~${chave}`)}${resposta ? `&resposta=${resposta}` : ''}#t-agenda`;

/**
 * Marca a hora como pedida, volta a publicar o site e avisa o profissional. Só conta uma hora livre de verdade (do
 * horário, sem ocupada, pedida nem dia fechado), num site publicado com a agenda ligada. Devolve true se marcou.
 */
export async function pedirHoraDoSite({ site, quem, quando }) {
  const cliente = obterClientePorSlug(String(site ?? ''));
  const chave = String(quando ?? '');
  const id = String(quem ?? '');
  if (cliente?.estado !== 'publicado' || cliente.dados.formaDeMarcar !== 'horas' || cliente.dados.vagas === 'nao' || !CHAVE.test(chave)) return false;
  const agenda = cliente.dados.agenda;
  const prof = agenda?.profissionais?.[id];
  if (!prof) return false;
  const hora = horasDoProfissional(prof, { semanas: agenda.semanas }).find((h) => h.chave === chave);
  if (hora?.estado !== 'livre') return false;

  const dados = {
    ...cliente.dados,
    agenda: { ...agenda, profissionais: { ...agenda.profissionais, [id]: { ...prof, pedidas: { ...prof.pedidas, [chave]: new Date().toISOString() } } } },
  };
  const atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados });
  try {
    await republicarSePublicado(atualizado);
  } catch (erro) {
    console.error(`A hora pedida não saiu do site de ${cliente.slug}: ${erro.message}`);
  }

  await avisarDaPedida(cliente, id, chave);
  return true;
}

/**
 * A notificação «Ficou marcado?» de uma hora pedida, com «Sim, tirar do site» e «Não, volta ao site». lembrete: a de
 * 24 horas depois, quando ainda não houve resposta (lib/base/tarefas.js).
 */
export async function avisarDaPedida(cliente, id, chave, { lembrete = false } = {}) {
  const [dia, hora] = chave.split('T');
  const com = cliente.dados.tipo === 'clinica' ? (cliente.dados.equipa ?? []).find((membro) => membro.id === id)?.nome : '';
  const quando = `${comMaiuscula(diaPorExtenso(dia))}, às ${hora}${com ? `, com ${com}` : ''}`;
  await notificarCliente(cliente.id, {
    titulo: lembrete ? 'Uma hora por responder' : 'Pediram uma hora no site',
    texto: lembrete
      ? `${quando}. Ficou marcado? Enquanto não responderes, a hora fica fora do site.`
      : `${quando}. A mensagem chega pelo WhatsApp. Ficou marcado?`,
    url: enderecoDaPedida(id, chave),
    tag: `pedida-${id}-${chave}`,
    acoes: [
      { acao: 'sim', titulo: 'Sim, tirar do site', url: enderecoDaPedida(id, chave, 'sim') },
      { acao: 'nao', titulo: 'Não, volta ao site', url: enderecoDaPedida(id, chave, 'nao') },
    ],
  });
}
