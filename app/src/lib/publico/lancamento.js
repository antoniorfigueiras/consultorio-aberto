import { randomInt } from 'node:crypto';
import {
  acabarEnvioLancamento, confirmadosDaLista, contarPorAvisar, emailsBaseDosClientes, enviadosDaListaDesde, envioLancamento, guardarCodigoDaLista,
  inscritoPorCodigo, marcarAvisado, marcarLembrado,
} from '../base/bd';
import { limparOrigem } from '../numeros/campanhas';
import { urlPublico } from '../base/caminhos';
import { agoraEmLisboa, diaPorExtenso, somarDias } from '../agenda/disponibilidade';
import { enviarEmail } from '../base/email';
import { emailComMarca } from '../base/emailHtml';
import { diretorioAberto, diretorios } from './diretorio';
import { configPrincipal, escapar, preLancamento, profissoes, profissoesVisiveis } from '../sites/modelo';

// A lista de lançamento: antes de abrir, a página principal recolhe os emails de quem quer ser avisado.
// A inscrição confirma-se por email (só os confirmados recebem o aviso), e no dia do lançamento o painel envia a todos,
// aos poucos, pela ordem da fila. Cada confirmado tem uma ligação para convidar colegas (/?colega=<código>): por cada
// colega que se inscreve por ela e confirma, passa LUGARES_POR_COLEGA lugares à frente na fila.
export const LUGARES_POR_COLEGA = 10;

// O pré-lançamento (preLancamento em lib/sites/modelo.js, que o cabeçalho das páginas também usa): continua a importar-se daqui
export { preLancamento };

// O preço de lançamento vale para os pedidos feitos nos diasPrecoLancamento dias a seguir à abertura (decidido a
// 30/10/2026, para haver pressa no lançamento). A abertura é dataDoLancamento, em config.json: o dia em que
// preLancamento passa a false. Sem a data, o preço ainda não tem fim. Devolve o último dia (AAAA-MM-DD) ou null.
// CONSULTORIO_DATA_DO_LANCAMENTO sobrepõe-se ao config.json, como CONSULTORIO_PRE_LANCAMENTO: serve para experimentar.
export function dataDoLancamento() {
  const data = String(process.env.CONSULTORIO_DATA_DO_LANCAMENTO ?? configPrincipal().dataDoLancamento ?? '');
  return /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : '';
}

export function fimDoPrecoDeLancamento() {
  const data = dataDoLancamento();
  return data ? somarDias(data, Number(configPrincipal().diasPrecoLancamento) || 30) : null;
}

export function precoDeLancamentoEmVigor(hoje = agoraEmLisboa().dia) {
  const fim = fimDoPrecoDeLancamento();
  return !fim || hoje <= fim;
}

// "4 de março"
const diaEMes = (dia) => diaPorExtenso(dia, { day: 'numeric', month: 'long' });

// A resposta das rotas fechadas até ao lançamento (os pedidos de site e a pré-visualização do /comecar)
export const aindaNaoAbrimos = () =>
  Response.json({ ok: false, erro: 'Ainda não abrimos. Inscreve-te na lista de lançamento, na página principal, e avisamos-te no dia.' }, { status: 409 });

// Os nomes das profissões da lista, para o painel (também as escondidas, de quem se inscreveu antes) e "outra"
export const profissoesDaLista = () => ({ ...Object.fromEntries(Object.entries(profissoes()).map(([valor, { nome }]) => [valor, nome])), outra: 'Outra' });
// As que o formulário oferece: só as visíveis e "outra", que mede a procura das restantes
export const profissoesParaEscolher = () => ({ ...Object.fromEntries(Object.entries(profissoesVisiveis()).map(([valor, { nome }]) => [valor, nome])), outra: 'Outra' });

// Valida a inscrição. Devolve { inscricao } ou { erro }.
export function normalizarInscricao(corpo) {
  const email = String(corpo?.email ?? '').trim().toLowerCase();
  const profissao = String(corpo?.profissao ?? '');
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'Escreve o teu email.' };
  if (!Object.hasOwn(profissoesParaEscolher(), profissao)) return { erro: 'Escolhe a tua profissão.' };
  if (![true, 'sim', 'on'].includes(corpo?.consentimento)) return { erro: 'Para te avisarmos, marca a caixa a aceitar o email do lançamento.' };
  return { inscricao: { email, profissao, origem: limparOrigem(corpo?.origem) || 'direto', clinica: [true, 'sim', 'on'].includes(corpo?.clinica) } };
}

const endereco = (origem) => urlPublico() || origem;

// Sem 0 e o, nem 1, l e i, como os códigos de convite dos clientes (lib/publico/convites.js)
const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';

// O código da ligação para convidar colegas, criado da primeira vez que é preciso
export function codigoDaLista(inscrito) {
  if (inscrito.codigo) return inscrito.codigo;
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    const codigo = Array.from({ length: 8 }, () => LETRAS[randomInt(LETRAS.length)]).join('');
    if (inscritoPorCodigo(codigo)) continue;
    try {
      const guardado = guardarCodigoDaLista(inscrito.id, codigo);
      if (guardado) return guardado;
    } catch {}
  }
  throw new Error('Não foi possível criar o código do convite.');
}

// Quem convidou, pelo código da ligação: só antes de abrir, e só quem já confirmou a inscrição
export function colegaQueConvida(codigo) {
  if (!preLancamento() || !/^[a-z0-9]{8}$/.test(String(codigo ?? ''))) return null;
  const inscrito = inscritoPorCodigo(codigo);
  return inscrito?.confirmadoEm ? inscrito : null;
}

// Quantos colegas trouxe cada inscrito (Map do id para o número): só os que confirmaram, e um colega com várias
// variantes do mesmo email conta uma vez
export function colegasConvidados(inscritos) {
  const emails = new Map();
  for (const inscrito of inscritos) {
    if (!inscrito.convidadoPor || !inscrito.confirmadoEm) continue;
    if (!emails.has(inscrito.convidadoPor)) emails.set(inscrito.convidadoPor, new Set());
    emails.get(inscrito.convidadoPor).add(inscrito.emailBase);
  }
  return new Map([...emails].map(([id, deles]) => [id, deles.size]));
}

/**
 * A fila do email do lançamento: os confirmados que ainda não o receberam. Cada um começa no lugar em que se inscreveu
 * e passa LUGARES_POR_COLEGA lugares à frente por cada colega que se inscreveu pela ligação dele e confirmou.
 * Devolve as inscrições por ordem, cada uma com { lugar, colegas }.
 */
export function filaDoLancamento() {
  const confirmados = confirmadosDaLista();
  const colegas = colegasConvidados(confirmados);
  const posicao = (inscrito) => inscrito.ordem - LUGARES_POR_COLEGA * inscrito.colegas;
  return confirmados
    .map((inscrito, ordem) => ({ ...inscrito, ordem, colegas: colegas.get(inscrito.id) ?? 0 }))
    .filter((inscrito) => !inscrito.avisadoEm)
    .sort((a, b) => posicao(a) - posicao(b) || a.id - b.id)
    .map(({ ordem, ...inscrito }, i) => ({ ...inscrito, lugar: i + 1 }));
}

// O email que confirma a inscrição
export function mensagemDeConfirmacao(token, origem) {
  const link = `${endereco(origem)}/lancamento/confirmar?t=${token}`;
  const paragrafos = [
    'Olá!',
    'Pediste para te avisarmos quando o Consultório Aberto abrir. Para confirmares, abre este link:',
    link,
    'Depois de confirmares, vês o teu lugar na fila e a tua ligação para convidares colegas e passares à frente. Guarda este email: o mesmo link mostra-te sempre o teu lugar.',
    'Se não foste tu, ignora este email: sem confirmação, não te inscrevemos.',
    'Consultório Aberto',
  ];
  const assunto = 'Confirma a tua inscrição no Consultório Aberto';
  return {
    assunto,
    texto: paragrafos.join('\n\n'),
    html: emailComMarca({
      assunto,
      resumo: 'Falta um toque para entrares na lista.',
      origem: endereco(origem),
      blocos: [
        'Olá!',
        'Pediste para te avisarmos quando o Consultório Aberto abrir. Para confirmares, toca no botão:',
        { botao: 'Confirmar a inscrição', url: link },
        paragrafos[3],
        { nota: paragrafos[4] },
      ],
    }),
  };
}

// A pergunta opcional depois de confirmar: o que mais tempo lhes tira no consultório. Serve para decidirmos o que fazer
// a seguir ao lançamento. A resposta fica à parte, sem o email (bd.js, responderNaLista).
export const DIFICULDADES = [
  { valor: 'marcacoes', nome: 'Marcar e remarcar consultas' },
  { valor: 'faltas', nome: 'Faltas e cancelamentos em cima da hora' },
  { valor: 'mensagens', nome: 'Responder a mensagens e chamadas' },
  { valor: 'pacientes', nome: 'Encontrar novos pacientes' },
  { valor: 'faturas', nome: 'Faturas e recibos' },
  { valor: 'contas', nome: 'Contas, IRS e Segurança Social' },
  { valor: 'papelada', nome: 'Consentimentos, RGPD e outros papéis' },
  { valor: 'registos', nome: 'Notas e registos das sessões' },
];
export const MAXIMO_DIFICULDADES = 3;

// Valida a resposta: só as opções que existem, sem repetir, até MAXIMO_DIFICULDADES, e o texto de "outra coisa".
// Devolve null se não escolheram nada.
export function normalizarResposta(escolhidas, outra) {
  const validas = [...new Set([escolhidas].flat().map(String))].filter((valor) => DIFICULDADES.some((opcao) => opcao.valor === valor)).slice(0, MAXIMO_DIFICULDADES);
  const texto = String(outra ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
  return validas.length || texto ? { dificuldades: validas, outra: texto } : null;
}

// Para o painel: quantas pessoas escolheram cada opção (das mais escolhidas para as menos) e o que escreveram
export function resumoDasRespostas(respostas) {
  const opcoes = DIFICULDADES.map((opcao) => ({ ...opcao, total: respostas.filter((resposta) => resposta.dificuldades.includes(opcao.valor)).length }))
    .filter((opcao) => opcao.total)
    .sort((a, b) => b.total - a.total);
  return { total: respostas.length, opcoes, outras: respostas.map((resposta) => resposta.outra).filter(Boolean) };
}

// A pergunta, na página de confirmação. Funciona sem JavaScript; com ele, não deixa marcar mais do que três.
function perguntaHtml(inscrito) {
  if (inscrito.respondeu) {
    return '<section class="pergunta" id="pergunta"><p class="pergunta__obrigado"><strong>Obrigado pela resposta.</strong> Vamos usá-la para decidir o que fazer a seguir.</p></section>';
  }
  const opcoes = DIFICULDADES.map(
    (opcao) => `<label class="pergunta__opcao"><input type="checkbox" name="dificuldade" value="${opcao.valor}"> ${escapar(opcao.nome)}</label>`,
  ).join('\n        ');
  return `<section class="pergunta" id="pergunta" aria-labelledby="t-pergunta">
    <h2 id="t-pergunta">Uma pergunta, se tiveres 10 segundos</h2>
    <p>O que te tira mais tempo no consultório? Escolhe até ${MAXIMO_DIFICULDADES}. Ajuda-nos a decidir o que fazer a seguir. A resposta fica guardada à parte, sem o teu email.</p>
    <form method="post" action="/api/lancamento/resposta" data-pergunta>
      <input type="hidden" name="t" value="${escapar(inscrito.token)}">
      <fieldset class="pergunta__opcoes">
        <legend class="escondido">O que te tira mais tempo no consultório</legend>
        ${opcoes}
      </fieldset>
      <label class="pergunta__outra-rotulo" for="pergunta-outra">Outra coisa <span>(opcional)</span></label>
      <input class="pergunta__outra" id="pergunta-outra" name="outra" type="text" maxlength="200">
      <button class="botao botao--primario" type="submit">Enviar a resposta</button>
    </form>
    <script>
    (() => {
      const formulario = document.querySelector('[data-pergunta]');
      const caixas = [...formulario.querySelectorAll('input[type="checkbox"]')];
      const limitar = () => {
        const cheias = caixas.filter((caixa) => caixa.checked).length >= ${MAXIMO_DIFICULDADES};
        for (const caixa of caixas) caixa.disabled = cheias && !caixa.checked;
      };
      formulario.addEventListener('change', limitar);
    })();
    </script>
  </section>`;
}

// O pedido para entrar no piloto (lib/publico/piloto.js, pago a preço de fundador), na página de confirmação: para as
// profissões que fazemos (não para "outra"), e sem JavaScript. A caixa
// é o consentimento para o email do convite, porque a inscrição na lista só promete o email do lançamento.
function pilotoHtml(inscrito) {
  if (!Object.hasOwn(profissoesVisiveis(), inscrito.profissao)) return '';
  if (inscrito.pilotoEm) {
    return '<section class="pergunta" id="piloto"><p class="pergunta__obrigado"><strong>Pediste para entrar no piloto.</strong> Se fores um dos escolhidos, recebes o convite por email.</p></section>';
  }
  const config = configPrincipal();
  return `<section class="pergunta" id="piloto" aria-labelledby="t-piloto">
    <h2 id="t-piloto">Queres entrar no piloto?</h2>
    <p>Antes de abrirmos, vamos fazer o site a 5 psicólogos da lista, em troca da opinião sincera deles. É a preço de fundador, ${escapar(config.precoFundador)}&nbsp;€ de entrada e ${escapar(config.anuidadeFundador)}&nbsp;€ por ano, e só se paga depois de aprovar o site.</p>
    <form method="post" action="/api/lancamento/piloto">
      <input type="hidden" name="t" value="${escapar(inscrito.token)}">
      <label class="pergunta__opcao"><input type="checkbox" name="piloto" value="sim" required> Quero ser convidado. Aceito receber um email com o convite, se for um dos escolhidos.</label>
      <button class="botao botao--primario" type="submit">Quero entrar no piloto</button>
    </form>
  </section>`;
}

// O que segue com a ligação de convite, no WhatsApp, por email ou pela partilha do telemóvel
const mensagemDoConvite = (ligacao) =>
  `Conheces o Consultório Aberto? São sites para psicólogos, prontos em até 3 dias úteis, e abre em breve. Se te inscreveres na lista por esta ligação, passo à frente na fila: ${ligacao}`;

/**
 * A página de confirmação (o link do email), para quem está na lista: o lugar na fila e a ligação para convidar colegas,
 * com os botões de copiar e de partilhar. Depois de abrir, ou depois do aviso, fica só o agradecimento.
 */
export function mensagemDaFila(inscrito, origem) {
  const naFila = preLancamento() && filaDoLancamento().find((outro) => outro.id === inscrito.id);
  if (!naFila) {
    return '<p>Obrigado! Avisamos-te por email no dia em que o Consultório Aberto abrir. Em cada email há uma ligação para saíres da lista, se mudares de ideias.</p><p><a class="botao botao--primario" href="/exemplo">Ver o site de exemplo</a></p>';
  }
  const ligacao = `${endereco(origem)}/?colega=${codigoDaLista(inscrito)}`;
  const mensagem = mensagemDoConvite(ligacao);
  const colegas =
    naFila.colegas === 0
      ? 'Ainda ninguém se inscreveu pela tua ligação.'
      : naFila.colegas === 1
        ? 'Já entrou 1 colega pela tua ligação.'
        : `Já entraram ${naFila.colegas} colegas pela tua ligação.`;
  const assunto = 'Sites para profissionais de saúde: o Consultório Aberto';
  return `<p class="fila__lugar">Estás em <strong>${naFila.lugar}.º lugar</strong> na fila.</p>
    <p>No dia do lançamento, o email sai pela ordem da fila: quem está à frente pode começar primeiro. Em cada email há uma ligação para saíres da lista, se mudares de ideias.</p>
    <h2>Passa à frente</h2>
    <p>Por cada colega que se inscrever pela tua ligação e confirmar, passas ${LUGARES_POR_COLEGA} lugares à frente. ${colegas}</p>
    <div class="fila__partilha">
      <input class="fila__ligacao" id="fila-ligacao" type="text" readonly value="${escapar(ligacao)}" aria-label="A tua ligação para convidar colegas">
      <button class="botao botao--primario" type="button" data-copiar="fila-ligacao">Copiar</button>
    </div>
    <p class="fila__botoes">
      <button class="botao botao--contorno" type="button" data-partilhar hidden>Partilhar</button>
      <a class="botao botao--contorno" href="https://wa.me/?text=${encodeURIComponent(mensagem)}" rel="noopener">WhatsApp</a>
      <a class="botao botao--contorno" href="mailto:?subject=${encodeURIComponent(assunto)}&amp;body=${encodeURIComponent(mensagem)}">Email</a>
    </p>
    <p class="fila__nota">Para voltares a ver o teu lugar, abre outra vez o link do email de confirmação.</p>
    ${perguntaHtml(inscrito)}
    ${pilotoHtml(inscrito)}
    <script>
    (() => {
      const mensagem = ${JSON.stringify(mensagem).replace(/</g, '\\u003c')};
      const copiar = document.querySelector('[data-copiar]');
      copiar.addEventListener('click', async () => {
        const campo = document.getElementById(copiar.dataset.copiar);
        try {
          await navigator.clipboard.writeText(campo.value);
        } catch {
          campo.select();
          document.execCommand('copy');
        }
        copiar.textContent = 'Copiada';
      });
      // A partilha do telemóvel (WhatsApp, Instagram, mensagens…), onde existir
      const partilhar = document.querySelector('[data-partilhar]');
      if (navigator.share) {
        partilhar.hidden = false;
        partilhar.addEventListener('click', () => navigator.share({ text: mensagem }).catch(() => {}));
      }
    })();
    </script>`;
}

// A faixa no topo da página principal, para quem chega pela ligação de um colega da lista ({{{conviteHtml}}})
export const colegaHtml = (inscrito) =>
  inscrito ? '<div class="convite"><p class="contentor convite__texto"><strong>Um colega convidou-te.</strong> Inscreve-te na lista e sabe primeiro quando abrirmos.</p></div>' : '';

// O preço de lançamento e até quando vale, para os emails da lista
function frasePrecoDeLancamento() {
  const config = configPrincipal();
  const fim = fimDoPrecoDeLancamento();
  const ate = fim ? `se pedires o site até ${diaEMes(fim)}` : `se pedires o site nos ${config.diasPrecoLancamento} dias a seguir à abertura`;
  return `Por estares na lista, tens o preço de lançamento: ${config.precoLancamento} € de entrada, com o primeiro ano, e ${config.anuidadeLancamento} € por ano nas duas primeiras renovações, ${ate}. Pede-o com o email com que te inscreveste.`;
}

// A mensagem do lançamento que o painel sugere. A ligação leva ?de=lista, para o painel contar quem chega por ela.
export const mensagemSugerida = (origem = '') => ({
  assunto: 'O Consultório Aberto já abriu',
  texto: [
    'Olá!',
    'Inscreveste-te para saber quando o Consultório Aberto abria. Já abriu: respondes a umas perguntas, vês o teu site a nascer e em até 3 dias úteis fica no ar.',
    frasePrecoDeLancamento(),
    `Começa aqui: ${endereco(origem)}/comecar?de=lista`,
    'Até já,\nConsultório Aberto',
  ].join('\n\n'),
});

/**
 * Os lembretes depois do email do lançamento, só para quem o recebeu e ainda não pediu o site (com o mesmo email):
 * 1, uns 10 dias depois de abrir; 2, uns 3 dias antes do fim do preço de lançamento. Cada um vai uma vez a cada pessoa.
 * As ligações levam a sua origem, para o painel mostrar quantos pedidos trouxe cada um.
 */
export const LEMBRETES = {
  1: { nome: 'Lembrete', quando: 'Uns 10 dias depois de abrir.', origem: 'lista-lembrete' },
  2: { nome: 'Os últimos dias do preço de lançamento', quando: 'Uns 3 dias antes do fim do preço de lançamento.', origem: 'lista-ultimos-dias' },
};

export function lembreteSugerido(etapa, origem = '') {
  const config = configPrincipal();
  const fim = fimDoPrecoDeLancamento();
  const comecar = `${endereco(origem)}/comecar?de=${LEMBRETES[etapa].origem}`;
  const fecho = [`Se tiveres alguma dúvida, escreve-nos para ${config.email}.`, 'Até já,\nConsultório Aberto'];
  if (Number(etapa) === 1) {
    return {
      assunto: 'Ainda vais a tempo do preço de lançamento',
      texto: [
        'Olá!',
        'Há uns dias avisámos-te de que o Consultório Aberto abriu. Se ainda não fizeste o teu site, vais a tempo.',
        frasePrecoDeLancamento(),
        `Leva uns 3 minutos e vês o site a nascer enquanto respondes. Antes de pagar, vês o site pronto: ${comecar}`,
        ...fecho,
      ].join('\n\n'),
    };
  }
  return {
    assunto: fim ? `O preço de lançamento acaba a ${diaEMes(fim)}` : 'Os últimos dias do preço de lançamento',
    texto: [
      'Olá!',
      `O preço de lançamento acaba ${fim ? `a ${diaEMes(fim)}` : 'daqui a uns dias'}. Depois, o site passa a custar ${config.preco} € de entrada e ${config.anuidade} € por ano.`,
      `Para ficares com os ${config.precoLancamento} € e os ${config.anuidadeLancamento} € por ano nas duas primeiras renovações, pede o site com o email com que te inscreveste: ${comecar}`,
      ...fecho,
    ].join('\n\n'),
  };
}

// Quem recebe o lembrete desta etapa: quem recebeu o email do lançamento, ainda não recebeu este e ainda não pediu o site
export function porLembrar(etapa) {
  const clientes = emailsBaseDosClientes();
  return confirmadosDaLista().filter((inscrito) => inscrito.avisadoEm && inscrito.lembretes < Number(etapa) && !clientes.has(inscrito.emailBase));
}

// O email do lançamento para uma pessoa da lista, com o rodapé e a ligação para sair
export function mensagemDeLancamento({ assunto, texto }, inscrito, origem = '') {
  const sair = `${endereco(origem)}/lancamento/sair?t=${inscrito.token}`;
  const rodape = `Recebes este email porque te inscreveste na lista de lançamento do Consultório Aberto. Para saíres da lista: ${sair}`;
  const html = emailComMarca({
    assunto,
    origem: endereco(origem),
    blocos: texto.split(/\n{2,}/),
    rodape: 'Recebes este email porque te inscreveste na lista de lançamento do Consultório Aberto.',
    sair: { texto: 'Sair da lista', url: sair },
  });
  return { assunto, texto: `${texto}\n\n--\n${rodape}`, html, sair: `${endereco(origem)}/api/lancamento/sair?t=${inscrito.token}` };
}

// Quantos emails do lançamento podem sair em 24 horas: o limite do plano do serviço de email (EMAIL_MAXIMO_POR_DIA)
export const maximoPorDia = () => Number(process.env.EMAIL_MAXIMO_POR_DIA) || 250;

// Quem ainda tem de receber o envio que está a meio: o email do lançamento (pela ordem da fila) ou um lembrete
const porEnviar = (envio) => (envio?.etapa ? porLembrar(envio.etapa) : filaDoLancamento());

/**
 * Envia o email do lançamento (ou o lembrete que estiver a meio) a quem ainda não o recebeu, sem passar o limite de
 * 24 horas, que conta os dois. O resto sai nas voltas seguintes das tarefas (de hora a hora), ou quando carregares
 * outra vez no painel. Devolve { enviados, faltam }. Um envio de cada vez: o painel e as tarefas não se atropelam.
 */
export async function enviarLote(origem = '') {
  const envio = envioLancamento();
  if (!envio || globalThis.__envioLancamento) return { enviados: 0, faltam: envio ? porEnviar(envio).length : contarPorAvisar() };
  globalThis.__envioLancamento = true;
  let enviados = 0;
  try {
    const cabem = maximoPorDia() - enviadosDaListaDesde(new Date(Date.now() - 86_400_000).toISOString());
    for (const inscrito of porEnviar(envio).slice(0, Math.max(0, cabem))) {
      // Se o serviço de email falhar, para aqui: a próxima volta tenta outra vez
      if (!(await enviarEmail({ para: inscrito.email, ...mensagemDeLancamento(envio, inscrito, origem) }))) break;
      if (envio.etapa) marcarLembrado(inscrito.id, envio.etapa);
      else marcarAvisado(inscrito.id);
      enviados++;
    }
  } finally {
    globalThis.__envioLancamento = false;
  }
  const faltam = porEnviar(envio).length;
  if (!faltam) acabarEnvioLancamento();
  return { enviados, faltam };
}

/**
 * Os textos e os botões da página principal que mudam no pré-lançamento, e a secção da lista ({{{listaLancamentoHtml}}}).
 * Antes de abrir, os botões que levavam ao /comecar levam à lista, e as ligações para o diretório saem.
 * de: a origem da visita (lib/numeros/origens.js), que vai com a inscrição. colega: o código da ligação do colega que convidou.
 */
// "119" passa a "9,92": a anuidade dividida pelos meses
const porMes = (anuidade) => new Intl.NumberFormat('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(anuidade) / 12);

// O cartão do preço e a linha "Quanto custa" da comparação. Antes de abrir, mostram o preço de lançamento, que é de
// quem está na lista e pede o site nos dias a seguir à abertura (fimDoPrecoDeLancamento), e vale nas duas primeiras
// renovações (lib/pagamentos/fundadores.js); depois, o preço normal.
function precosDaPaginaPrincipal(antesDeAbrir) {
  const config = configPrincipal();
  if (antesDeAbrir) {
    return {
      precoEtiqueta: 'Preço de lançamento, para quem está na lista',
      precoValor: config.precoLancamento,
      precoAnualTexto: `E depois ${config.anuidadeLancamento}\u00a0€ por ano nas duas primeiras renovações, se pedires o site nos ${config.diasPrecoLancamento} dias a seguir à abertura. Depois, o preço normal é ${config.preco}\u00a0€ e ${config.anuidade}\u00a0€ por ano.`,
      precoComparar: `${config.precoLancamento}\u00a0€, com o primeiro ano (preço de lançamento)`,
      clinicaLigacao: '#lista',
      clinicaBotao: 'Avisa-me no lançamento',
    };
  }
  return {
    precoEtiqueta: 'Um profissional',
    precoValor: config.preco,
    precoAnualTexto: `E depois ${config.anuidade}\u00a0€ por ano, o que dá ${porMes(config.anuidade)}\u00a0€ por mês.`,
    precoComparar: `${config.preco}\u00a0€, com o primeiro ano`,
    clinicaLigacao: '/comecar?para=clinica',
    clinicaBotao: 'Pedir o site da clínica',
  };
}

// A coluna "Para pacientes" do rodapé, depois de abrir: só os diretórios abertos (lib/publico/diretorio.js, diretorioAberto).
// Sem nenhum aberto, não há coluna: uma página de procura quase vazia parecia abandonada.
function rodapeParaPacientes() {
  const abertos = diretorios().filter(({ profissao }) => diretorioAberto(profissao));
  if (!abertos.length) return '';
  return `<nav class="rodape__coluna" aria-label="Para pacientes">\n      <p>Para pacientes</p>${abertos
    .map(({ caminho, um }) => `\n      <a href="${caminho}">Encontrar um ${um}</a>`)
    .join('')}\n    </nav>`;
}

export function valoresDaPaginaPrincipal(de, colega = '') {
  if (!preLancamento()) {
    return {
      ...precosDaPaginaPrincipal(false),
      seloTexto: 'Sites prontos em 3 dias úteis',
      topoLigacao: '/comecar',
      topoBotao: 'Experimentar grátis',
      principalLigacao: '/comecar',
      principalBotao: 'Vê o teu site em 3 minutos',
      secundarioLigacao: '/exemplo',
      secundarioBotao: 'Ver um site de exemplo',
      chamadaTituloHtml: 'Abre o teu consultório <em>esta semana</em>.',
      chamadaTexto: 'Grátis para experimentar. Vês o site pronto antes de pagar.',
      chamadaLigacao: '/comecar',
      chamadaBotao: 'Vê o teu site em 3 minutos',
      // Um diretório por profissão (lib/publico/diretorio.js): só os abertos (com profissionais suficientes) levam ligação
      diretorioHtml: `diretório da tua profissão (${diretorios()
        .map(({ profissao, caminho, varios }) => (diretorioAberto(profissao) ? `<a href="${caminho}">${varios}</a>` : varios))
        .join(', ')})`,
      rodapePacientesHtml: rodapeParaPacientes(),
      listaLancamentoHtml: '',
    };
  }
  return {
    ...precosDaPaginaPrincipal(true),
    seloTexto: 'Abrimos em breve · Sites em 3 dias úteis',
    topoLigacao: '#lista',
    topoBotao: 'Avisa-me',
    principalLigacao: '#lista',
    principalBotao: 'Avisa-me no lançamento',
    // Antes de abrir, o /comecar dá para experimentar (o último passo inscreve na lista)
    secundarioLigacao: '/comecar',
    secundarioBotao: 'Experimenta: vê o teu site a nascer',
    chamadaTituloHtml: 'Sê dos primeiros a <em>abrir o consultório</em>.',
    chamadaTexto: 'Inscreve-te na lista e avisamos-te no dia em que abrirmos.',
    chamadaLigacao: '#lista',
    chamadaBotao: 'Avisa-me no lançamento',
    diretorioHtml: 'diretório da tua profissão',
    rodapePacientesHtml: '',
    listaLancamentoHtml: `<section class="seccao seccao--linho" id="lista" aria-labelledby="t-lista">
    <div class="contentor lista">
      <div class="lista__texto">
        <p class="sobretitulo">Abrimos em breve</p>
        <h2 id="t-lista">Queres saber <em>primeiro</em>?</h2>
        <p>Deixa o teu email e avisamos-te no dia em que abrirmos. É só esse email: nada de newsletters.</p>
        <p>O email do lançamento sai pela ordem da lista. Depois de confirmares, tens uma ligação tua para convidar colegas e passar à frente.</p>
        <p>Entretanto, experimenta: <a href="/comecar">responde às perguntas e vê o teu site a nascer</a>. Ou vê <a href="/exemplo">o site de exemplo</a>.</p>
      </div>
      ${formularioDaLista({ de, colega })}
    </div>
  </section>`,
  };
}

// No bilhete da página do pré-lançamento (pre-lancamento.html): quantos psicólogos confirmados já estão na lista, só a
// partir de MINIMO_NA_CONTAGEM (um número pequeno afastava em vez de convencer). A campanha é para psicólogos (pesquisa/17).
export const MINIMO_NA_CONTAGEM = 20;
export function contagemDaListaHtml() {
  const psicologos = confirmadosDaLista().filter((inscrito) => inscrito.profissao === 'psicologia').length;
  return psicologos >= MINIMO_NA_CONTAGEM ? `<p class="bilhete__contagem"><b>${psicologos}</b> psicólogos já estão na fila</p>` : '';
}

/**
 * O formulário da lista de lançamento (na página principal e na das clínicas): o email, a profissão, se é para uma
 * clínica e o consentimento. de: a origem da visita; colega: o código de quem convidou; clinica: a caixa já marcada.
 */
// profissao: a profissão já sabida (no pré-lançamento, a página principal é só para psicólogos: pesquisa/17), que vai
// escondida em vez de se perguntar
export function formularioDaLista({ de = '', colega = '', clinica = false, profissao = '' } = {}) {
  const opcoes = Object.entries(profissoesParaEscolher())
    .map(([valor, nome]) => `<option value="${escapar(valor)}">${escapar(nome)}</option>`)
    .join('');
  const campoDaProfissao = profissao
    ? `<input type="hidden" name="profissao" value="${escapar(profissao)}">`
    : `<label for="lista-profissao">${clinica ? 'A profissão principal da clínica' : 'A tua profissão'}</label>
        <select id="lista-profissao" name="profissao" required><option value="">Escolhe</option>${opcoes}</select>`;
  return `<form class="lista__formulario" method="post" action="/api/lancamento">
        <input type="hidden" name="origem" value="${escapar(de)}">${colega ? `\n        <input type="hidden" name="colega" value="${escapar(colega)}">` : ''}
        <p class="lista__isco" aria-hidden="true"><label>Empresa <input name="empresa" tabindex="-1" autocomplete="off"></label></p>
        <label for="lista-email">${clinica ? 'O email da clínica' : 'O teu email'}</label>
        <input id="lista-email" name="email" type="email" autocomplete="email" maxlength="200" required>
        ${campoDaProfissao}
        <label class="lista__consentimento lista__clinica"><input type="checkbox" name="clinica" value="sim"${clinica ? ' checked' : ''}> <span>É para uma clínica, com uma equipa</span></label>
        <label class="lista__consentimento"><input type="checkbox" name="consentimento" value="sim" required> <span>Aceito receber um email quando o Consultório Aberto abrir. Posso sair da lista quando quiser (<a href="/privacidade">aviso de privacidade</a>).</span></label>
        <button class="botao botao--primario" type="submit">Avisa-me no lançamento</button>
      </form>`;
}
