import { acabarEnvioLancamento, avisadosDesde, contarPorAvisar, envioLancamento, marcarAvisado, porAvisar } from './bd';
import { limparOrigem } from './campanhas';
import { urlPublico } from './caminhos';
import { enviarEmail } from './email';
import { configPrincipal, escapar, profissoes } from './modelo';

// A lista de lançamento: antes de abrir, a página principal recolhe os emails de quem quer ser avisado.
// A inscrição confirma-se por email (só os confirmados recebem o aviso), e no dia do lançamento o painel envia a todos.

// Em pré-lançamento (preLancamento em config.json), está fechado tudo o que pressupõe o serviço aberto: o /comecar
// (e os pedidos), o diretório de psicólogos e os botões que levavam lá. A página principal mostra a lista.
// CONSULTORIO_PRE_LANCAMENTO (sim ou nao) sobrepõe-se ao config.json: serve para experimentar os dois modos.
export function preLancamento() {
  const ambiente = process.env.CONSULTORIO_PRE_LANCAMENTO;
  return ambiente ? ambiente === 'sim' : Boolean(configPrincipal().preLancamento);
}

// A resposta das rotas fechadas até ao lançamento (os pedidos de site e a pré-visualização do /comecar)
export const aindaNaoAbrimos = () =>
  Response.json({ ok: false, erro: 'Ainda não abrimos. Inscreve-te na lista de lançamento, na página principal, e avisamos-te no dia.' }, { status: 409 });

// As profissões do formulário: as dos sites e "outra", para medir a procura antes de abrir cada uma
export const profissoesDaLista = () => ({ ...Object.fromEntries(Object.entries(profissoes()).map(([valor, { nome }]) => [valor, nome])), outra: 'Outra' });

// Valida a inscrição. Devolve { inscricao } ou { erro }.
export function normalizarInscricao(corpo) {
  const email = String(corpo?.email ?? '').trim().toLowerCase();
  const profissao = String(corpo?.profissao ?? '');
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'Escreve o teu email.' };
  if (!Object.hasOwn(profissoesDaLista(), profissao)) return { erro: 'Escolhe a tua profissão.' };
  if (![true, 'sim', 'on'].includes(corpo?.consentimento)) return { erro: 'Para te avisarmos, marca a caixa a aceitar o email do lançamento.' };
  return { inscricao: { email, profissao, origem: limparOrigem(corpo?.origem) || 'direto' } };
}

const endereco = (origem) => urlPublico() || origem;

// O email que confirma a inscrição
export function mensagemDeConfirmacao(token, origem) {
  const link = `${endereco(origem)}/lancamento/confirmar?t=${token}`;
  const paragrafos = [
    'Olá!',
    'Pediste para te avisarmos quando o Consultório Aberto abrir. Para confirmares, abre este link:',
    link,
    'Se não foste tu, ignora este email: sem confirmação, não te inscrevemos.',
    'Consultório Aberto',
  ];
  return {
    assunto: 'Confirma a tua inscrição no Consultório Aberto',
    texto: paragrafos.join('\n\n'),
    html: paragrafos.map((paragrafo) => (paragrafo === link ? `<p><a href="${escapar(link)}">Confirmar a inscrição</a></p>` : `<p>${escapar(paragrafo)}</p>`)).join('\n'),
  };
}

// A mensagem do lançamento que o painel sugere. A ligação leva ?de=lista, para o painel contar quem chega por ela.
export const mensagemSugerida = (origem = '') => ({
  assunto: 'O Consultório Aberto já abriu',
  texto: [
    'Olá!',
    'Inscreveste-te para saber quando o Consultório Aberto abria. Já abriu: respondes a umas perguntas, vês o teu site a nascer e em 48 horas fica no ar.',
    `Começa aqui: ${endereco(origem)}/comecar?de=lista`,
    'Até já,\nConsultório Aberto',
  ].join('\n\n'),
});

// O email do lançamento para uma pessoa da lista, com o rodapé e a ligação para sair
export function mensagemDeLancamento({ assunto, texto }, inscrito, origem = '') {
  const sair = `${endereco(origem)}/lancamento/sair?t=${inscrito.token}`;
  const rodape = `Recebes este email porque te inscreveste na lista de lançamento do Consultório Aberto. Para saíres da lista: ${sair}`;
  const html = [
    ...texto.split(/\n{2,}/).map((paragrafo) => `<p>${escapar(paragrafo).replace(/\n/g, '<br>').replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>')}</p>`),
    `<p style="color:#666;font-size:13px">Recebes este email porque te inscreveste na lista de lançamento do Consultório Aberto. <a href="${escapar(sair)}">Sair da lista</a></p>`,
  ].join('\n');
  return { assunto, texto: `${texto}\n\n--\n${rodape}`, html, sair: `${endereco(origem)}/api/lancamento/sair?t=${inscrito.token}` };
}

// Quantos emails do lançamento podem sair em 24 horas: o limite do plano do serviço de email (EMAIL_MAXIMO_POR_DIA)
export const maximoPorDia = () => Number(process.env.EMAIL_MAXIMO_POR_DIA) || 250;

/**
 * Envia o email do lançamento a quem ainda não o recebeu, sem passar o limite de 24 horas do serviço de email.
 * O resto sai nas voltas seguintes das tarefas (de hora a hora), ou quando carregares outra vez no painel.
 * Devolve { enviados, faltam }. Um envio de cada vez: o painel e as tarefas não se atropelam.
 */
export async function enviarLote(origem = '') {
  const envio = envioLancamento();
  if (!envio || globalThis.__envioLancamento) return { enviados: 0, faltam: contarPorAvisar() };
  globalThis.__envioLancamento = true;
  let enviados = 0;
  try {
    const cabem = maximoPorDia() - avisadosDesde(new Date(Date.now() - 86_400_000).toISOString());
    for (const inscrito of porAvisar(cabem)) {
      // Se o serviço de email falhar, para aqui: a próxima volta tenta outra vez
      if (!(await enviarEmail({ para: inscrito.email, ...mensagemDeLancamento(envio, inscrito, origem) }))) break;
      marcarAvisado(inscrito.id);
      enviados++;
    }
  } finally {
    globalThis.__envioLancamento = false;
  }
  const faltam = contarPorAvisar();
  if (!faltam) acabarEnvioLancamento();
  return { enviados, faltam };
}

/**
 * Os textos e os botões da página principal que mudam no pré-lançamento, e a secção da lista ({{{listaLancamentoHtml}}}).
 * Antes de abrir, os botões que levavam ao /comecar levam à lista, e as ligações para o diretório saem.
 * de: a origem da visita (lib/origens.js), que vai com a inscrição.
 */
export function valoresDaPaginaPrincipal(de) {
  if (!preLancamento()) {
    return {
      seloTexto: 'Sites para psicólogos, prontos em 48 horas',
      topoLigacao: '/comecar',
      topoBotao: 'Experimentar grátis',
      principalLigacao: '/comecar',
      principalBotao: 'Vê o teu site em 3 minutos',
      chamadaTituloHtml: 'Abre o teu consultório <em>esta semana</em>.',
      chamadaTexto: 'Grátis para experimentar. Só pagas se aprovares o site.',
      chamadaLigacao: '/comecar',
      chamadaBotao: 'Vê o teu site em 3 minutos',
      diretorioHtml: '<a href="/psicologos">diretório do Consultório Aberto</a>',
      rodapePacientesHtml:
        '<nav class="rodape__coluna" aria-label="Para pacientes">\n      <p>Para pacientes</p>\n      <a href="/psicologos">Encontrar um psicólogo</a>\n    </nav>',
      listaLancamentoHtml: '',
    };
  }
  const opcoes = Object.entries(profissoesDaLista())
    .map(([valor, nome]) => `<option value="${escapar(valor)}">${escapar(nome)}</option>`)
    .join('');
  return {
    seloTexto: 'Abrimos em breve · Sites para psicólogos',
    topoLigacao: '#lista',
    topoBotao: 'Avisa-me',
    principalLigacao: '#lista',
    principalBotao: 'Avisa-me no lançamento',
    chamadaTituloHtml: 'Sê dos primeiros a <em>abrir o consultório</em>.',
    chamadaTexto: 'Inscreve-te na lista e avisamos-te no dia em que abrirmos.',
    chamadaLigacao: '#lista',
    chamadaBotao: 'Avisa-me no lançamento',
    diretorioHtml: 'diretório do Consultório Aberto',
    rodapePacientesHtml: '',
    listaLancamentoHtml: `<section class="seccao seccao--linho" id="lista" aria-labelledby="t-lista">
    <div class="contentor lista">
      <div class="lista__texto">
        <p class="sobretitulo">Abrimos em breve</p>
        <h2 id="t-lista">Queres saber <em>primeiro</em>?</h2>
        <p>Deixa o teu email e avisamos-te no dia em que abrirmos. É só esse email: nada de newsletters.</p>
        <p>Entretanto, vê como fica um site feito por nós: <a href="/exemplo">o site de exemplo</a>.</p>
      </div>
      <form class="lista__formulario" method="post" action="/api/lancamento">
        <input type="hidden" name="origem" value="${escapar(de)}">
        <p class="lista__isco" aria-hidden="true"><label>Empresa <input name="empresa" tabindex="-1" autocomplete="off"></label></p>
        <label for="lista-email">O teu email</label>
        <input id="lista-email" name="email" type="email" autocomplete="email" maxlength="200" required>
        <label for="lista-profissao">A tua profissão</label>
        <select id="lista-profissao" name="profissao" required>${opcoes}</select>
        <label class="lista__consentimento"><input type="checkbox" name="consentimento" value="sim" required> <span>Aceito receber um email quando o Consultório Aberto abrir. Posso sair da lista quando quiser (<a href="/privacidade">aviso de privacidade</a>).</span></label>
        <button class="botao botao--primario" type="submit">Avisa-me no lançamento</button>
      </form>
    </div>
  </section>`,
  };
}
