// O guia «Abrir consultório de psicologia» por email: 5 emails, um por dia, para quem os pede de propósito no fim da
// lista do guia (modelos/guias/abrir-consultorio-de-psicologia.html, <!-- curso-por-email -->). É outro consentimento,
// à parte da lista de lançamento: confirma-se por email (como a lista), e cada email tem a ligação para sair. O
// primeiro sai logo a seguir à confirmação; os outros, pelas tarefas de hora a hora (lib/base/tarefas.js), um por dia.
// Os textos seguem o guia (e marketing/emails/abrir-consultorio.md, onde se reveem).
import { apagarCursoAntigo, cursoPorEnviar, marcarCursoEnviado } from '../base/bd';
import { enviarEmail } from '../base/email';
import { emailComMarca } from '../base/emailHtml';
import { urlPublico } from '../base/caminhos';
import { limparOrigem } from '../numeros/campanhas';
import { escapar } from '../sites/modelo';
import { maximoPorDia, preLancamento } from './lancamento';

export const GUIA_DO_CURSO = 'abrir-consultorio-de-psicologia';
const endereco = (origem) => urlPublico() || origem;
// As ligações dos emails levam ?de=curso-email, para se ver no painel quem chegou por aqui
const ligacao = (origem, caminho) => {
  const [semAncora, ancora = ''] = caminho.split('#');
  return `${endereco(origem)}${semAncora}${semAncora.includes('?') ? '&' : '?'}de=curso-email${ancora ? `#${ancora}` : ''}`;
};
const guia = (origem, seccao = '') => ligacao(origem, `/guias/${GUIA_DO_CURSO}${seccao ? `#${seccao}` : ''}`);

// Os 5 emails. blocos: parágrafos, ou { botao, url } e { nota } (lib/base/emailHtml.js)
export const EMAILS_DO_CURSO = [
  {
    assunto: 'Abrir consultório: o primeiro passo',
    resumo: 'Hoje: abrir atividade nas Finanças.',
    blocos: (origem) => [
      'Olá!',
      'Durante cinco dias, recebes um email por dia com uma parte da lista do que tratar para abrir consultório de psicologia.',
      'Hoje, o primeiro passo: abrir atividade nas Finanças, antes da primeira consulta paga. Faz-se no Portal das Finanças, com a declaração de início de atividade, e é grátis. O código da atividade é o 1010 (Psicólogos). As consultas de psicologia estão isentas de IVA, e por cada consulta paga passas uma fatura-recibo.',
      'Se tens salário noutro sítio, podes abrir atividade na mesma.',
      { botao: 'Ver a lista inteira', url: guia(origem, '1-abrir-atividade-nas-financas') },
      'Até amanhã,\nConsultório Aberto',
    ],
  },
  {
    assunto: 'A Segurança Social no primeiro ano',
    resumo: 'Hoje: o que pagas à Segurança Social.',
    blocos: (origem) => [
      'Olá!',
      'Hoje, a Segurança Social. Não tens de te inscrever à parte: as Finanças avisam-na quando abres atividade.',
      'Se é a primeira vez que trabalhas por conta própria, não pagas nos primeiros 12 meses. Depois, pagas 21,4% sobre 70% do que recebes, com base numa declaração de três em três meses. Se também tens um salário, muitas vezes pagas pouco ou nada.',
      'Quanto fica para ti de cada consulta, com a Segurança Social e o IRS, está neste guia:',
      { botao: 'Quanto cobrar por uma consulta', url: ligacao(origem, '/guias/quanto-cobrar-por-consulta-de-psicologia') },
      'Até amanhã,\nConsultório Aberto',
    ],
  },
  {
    assunto: 'O registo na ERS e o Livro de Reclamações',
    resumo: 'Hoje: duas obrigações, as duas antes de começares.',
    blocos: (origem) => [
      'Olá!',
      'Hoje, duas obrigações de quem dá consultas, as duas antes de começares.',
      'O registo na ERS. Os gabinetes de psicologia registam-se na Entidade Reguladora da Saúde, online. Também quem só dá consultas online, e quem arrenda uma sala e passa as faturas em seu nome. Custa 1000 € de registo e 500 € por ano. Baixa para 200 € e 25 € se trabalhas sozinho, em espaço próprio, menos de 28 horas por semana e também prestas cuidados de saúde noutra instituição ou tens reforma.',
      'O Livro de Reclamações. Regista-te na plataforma eletrónica (livroreclamacoes.pt), que é grátis, e põe a ligação no teu site, à vista. Com consultório físico, precisas também do livro em papel.',
      { botao: 'Ver os pormenores', url: guia(origem, '3-o-registo-na-ers') },
      'Até amanhã,\nConsultório Aberto',
    ],
  },
  {
    assunto: 'O seguro e os papéis para os pacientes',
    resumo: 'Hoje: o que te protege a ti e aos teus pacientes.',
    blocos: (origem) => [
      'Olá!',
      'Hoje, o que te protege a ti e aos teus pacientes.',
      'O seguro de responsabilidade civil. A Ordem tem um seguro coletivo para os membros: confirma na Ordem o que cobre hoje e se o capital chega para o teu caso.',
      'Os documentos para os pacientes, antes da primeira consulta: o consentimento informado, que o Código Deontológico pede; o aviso de privacidade; e o registo das atividades de tratamento, que o RGPD pede.',
      'Temos um modelo grátis de consentimento informado, para preencher e imprimir:',
      { botao: 'O consentimento informado grátis', url: ligacao(origem, '/consentimento-informado') },
      'Até amanhã,\nConsultório Aberto',
    ],
  },
  {
    assunto: 'O preço e o site',
    resumo: 'O último passo: pores o preço e fazeres com que te encontrem.',
    blocos: (origem) => [
      'Olá!',
      'O último passo: pores o preço e fazeres com que te encontrem.',
      `O preço. Antes de olhares para o preço dos colegas, faz a tua conta: de cada consulta saem a Segurança Social, o IRS e os custos do consultório. A calculadora grátis diz-te o preço mínimo: ${ligacao(origem, '/quanto-cobrar')}`,
      'O site. Um site teu, com a cédula, o registo na ERS e o Livro de Reclamações à vista, e sem testemunhos nem promessas de resultados, como pede o Código Deontológico. É isso que fazemos no Consultório Aberto: sites para psicólogos, prontos em 3 dias úteis, e só pagas depois de veres o site e o aprovares.',
      ...(preLancamento()
        ? [
            { botao: 'Ver o meu site em segundos', url: ligacao(origem, '/#experimenta') },
            'Ainda não abrimos. Se quiseres saber primeiro e ter o preço de lançamento, entra na lista na mesma página.',
          ]
        : [
            { botao: 'Ver o meu site em 3 minutos', url: ligacao(origem, '/comecar') },
            'Respondes a umas perguntas e vês o teu site a nascer, grátis e sem compromisso.',
          ]),
      'Boa sorte com o consultório,\nConsultório Aberto',
    ],
  },
];

// Um email do curso: o texto simples (para os programas sem HTML), o HTML com a marca e a ligação para sair
function mensagem({ assunto, resumo, blocos }, { rodape, sair, sairDireto }, origem) {
  const lista = blocos;
  const texto = lista
    .map((bloco) => (typeof bloco === 'string' ? bloco : bloco.botao ? `${bloco.botao}: ${bloco.url}` : bloco.nota))
    .concat(['--', sair ? `${rodape} Para deixares de receber: ${sair}` : rodape])
    .join('\n\n');
  const html = emailComMarca({ assunto, resumo, origem: endereco(origem), blocos: lista, rodape, sair: sair ? { texto: 'Deixar de receber', url: sair } : null });
  return { assunto, texto, html, sair: sairDireto };
}

// O email que confirma a inscrição
export function mensagemDeConfirmacaoDoCurso(token, origem) {
  const link = `${endereco(origem)}/curso/confirmar?t=${token}`;
  return mensagem(
    {
      assunto: 'Confirma: o guia «Abrir consultório» por email',
      resumo: 'Falta um toque para começares a receber.',
      blocos: [
        'Olá!',
        'Pediste para receber o guia «Abrir consultório de psicologia» por email: cinco emails, um por dia. Para confirmares, toca no botão:',
        { botao: 'Confirmar e receber o primeiro', url: link },
        { nota: 'Se não foste tu, ignora este email: sem confirmação, não te enviamos nada.' },
        'Consultório Aberto',
      ],
    },
    { rodape: 'Recebes este email porque alguém pediu o guia «Abrir consultório» com este endereço.' },
    origem,
  );
}

// O email n (de 0 a 4) do curso, com a ligação para sair
export function mensagemDoCurso(n, inscrito, origem = '') {
  const email = EMAILS_DO_CURSO[n];
  const ultimo = n === EMAILS_DO_CURSO.length - 1;
  return mensagem(
    { ...email, blocos: email.blocos(origem) },
    {
      rodape: ultimo
        ? preLancamento()
          ? 'Este é o último email do guia «Abrir consultório». Não te enviamos mais nada, a não ser que entres na lista de lançamento.'
          : 'Este é o último email do guia «Abrir consultório». Não te enviamos mais nada.'
        : 'Recebes este email porque pediste o guia «Abrir consultório» por email.',
      sair: ultimo ? '' : `${endereco(origem)}/curso/sair?t=${inscrito.token}`,
      sairDireto: `${endereco(origem)}/api/curso/sair?t=${inscrito.token}`,
    },
    origem,
  );
}

// O email e o consentimento do formulário. Devolve { inscricao } ou { erro }.
export function normalizarInscricaoNoCurso(corpo) {
  const email = String(corpo?.email ?? '').trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'Escreve o teu email.' };
  if (![true, 'sim', 'on'].includes(corpo?.consentimento)) return { erro: 'Para te enviarmos os emails, marca a caixa a aceitar.' };
  return { inscricao: { email, origem: limparOrigem(corpo?.origem) || 'guia' } };
}

// O formulário, no guia (no sítio de <!-- curso-por-email -->). de: a origem da visita, que vai com a inscrição.
export const formularioDoCurso = (de = '') => `<form class="curso-email" method="post" action="/api/curso">
  <p class="curso-email__titulo">Recebe esta lista por email</p>
  <p class="curso-email__texto">Cinco emails, um por dia, cada um com uma parte da lista. Sem mais nada depois.</p>
  <input type="hidden" name="origem" value="${escapar(de)}">
  <div class="curso-email__escondido" aria-hidden="true"><label>Empresa <input type="text" name="empresa" tabindex="-1" autocomplete="off"></label></div>
  <label class="curso-email__rotulo" for="curso-email">O teu email</label>
  <div class="curso-email__linha">
    <input id="curso-email" name="email" type="email" autocomplete="email" required maxlength="200" placeholder="nome@exemplo.pt">
    <button class="botao botao--primario" type="submit">Enviar-me</button>
  </div>
  <label class="curso-email__aceito"><input type="checkbox" name="consentimento" value="sim" required><span>Aceito receber os cinco emails do guia. Posso sair quando quiser (<a href="/privacidade">aviso de privacidade</a>).</span></label>
</form>`;

/**
 * Envia o email seguinte a quem já o pode receber (um por dia), sem passar o limite diário do serviço de email (o mesmo
 * da lista, EMAIL_MAXIMO_POR_DIA). Devolve quantos saíram. Um envio de cada vez.
 */
export async function enviarCurso(origem = '') {
  if (globalThis.__envioCurso) return 0;
  globalThis.__envioCurso = true;
  let enviados = 0;
  try {
    for (const inscrito of cursoPorEnviar(EMAILS_DO_CURSO.length).slice(0, maximoPorDia())) {
      if (!(await enviarEmail({ para: inscrito.email, ...mensagemDoCurso(inscrito.enviados, inscrito, origem) }))) break;
      if (marcarCursoEnviado(inscrito.id, inscrito.enviados)) enviados++;
    }
  } finally {
    globalThis.__envioCurso = false;
  }
  return enviados;
}

export const limparCurso = () => apagarCursoAntigo(EMAILS_DO_CURSO.length);
