import { randomInt } from 'node:crypto';
import { convitePiloto, convitePilotoDoInscrito, criarConvitePiloto, inscritoPorId, marcarEmailDoPiloto, obterCliente } from '../base/bd';
import { urlPublico } from '../base/caminhos';
import { diaPorExtenso } from '../agenda/disponibilidade';
import { enviarEmail } from '../base/email';
import { fimDoPrecoDeLancamento, preLancamento } from './lancamento';
import { configPrincipal, escapar } from '../sites/modelo';
import { urlDoSite } from './rede';

// O piloto (decidido a 3/11/2026): antes de abrirmos, 5 psicólogos fazem o site sem pagar, em troca da opinião deles,
// para a app ser testada por pessoas reais antes de haver vendas. Escolhem-se pelo Instagram (o post 14, "Comenta
// PILOTO") e pela lista. Cada um recebe um convite (/comecar?piloto=<código>) que serve para um pedido. O site fica
// grátis até ao fim do preço de lançamento; para ficar com ele, a pessoa passa a fundador, já com a atividade aberta.
// O pedido fica com "piloto": "sim" (lib/pedido/campos.js), e os pagamentos não o contam como "a cobrar" enquanto não houver
// nenhum (lib/pagamentos/pagamentos.js).
//
// Os emails: a lista de lançamento só promete o email do lançamento, por isso o convite só vai por email a quem pediu
// para entrar no piloto, na página de confirmação (lib/publico/lancamento.js). Os outros recebem-no à mão, pela mensagem pronta.
// Depois do pedido, já são clientes: o painel envia-lhes o email que pede a opinião e o do fim do piloto.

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
export function novoConviteDePiloto(nota, inscritoId = null) {
  const limpa = String(nota ?? '').replace(/\s+/g, ' ').trim();
  if (!limpa) return { erro: 'Escreve para quem é o convite: o nome ou o email.' };
  if (limpa.length > MAXIMO_NOTA_PILOTO) return { erro: `Escreve até ${MAXIMO_NOTA_PILOTO} caracteres.` };
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = Array.from({ length: TAMANHO }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if (!convitePiloto(codigo)) return { convite: criarConvitePiloto(codigo, limpa, inscritoId) };
  }
  throw new Error('Não foi possível criar o convite do piloto.');
}

// Até quando o site do piloto é grátis: "até 20 de maio de 2027" depois de abrirmos, ou "até 30 dias depois do
// lançamento" enquanto não há data (dataDoLancamento em config.json)
export function ateQuandoEGratis() {
  const fim = fimDoPrecoDeLancamento();
  if (fim) return `até ${diaPorExtenso(fim, { day: 'numeric', month: 'long', year: 'numeric' })}`;
  return `até ${Number(configPrincipal().diasPrecoLancamento) || 30} dias depois do lançamento`;
}

// A ligação do convite, com a origem "piloto" para o painel
export const ligacaoDoPiloto = (codigo, origem = '') => `${urlPublico() || origem}/comecar?piloto=${codigo}&de=piloto`;

const condicoes = () =>
  `O site fica grátis ${ateQuandoEGratis()}, sem compromisso. Se depois quiseres ficar com ele, passas a fundador, com um preço só para os primeiros. Se não, não pagas nada e enviamos-te os teus textos e fotografias.`;

// A mensagem pronta para mandar à mão, do Instagram do projeto (a quem comentou PILOTO ou mandou mensagem) ou do ola@
export const mensagemDoPiloto = (ligacao) =>
  [
    'Olá! Obrigado por quereres entrar no piloto do Consultório Aberto: és um dos escolhidos. Fazemos o teu site sem pagares nada e, em troca, pedimos-te a tua opinião sincera.',
    condicoes(),
    `Este link é só teu e serve para um pedido: ${ligacao}`,
  ].join('\n\n');

// Texto em parágrafos, com as ligações clicáveis, para a parte HTML do email
const paraHtml = (texto, rodape) =>
  [
    ...texto.split(/\n{2,}/).map((paragrafo) => `<p>${escapar(paragrafo).replace(/\n/g, '<br>').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')}</p>`),
    `<p style="color:#666;font-size:13px">${escapar(rodape)}</p>`,
  ].join('\n');

const email = (assunto, texto, rodape) => ({ assunto, texto: `${texto}\n\n--\n${rodape}`, html: paraHtml(texto, rodape) });

// O convite, para quem pediu para entrar no piloto
export const emailDoConvite = (ligacao) =>
  email(
    'O teu convite para o piloto do Consultório Aberto',
    [
      'Olá!',
      'Pediste para entrar no piloto do Consultório Aberto, e gostávamos muito de contar contigo. Fazemos o teu site sem pagares nada e, em troca, pedimos-te a tua opinião sincera.',
      condicoes(),
      `Começa aqui. O link é só teu e serve para um pedido: ${ligacao}`,
      'Se tiveres alguma dúvida, responde a este email.',
      'Consultório Aberto',
    ].join('\n\n'),
    'Recebes este email porque, ao confirmares a inscrição na lista de lançamento, pediste para entrar no piloto.',
  );

const saudacao = (cliente) => (cliente.dados.tipo === 'clinica' ? 'Olá!' : `Olá, ${String(cliente.dados.nome ?? '').trim().split(/\s+/)[0]}!`);
const RODAPE_CLIENTE = 'Recebes este email porque o teu site faz parte do piloto do Consultório Aberto.';

// Depois de o site estar publicado: as cinco perguntas do piloto (marketing/plano.md, "O piloto")
export function emailDaOpiniao(cliente, origem = '') {
  const config = configPrincipal();
  const site = urlDoSite(cliente).startsWith('http') ? urlDoSite(cliente) : `${urlPublico() || origem}${urlDoSite(cliente)}`;
  return email(
    'Cinco perguntas sobre o teu site',
    [
      saudacao(cliente),
      `O teu site já está no ar: ${site}`,
      'Agora vem a parte do piloto que mais nos ajuda: a tua opinião sincera. Basta responderes a este email, com o tamanho que quiseres.',
      [
        '1. O que foi mais difícil ou confuso quando pediste o site?',
        '2. O site parece teu? O que mudavas?',
        '3. Mostravas este site a um paciente? Porquê?',
        `4. Pagavas ${config.precoLancamento} € por ele, e ${config.anuidadeLancamento} € por ano? O que faltava para dizeres que sim?`,
        '5. Na app, o que usaste e o que ficou por perceber?',
      ].join('\n'),
      'Se preferires, combinamos 15 minutos ao telefone.',
      'Obrigado!\nConsultório Aberto',
    ].join('\n\n'),
    RODAPE_CLIENTE,
  );
}

// Perto do fim: passar a fundador, ou deixar o site sair do ar
export function emailDoFim(cliente) {
  const config = configPrincipal();
  const preco =
    cliente.dados.tipo === 'clinica'
      ? 'passam a fundadores, com um preço só para os primeiros, que combinamos convosco'
      : `passas a fundador: ${config.precoFundador} € de entrada, já com o primeiro ano, e ${config.anuidadeFundador} € por ano depois, enquanto renovares`;
  return email(
    'O teu piloto está a acabar',
    [
      saudacao(cliente),
      `Obrigado por teres entrado no piloto. O teu site é grátis ${ateQuandoEGratis()}.`,
      `Para ficares com ele, ${preco}. Responde a este email e tratamos de tudo.`,
      'Se não quiseres, não precisas de fazer nada: nesse dia, o site sai do ar e enviamos-te os teus textos e fotografias.',
      'Consultório Aberto',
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
  const { convite } = novoConviteDePiloto(inscrito.email, inscrito.id);
  const mensagem = emailDoConvite(ligacaoDoPiloto(convite.codigo, origem));
  if (!(await enviarEmail({ para: inscrito.email, ...mensagem }))) {
    return { erro: 'O convite ficou criado, mas o email não saiu. Copia a mensagem e envia-a à mão.', estado: 502 };
  }
  marcarEmailDoPiloto(convite.codigo, 'enviado');
  return { convite: convitePiloto(convite.codigo) };
}

/**
 * Envia a um cliente do piloto o email que pede a opinião ("opiniao") ou o do fim do piloto ("fim"). Só depois de o site
 * estar publicado. Devolve { convite } ou { erro, estado }.
 */
export async function enviarEmailDoPiloto(codigo, tipo, origem = '') {
  if (!['opiniao', 'fim'].includes(tipo)) return { erro: 'Email desconhecido.', estado: 400 };
  const convite = convitePiloto(codigo);
  const cliente = convite?.clienteId ? obterCliente(convite.clienteId) : null;
  if (!cliente) return { erro: 'Este convite ainda não tem um pedido.', estado: 404 };
  if (cliente.estado !== 'publicado') return { erro: 'Publica o site primeiro.', estado: 409 };
  const mensagem = tipo === 'opiniao' ? emailDaOpiniao(cliente, origem) : emailDoFim(cliente);
  if (!(await enviarEmail({ para: cliente.dados.email, ...mensagem }))) return { erro: 'O email não saiu. Tenta outra vez daqui a pouco.', estado: 502 };
  marcarEmailDoPiloto(codigo, tipo);
  return { convite: convitePiloto(codigo) };
}
