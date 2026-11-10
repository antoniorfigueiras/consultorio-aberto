import { randomInt } from 'node:crypto';
import { convitePiloto, convitePilotoDoInscrito, convitesPiloto, criarConvitePiloto, inscritoPorId, marcarEmailDoPiloto, obterCliente } from '../base/bd';
import { urlPublico } from '../base/caminhos';
import { enviarEmail } from '../base/email';
import { emailComMarca } from '../base/emailHtml';
import { preLancamento } from './lancamento';
import { configPrincipal } from '../sites/modelo';
import { urlDoSite } from './rede';

// O piloto (decidido a 3/11/2026, pago desde 9/11/2026: pesquisa/17-avaliacao-e-plano.md, «O piloto pago»): antes de
// abrirmos, 5 psicólogos fazem o site a preço de fundador, em troca da opinião deles, para a app ser testada por pessoas
// reais e para sabermos se pagam. Escolhem-se pelo Instagram (o post 14, "Comenta PILOTO") e pela lista. Cada um recebe
// um convite (/comecar?piloto=<código>) que serve para um pedido. O pedido fica com "piloto": "sim" (lib/pedido/campos.js)
// e já como fundador, com o preço de fundador (app/api/pedidos/route.js e lib/pagamentos/fundadores.js). Paga-se como
// nos outros pedidos, depois de aprovar o site (lib/pagamentos/aprovacao.js e cobrancas.js): se não o aprovar, não paga
// e não fica com ele. Por isso a atividade abre antes do piloto.
//
// Os emails: a lista de lançamento só promete o email do lançamento, por isso o convite só vai por email a quem pediu
// para entrar no piloto, na página de confirmação (lib/publico/lancamento.js). Os outros recebem-no à mão, pela mensagem pronta.
// Depois do pedido, já são clientes: com o site publicado, o painel envia-lhes o email que pede a opinião.

const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';
const TAMANHO = 10;
export const MAXIMO_NOTA_PILOTO = 80;

// O convite, se o código existir e ainda não tiver sido usado. Só antes de abrir: depois, o /comecar é para todos.
export function conviteDePilotoLivre(codigo) {
  if (!preLancamento() || !new RegExp(`^[a-z0-9]{${TAMANHO}}$`).test(String(codigo ?? ''))) return null;
  const convite = convitePiloto(codigo);
  return convite && convite.clienteId === null ? convite : null;
}

// Cria um convite. nota: para quem é (o nome ou o email), só para o painel. Devolve { convite } ou { erro }.
// Os fundadores são só os do piloto, e o piloto tem 5 (decidido a 10/11/2026, para a exceção não virar o preço habitual):
// com 5 convites feitos, não há mais
export const MAXIMO_DE_FUNDADORES = 5;

export function novoConviteDePiloto(nota, inscritoId = null) {
  if (convitesPiloto().length >= MAXIMO_DE_FUNDADORES) return { erro: `Já há ${MAXIMO_DE_FUNDADORES} convites do piloto: os fundadores são só ${MAXIMO_DE_FUNDADORES}.` };
  const limpa = String(nota ?? '').replace(/\s+/g, ' ').trim();
  if (!limpa) return { erro: 'Escreve para quem é o convite: o nome ou o email.' };
  if (limpa.length > MAXIMO_NOTA_PILOTO) return { erro: `Escreve até ${MAXIMO_NOTA_PILOTO} caracteres.` };
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = Array.from({ length: TAMANHO }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if (!convitePiloto(codigo)) return { convite: criarConvitePiloto(codigo, limpa, inscritoId) };
  }
  throw new Error('Não foi possível criar o convite do piloto.');
}

// O preço do piloto, o de fundador (precoFundador e anuidadeFundador em config.json): { entrada, anuidade }
export function precoDoPiloto() {
  const config = configPrincipal();
  return { entrada: config.precoFundador, anuidade: config.anuidadeFundador };
}

// A ligação do convite, com a origem "piloto" para o painel
export const ligacaoDoPiloto = (codigo, origem = '') => `${urlPublico() || origem}/comecar?piloto=${codigo}&de=piloto`;

function condicoes() {
  const { entrada, anuidade } = precoDoPiloto();
  return `É a preço de fundador: ${entrada} € de entrada, já com o primeiro ano, e ${anuidade} € por ano depois, enquanto renovares. Só pagas depois de veres o site e o aprovares. Se não o aprovares, não pagas e não ficas com ele: enviamos-te os teus textos e fotografias.`;
}

// A mensagem pronta para mandar à mão, do Instagram do projeto (a quem comentou PILOTO ou mandou mensagem) ou do ola@
export const mensagemDoPiloto = (ligacao) =>
  [
    'Olá! Obrigado por quereres entrar no piloto do Consultório Aberto: és um dos escolhidos. Fazemos o teu site antes de abrirmos e, em troca, pedimos-te a tua opinião sincera.',
    condicoes(),
    `Este link é só teu e serve para um pedido: ${ligacao}`,
  ].join('\n\n');

// A parte HTML com o modelo da marca (lib/base/emailHtml.js): os parágrafos, com as ligações clicáveis, e o rodapé
const email = (assunto, texto, rodape) => ({
  assunto,
  texto: `${texto}\n\n--\n${rodape}`,
  html: emailComMarca({ assunto, origem: urlPublico(), blocos: texto.split(/\n{2,}/), rodape }),
});

// O convite, para quem pediu para entrar no piloto
export const emailDoConvite = (ligacao) =>
  email(
    'O teu convite para o piloto do Consultório Aberto',
    [
      'Olá!',
      'Pediste para entrar no piloto do Consultório Aberto, e gostávamos muito de contar contigo. Fazemos o teu site antes de abrirmos e, em troca, pedimos-te a tua opinião sincera.',
      condicoes(),
      `Começa aqui. O link é só teu e serve para um pedido: ${ligacao}`,
      'Se tiveres alguma dúvida, responde a este email.',
      'Consultório Aberto',
    ].join('\n\n'),
    'Recebes este email porque, ao confirmares a inscrição na lista de lançamento, pediste para entrar no piloto.',
  );

const saudacao = (cliente) => (cliente.dados.tipo === 'clinica' ? 'Olá!' : `Olá, ${String(cliente.dados.nome ?? '').trim().split(/\s+/)[0]}!`);
const RODAPE_CLIENTE = 'Recebes este email porque o teu site faz parte do piloto do Consultório Aberto.';

// A anuidade que a pergunta 4 experimenta, a quem trabalha sozinho: se o preço normal (119 €) pode subir daqui a um ano
// (decidido a 10/11/2026)
const ANUIDADE_A_EXPERIMENTAR = 149;

// Depois de o site estar publicado: as seis perguntas do piloto (marketing/plano.md, "O piloto"). A 4 é sobre o preço
// normal (o de uma clínica, numa clínica), porque o do piloto é o de fundador; a 6, sobre o plano mensal (pesquisa/17)
export function emailDaOpiniao(cliente, origem = '') {
  const config = configPrincipal();
  const normal = cliente.dados.tipo === 'clinica' ? { entrada: config.precoClinica, anuidade: config.anuidadeClinica } : { entrada: config.preco, anuidade: config.anuidade };
  const site = urlDoSite(cliente).startsWith('http') ? urlDoSite(cliente) : `${urlPublico() || origem}${urlDoSite(cliente)}`;
  return email(
    'Seis perguntas sobre o teu site',
    [
      saudacao(cliente),
      `O teu site já está no ar: ${site}`,
      'Agora vem a parte do piloto que mais nos ajuda: a tua opinião sincera. Basta responderes a este email, com o tamanho que quiseres.',
      [
        '1. O que foi mais difícil ou confuso quando pediste o site?',
        '2. O site parece teu? O que mudavas?',
        '3. Mostravas este site a um paciente? Porquê?',
        `4. Pagavas o preço normal, ${normal.entrada} € e ${normal.anuidade} € por ano?${cliente.dados.tipo === 'clinica' ? '' : ` E se fossem ${ANUIDADE_A_EXPERIMENTAR} € por ano?`} O que faltava para dizeres que sim?`,
        '5. Na app, o que usaste e o que ficou por perceber?',
        '6. Pagavas 9 a 15 € por mês por um plano com as marcações com lembretes, o domínio e um relatório mensal das visitas?',
      ].join('\n'),
      'Se preferires, combinamos 15 minutos ao telefone.',
      'Obrigado!\nConsultório Aberto',
    ].join('\n\n'),
    RODAPE_CLIENTE,
  );
}

/**
 * Cria o convite de quem pediu para entrar no piloto e envia-o por email. Devolve { convite } ou { erro, estado }.
 * Se o email não sair, o convite fica criado, para o enviares à mão com a mensagem pronta.
 */
export async function enviarConviteDePiloto(inscritoId, origem = '') {
  const inscrito = inscritoPorId(inscritoId);
  if (!inscrito?.confirmadoEm || !inscrito.pilotoEm) return { erro: 'Esta pessoa não pediu para entrar no piloto.', estado: 404 };
  if (!preLancamento()) return { erro: 'Já abrimos: os convites do piloto deixaram de funcionar.', estado: 409 };
  if (convitePilotoDoInscrito(inscrito.id)) return { erro: 'Esta pessoa já tem um convite.', estado: 409 };
  const { convite, erro } = novoConviteDePiloto(inscrito.email, inscrito.id);
  if (erro) return { erro, estado: 409 };
  const mensagem = emailDoConvite(ligacaoDoPiloto(convite.codigo, origem));
  if (!(await enviarEmail({ para: inscrito.email, ...mensagem }))) {
    return { erro: 'O convite ficou criado, mas o email não saiu. Copia a mensagem e envia-a à mão.', estado: 502 };
  }
  marcarEmailDoPiloto(convite.codigo, 'enviado');
  return { convite: convitePiloto(convite.codigo) };
}

/**
 * Envia a um cliente do piloto o email que pede a opinião ("opiniao"), o único que há desde que o piloto é pago (o do fim
 * do piloto grátis saiu a 10/11/2026). Só depois de o site estar publicado. Devolve { convite } ou { erro, estado }.
 */
export async function enviarEmailDoPiloto(codigo, tipo, origem = '') {
  if (tipo !== 'opiniao') return { erro: 'Email desconhecido.', estado: 400 };
  const convite = convitePiloto(codigo);
  const cliente = convite?.clienteId ? obterCliente(convite.clienteId) : null;
  if (!cliente) return { erro: 'Este convite ainda não tem um pedido.', estado: 404 };
  if (cliente.estado !== 'publicado') return { erro: 'Publica o site primeiro.', estado: 409 };
  const mensagem = emailDaOpiniao(cliente, origem);
  if (!(await enviarEmail({ para: cliente.dados.email, ...mensagem }))) return { erro: 'O email não saiu. Tenta outra vez daqui a pouco.', estado: 502 };
  marcarEmailDoPiloto(codigo, tipo);
  return { convite: convitePiloto(codigo) };
}
