// Monta app/modelos/principal/pre-lancamento.html (node scripts/pre-lancamento.cjs, na pasta app): a página principal antes de abrir (9/11/2026, pesquisa/17).
// Curta e só com um objetivo, entrar na lista. Desde 18/12/2026 (pesquisa/19, secção 10), por esta ordem: a abertura com o
// Experimenta, a lista com o preço (o preço só aqui), a montra dos exemplos, o que tens no primeiro dia, para quem já tem
// site, os oito passos para abrir consultório, quem está por trás, as perguntas e uma linha no fim. Sem cartões com
// sombra e sem fundos a alternar: papel em quase tudo, o pinho na abertura e o linho só na montra.
// O que é comum (a cabeça e o rodapé) vem de index.html, para não haver duas versões: corre outra vez quando index.html
// mudar nessas partes. As partes só desta página mudam-se aqui, e não no .html, que este script reescreve. O movimento
// (a montra e o percurso dos passos) está em modelos/principal/pagina.js, que app/route.js junta à página.
const fs = require('node:fs');
const PASTA = require('node:path').join(__dirname, '..', 'modelos', 'principal') + '/';
const index = fs.readFileSync(PASTA + 'index.html', 'utf8');

const entre = (inicio, fim, { incluirFim = true } = {}) => {
  const a = index.indexOf(inicio);
  if (a < 0) throw new Error('não encontrei: ' + inicio.slice(0, 60));
  const b = index.indexOf(fim, a + inicio.length);
  if (b < 0) throw new Error('não encontrei o fim: ' + fim.slice(0, 60));
  return index.slice(a, incluirFim ? b + fim.length : b);
};

// A cabeça, com o CSS do pré-lançamento a seguir ao da página principal
let cabeca = entre('<!doctype html>', '{{{conviteHtml}}}');
const css = '<link rel="stylesheet" href="/recursos/principal/estilos.css">';
if (!cabeca.includes(css)) throw new Error('não encontrei o CSS da página principal');
cabeca = cabeca.replace(css, `${css}\n<link rel="stylesheet" href="/recursos/principal/pre-lancamento.css">`);
// Só para psicólogos, também no que aparece quando se partilha o link (WhatsApp, Instagram) e no Google. Desde
// 14/12/2026, com a promessa de abrir consultório, e não só o site, também na imagem de partilha (marketing/fonte/pecas.cjs)
const ETIQUETAS = [
  [/<title>[^<]*<\/title>/, '<title>Consultório Aberto · Sites para psicólogos, feitos por nós</title>'],
  [/<meta name="description" content="[^"]*">/, '<meta name="description" content="Para psicólogos, a começar ou já com consultório: fazemos o teu site em 3 dias úteis, com o que a Ordem e a ERS pedem. Já tens site? Passamo-lo para cá. Abrimos em breve: entra na lista.">'],
  [/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Consultório Aberto · Tu dás as consultas. Do site tratamos nós.">'],
  [/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Para psicólogos, a começar ou já com consultório: o site pronto em 3 dias úteis, com o que a Ordem e a ERS pedem. Vês o site pronto antes de pagar. Abrimos em breve.">'],
  [/<meta property="og:image" content="\{\{url\}\}\/partilha\.png">/, '<meta property="og:image" content="{{url}}/partilha-psicologos.png">'],
  [/<meta property="og:image:alt" content="[^"]*">/, '<meta property="og:image:alt" content="Consultório Aberto: tu dás as consultas. Do site tratamos nós. Para psicólogos, abrimos em breve.">'],
];
for (const [padrao, etiqueta] of ETIQUETAS) {
  if (!padrao.test(cabeca)) throw new Error('não encontrei a etiqueta: ' + padrao);
  cabeca = cabeca.replace(padrao, etiqueta);
}

const SETA = '<svg class="botao__seta" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CERTO = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TRACO = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

// ---------- A abertura, com o Experimenta (desde 16/12/2026): escreve-se o nome e vê-se o site, e só depois se pede o
// email, na secção a seguir. Desde 18/12/2026, um botão só (o da lista); o «Continuar» e o «Outras três» são ligações ----------
const abertura = `  <!-- ========== A abertura do pré-lançamento (pesquisa/17). O primeiro ecrã é o próprio produto: escreve-se o nome e
       vê-se o site (o Experimenta: lib/publico/experimenta.js e experimenta.js). A promessa é a de tratarmos do site, para
       quem abre e para quem já tem consultório ========== -->
  <section class="pre pre--experimenta experimenta" id="experimenta" data-seccao="Experimenta" aria-labelledby="t-inicio" data-experimenta>
    <form class="contentor experimenta__grelha" novalidate>
      <div class="experimenta__cabeca">
        <p class="selo">Abrimos em breve</p>
        <h1 id="t-inicio">Tu dás as consultas. Do&nbsp;site tratamos&nbsp;nós.</h1>
        <p class="pre__sub">Para psicólogos, a começar ou já com consultório: o teu site pronto em 3&nbsp;dias úteis.</p>
      </div>
      <div class="experimenta__nome">
        <label for="e-nome">Escreve o teu nome e vê o teu site</label>
        <input id="e-nome" name="nome" type="text" maxlength="80" autocomplete="name" placeholder="Por exemplo, Joana Silva">
      </div>
      <div class="experimenta__opcoes">
        <fieldset>
          <legend>As tuas propostas</legend>
          <div class="experimenta__propostas" data-propostas>
            {{{experimentaPropostasHtml}}}
          </div>
        </fieldset>
        <button type="button" class="experimenta__surpresa" data-outras><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Outras três</button>
      </div>
      <div class="experimenta__telemovel">
        <div class="experimenta__barra">
          <span class="experimenta__endereco"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span data-endereco>consultorioaberto.pt/ines-exemplo</span></span>
          <button type="button" class="experimenta__fechar" data-fechar aria-label="Fechar o site"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
        </div>
        <div class="experimenta__ecra">
          <iframe title="O teu site, no telemóvel" sandbox="allow-same-origin"></iframe>
        </div>
        <!-- Só no site em ecrã inteiro, no telemóvel (experimenta.js) -->
        <div class="experimenta__fim">
          <a class="botao botao--primario" href="#lista" data-guardar>Guardar o meu lugar${SETA}</a>
          <a class="experimenta__continuar" href="/comecar" data-continuar>Continuar o meu site</a>
        </div>
      </div>
      <div class="experimenta__acao">
        <a class="botao botao--alperce" href="#lista" data-guardar>Guardar o meu lugar${SETA}</a>
        <p class="pre__continuar-linha"><a class="pre__continuar" href="/comecar" data-continuar>Continuar o meu site</a> <span>São mais uns 2 minutos de perguntas, grátis e sem compromisso.</span></p>
      </div>
    </form>
  </section>
  <!-- Sem JavaScript, o site não se mostra: fica a promessa, e a lista logo a seguir -->
  <noscript><style>.experimenta__nome, .experimenta__opcoes, .experimenta__telemovel, .experimenta__acao { display: none; }</style></noscript>
`;

// ---------- A lista, com o preço: o preço aparece só aqui (até 18/12/2026, também numa secção «Preço» mais abaixo, com o
// preço riscado e uma pastilha). Sem cartão: o preço e o piloto à esquerda, o email à direita. No telemóvel, o email vem
// logo a seguir ao preço, para ficar à vista em «Guardar o meu lugar» ----------
const lista = `  <!-- ========== A lista: o preço de lançamento e o email, depois de se ver o site ========== -->
  <section class="seccao lugar" id="lista" data-seccao="A lista e o preço" aria-labelledby="t-lista">
    <div class="contentor lugar__grelha">
      <div class="lugar__cabeca">
        <h2 id="t-lista">Gostaste? Guarda o teu lugar.</h2>
        <p class="lugar__preco"><strong>{{precoLancamento}}&nbsp;€</strong> <span>de entrada, em vez de {{preco}}&nbsp;€, para quem está na lista</span></p>
      </div>
      <div class="inscricao">
        {{{contagemDaListaHtml}}}
        {{{formularioDaListaHtml}}}
        <p class="inscricao__nota">Depois de confirmares, tens uma ligação tua para convidar colegas e passar à frente. Só te enviamos os emails do lançamento.</p>
      </div>
      <div class="lugar__mais">
        <p>Vale para quem pede o site nos {{diasPrecoLancamento}} dias a seguir à abertura, e avisamos-te nesse dia. Inclui o primeiro ano, e só pagas quando aprovares o site. Depois, {{anuidadeLancamento}}&nbsp;€ por ano nas duas primeiras renovações. O preço normal é {{preco}}&nbsp;€ e {{anuidade}}&nbsp;€ por ano.</p>
        <p><strong>Queres ser dos primeiros?</strong> Em janeiro escolhemos 5 psicólogos para fazerem o site antes de todos, a preço de fundador. Marca a caixa do piloto quando confirmares o email: contamos-te tudo.</p>
        <p class="lugar__clinicas">Tens uma clínica? <a href="/clinicas">Vê o site para clínicas</a>.</p>
      </div>
    </div>
  </section>
`;

// ---------- Os exemplos, como uma montra (18/12/2026): a lista das seis pessoas e, ao lado, o site de quem se escolhe
// (pagina.js troca as imagens, com uma passagem de 300 ms). No computador, numa janela do browser com o endereço e o
// telemóvel mais pequeno ao lado, para se ver que é um site, que abre no computador e no telemóvel, e não uma app; no
// telemóvel, só o telemóvel, também com o endereço. Antes eram seis telemóveis em cinco colunas,
// com a Carolina sozinha numa segunda fila. Só psicologia (até ao lançamento, tudo só para psicólogos), e cada um com uma
// pessoa, uma cidade e fotografias diferentes (pesquisa/19, 11/11/2026). As imagens saem de scripts/exemplos.cjs (as do
// computador, com «node scripts/exemplos.cjs computador») ----------
const SEIS = [
  ['sofia', 'Tarde', 'A Sofia, em Lisboa', 'Só o consultório, sem retrato'],
  ['duarte', 'Lado', 'O Duarte, no Porto', 'Para jovens adultos e estudantes'],
  ['ines', 'Editorial', 'A Inês, em Braga', 'Com retrato e consultas online'],
  ['beatriz', 'Índice', 'A Beatriz, em Coimbra', 'Consultas em português e em inglês'],
  ['marta', 'Caderno', 'A Marta, em Aveiro', 'Psicóloga de crianças'],
  ['carolina', 'Mosaico', 'A Carolina, só online', 'Sem fotografias: só o monograma'],
];
const primeiroNome = (quem) => {
  const nome = quem.match(/^(?:A|O) ([^,]+),/)?.[1];
  if (!nome) throw new Error('sem o nome: ' + quem);
  return nome;
};
// «da Sofia», «do Duarte»: para «Abrir o site da Sofia»
const de = (quem) => `d${quem[0].toLowerCase()} ${primeiroNome(quem)}`;
const [primeiro] = SEIS;
const BARRA_DO_BROWSER = `<span class="montra__barra"><span class="montra__endereco"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>consultorioaberto.pt/exemplos/<span data-montra-endereco>${primeiro[0]}</span></span></span></span>`;
const imagensDa = (sufixo, largura, altura) =>
  SEIS.map(
    ([exemplo], i) => `            <img class="montra__imagem${i === 0 ? ' montra__imagem--ativa' : ''}" src="/recursos/principal/exemplos/${exemplo}${sufixo}.webp" alt="" width="${largura}" height="${altura}" loading="lazy" decoding="async" data-montra-imagem="${exemplo}">`,
  ).join('\n');
const montra = `  <!-- ========== Os exemplos: a lista das pessoas e o site de quem se escolhe, no computador e no telemóvel (pagina.js) ========== -->
  <section class="seccao seccao--linho montra" id="desenhos" data-seccao="Os desenhos" aria-labelledby="t-desenhos">
    <div class="contentor montra__grelha" data-montra>
      <div class="montra__cabeca">
        <h2 id="t-desenhos">Cada consultório, o&nbsp;seu&nbsp;site.</h2>
        <p class="montra__intro">Pessoas inventadas, sites a sério. O teu leva as tuas cores, o teu monograma e, se quiseres, as tuas fotografias. Escolhes entre três propostas, e podes mudar de desenho quando quiseres.</p>
      </div>
      <ul class="montra__lista" aria-label="Sites de exemplo">
${SEIS.map(
  ([exemplo, familia, quem, nota], i) => `        <li><button type="button" class="montra__pessoa" aria-pressed="${i === 0}" aria-controls="montra-palco" data-montra-exemplo="${exemplo}" data-montra-de="${de(quem)}" data-montra-nota="${nota}"><span class="montra__nome">${quem}</span><span class="montra__nota">${nota}</span><span class="montra__familia">${familia}</span></button></li>`,
).join('\n')}
      </ul>
      <figure class="montra__palco" id="montra-palco">
        <a class="montra__janela" href="/exemplos/${primeiro[0]}" data-montra-ligacao tabindex="-1" aria-hidden="true">
          ${BARRA_DO_BROWSER}
          <span class="montra__vista">
${imagensDa('-computador', 1280, 800)}
          </span>
        </a>
        <a class="montra__telemovel" href="/exemplos/${primeiro[0]}" data-montra-ligacao tabindex="-1" aria-hidden="true">
          ${BARRA_DO_BROWSER}
          <span class="montra__vista">
${imagensDa('', 390, 844)}
          </span>
        </a>
        <figcaption>
          <span class="montra__legenda" data-montra-legenda>${primeiro[3]}</span>
          <a class="montra__abrir" href="/exemplos/${primeiro[0]}" data-montra-ligacao>Abrir o site <span data-montra-quem>${de(primeiro[2])}</span>${SETA}</a>
        </figcaption>
      </figure>
    </div>
  </section>
`;

// ---------- O que tens no primeiro dia: quatro linhas, cada uma com o pormenor verdadeiro em pequeno, à direita (no
// telemóvel, só o texto). Até 18/12/2026 eram quatro cartões em mosaico. O site pronto é a imagem do exemplo da Sofia, a
// mesma da montra, numa janela do browser (só se descarrega uma vez). As vagas vão mudando entre os três estados, como na app ----------
const VISUAL = {
  pronto: `<div class="pre__visual ui-pronto" aria-hidden="true">
            <span class="ui-pronto__janela"><span class="ui-pronto__barra"><i></i>consultorioaberto.pt/sofia</span><img src="/recursos/principal/exemplos/sofia-computador.webp" alt="" width="1280" height="800" loading="lazy" decoding="async"></span>
            <p class="ui-pronto__aviso"><b>O teu site está pronto.</b><span>Vês tudo antes de pagar.</span><i>Aprovar</i></p>
          </div>`,
  regras: `<div class="pre__visual ui-regras" aria-hidden="true">
            <div class="ui-regras__folha">
              <p class="ui-regras__nome"><strong>Inês Exemplo</strong><span>Psicóloga clínica</span></p>
              <p>${CERTO}Cédula profissional n.º 00000</p>
              <p>${CERTO}Registo na ERS</p>
              <p>${CERTO}Livro de Reclamações</p>
              <p>${CERTO}Aviso de privacidade</p>
            </div>
          </div>`,
  vagas: `<div class="pre__visual ui-vagas" aria-hidden="true">
            <p class="ui-vagas__opcao ui-vagas__opcao--ativa"><b class="verde"></b>Aceito novos pacientes</p>
            <p class="ui-vagas__opcao"><b class="laranja"></b>Poucas vagas</p>
            <p class="ui-vagas__opcao"><b class="cinza"></b>Sem vagas</p>
            <p class="ui-vagas__guardado">Guardado. O site já mostra isto.</p>
          </div>`,
  papeis: `<div class="pre__visual ui-papel-caixa" aria-hidden="true">
            <div class="ui-papel">
              <p class="ui-papel__quem">Inês Exemplo, cédula n.º 00000</p>
              <p class="ui-papel__titulo">Consentimento informado</p>
              <p>Este documento explica como funcionam as consultas, o que fica em segredo e os seus direitos. Leia-o com calma e pergunte o que quiser antes de assinar.</p>
              <p>A consulta dura 50 minutos. Pode parar o acompanhamento quando quiser.</p>
            </div>
          </div>`,
};
const NO_PRIMEIRO_DIA = [
  ['O teu site, pronto em 3 dias úteis', 'Respondes a umas perguntas, em minutos. Revemos tudo à mão e enviamos-te o site para aprovares. Se não gostares, não pagas.', VISUAL.pronto],
  ['As regras da Ordem, já cumpridas', 'A cédula, o registo na ERS, o Livro de Reclamações e o aviso de privacidade. Sem testemunhos nem promessas, como o código pede.', VISUAL.regras],
  ['As vagas sempre certas', 'Mudas num toque, no telemóvel ou no computador, e o site mostra sozinho as tuas horas livres.', VISUAL.vagas],
  ['Os papéis do consultório', 'O consentimento informado, o contrato terapêutico, os cartões de visita e o perfil no Google Maps, com o teu nome e a tua cédula.', VISUAL.papeis],
];
const inclui = `  <!-- ========== O que tens no primeiro dia: quatro linhas (a página completa volta no lançamento) ========== -->
  <section class="seccao pre__seccao inclui" id="inclui" data-seccao="No primeiro dia" aria-labelledby="t-inclui">
    <div class="contentor">
      <h2 id="t-inclui">O que tens no primeiro dia.</h2>
      <ul class="inclui__lista">
${NO_PRIMEIRO_DIA.map(
  ([titulo, texto, visual]) => `        <li>
          <h3>${titulo}</h3>
          <p>${texto}</p>
          ${visual}
        </li>`,
).join('\n')}
      </ul>
    </div>
  </section>
`;

// ---------- Para quem já tem site (16/12/2026): o texto e duas colunas, o que vem e o que fica para trás, sem cartão ----------
const VEM = ['Os teus textos, revistos contra as regras da Ordem', 'As tuas fotografias', 'O teu domínio, se estiver em teu nome', 'A ligação para onde já te marcam consulta'];
const FICA = ['Testemunhos e promessas, que o código manda evitar', 'Os artigos do blogue e a loja, se tiveres'];
const mudanca = `  <!-- ========== Para quem já tem site: o que passa para o novo e o que fica para trás, e o teste grátis ========== -->
  <section class="seccao pre__seccao mudanca" id="ja-tens-site" data-seccao="Já tens site?" aria-labelledby="t-ja-tens-site">
    <div class="contentor mudanca__grelha">
      <div class="mudanca__texto">
        <h2 id="t-ja-tens-site">Já tens site? Passamo-lo para&nbsp;cá.</h2>
        <p>Dizes-nos o endereço e fazemos a mudança por ti, sem pagares mais por isso. O site antigo fica no ar até aprovares o novo.</p>
        <p>Não sabes se vale a pena? Responde a dez perguntas sobre o site que tens e vê o que lhe falta. Se não faltar nada, fica com ele.</p>
        <a class="botao botao--secundario" href="/site-em-ordem">O meu site está em ordem?</a>
      </div>
      <div class="mudanca__coluna">
        <h3>Vem contigo</h3>
        <ul>
${VEM.map((linha) => `          <li>${CERTO}${linha}</li>`).join('\n')}
        </ul>
      </div>
      <div class="mudanca__coluna mudanca__fica">
        <h3>Fica para trás</h3>
        <ul>
${FICA.map((linha) => `          <li>${TRACO}${linha}</li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>
`;

// ---------- Abrir consultório, por ordem (14/12/2026): a promessa da abertura, passo a passo. Os passos e os valores são
// os do guia «Abrir consultório de psicologia: a lista» (modelos/guias): se mudarem lá, mudam aqui. Cada passo diz onde
// tem ajuda, numa ligação: sete são grátis, e o último, o site, é o serviço. Desde 18/12/2026, um percurso: uma lista
// com uma linha ao lado, que se vai pintando ao descer (pagina.js), em vez de oito cartões ----------
const GUIA_DE_ABRIR = '/guias/abrir-consultorio-de-psicologia';
const PASSOS = [
  ['Abrir atividade nas Finanças', 'Grátis e online, antes da primeira consulta paga.', GUIA_DE_ABRIR, 'Na lista grátis'],
  ['A Segurança Social', 'Se é a primeira vez, não pagas nos primeiros 12 meses.', GUIA_DE_ABRIR, 'Na lista grátis'],
  ['O registo na ERS', 'Obrigatório antes de começares: 1000&nbsp;€ ou 200&nbsp;€, conforme o teu caso.', GUIA_DE_ABRIR, 'Na lista grátis'],
  ['O Livro de Reclamações', 'O eletrónico é grátis. Com consultório, também o de papel.', GUIA_DE_ABRIR, 'Na lista grátis'],
  ['O seguro', 'O coletivo da Ordem, e quando lhe juntar um teu.', GUIA_DE_ABRIR, 'Na lista grátis'],
  ['Os documentos para os pacientes', 'O consentimento informado e o contrato terapêutico, com o teu nome.', '/consentimento-informado', 'No modelo grátis'],
  ['O preço da consulta', 'Quanto te fica, depois da Segurança Social e do IRS.', '/quanto-cobrar', 'Na calculadora grátis'],
  ['Fazer com que te encontrem', 'O teu site em 3&nbsp;dias úteis, com tudo o que a Ordem pede, e a ajuda com o Google Maps.', '#experimenta', 'Vê o teu site'],
];
const porOrdem = `  <!-- ========== Abrir consultório, por ordem: os oito passos do guia, com a ajuda de cada um (o último é o serviço) ========== -->
  <section class="seccao pre__seccao" id="por-ordem" data-seccao="Por ordem" aria-labelledby="t-por-ordem">
    <div class="contentor ordem__grelha">
      <div class="ordem__cabeca">
        <h2 id="t-por-ordem">Vais abrir consultório? Por esta&nbsp;ordem.</h2>
        <p class="ordem__intro">Oito passos, do primeiro papel ao primeiro paciente. Para os sete primeiros, tens aqui ajuda grátis. O último fazemos nós, contigo.</p>
      </div>
      <ol class="ordem" data-percurso>
${PASSOS.map(
  ([titulo, texto, ligacao, onde], i) => `        <li${i === PASSOS.length - 1 ? ' class="ordem__nosso"' : ''}>
          <h3>${titulo}</h3>
          <p>${texto}</p>
          <a class="ordem__onde" href="${ligacao}">${onde}</a>
        </li>`,
).join('\n')}
      </ol>
    </div>
  </section>
`;

// ---------- Quem está por trás: antes de abrir não há clientes nem testemunhos, e a confiança vem de uma pessoa. Uma
// carta, numa coluna estreita e assinada com o nome dos termos (responsavel, em config.json); ao lado, os guias grátis ----------
const quem = `  <!-- ========== Quem está por trás ========== -->
  <section class="seccao pre__seccao quem" id="quem" data-seccao="Quem está por trás" aria-labelledby="t-quem">
    <div class="contentor quem__grelha">
      <h2 id="t-quem">Quem vai fazer o teu site.</h2>
      <div class="quem__carta">
        <p>Olá! Quem dá consultas por conta própria tem muito para tratar além das consultas: as Finanças, a Segurança Social, o registo na ERS, o Livro de Reclamações, os papéis para os pacientes. E ainda o site, que costuma custar semanas a lutar com um construtor de sites ou centenas de euros a uma agência, e muitas vezes fica sem a cédula e sem o registo na ERS.</p>
        <p>No Consultório Aberto, a lista do que tratar e a calculadora do preço são grátis. O site e os papéis saem de umas perguntas: eu revejo tudo à mão, linha a linha, contra as regras da Ordem, e só publico o site quando o aprovares. A partir daí, mudas tu as vagas, num toque.</p>
        <p>Sou eu que leio e respondo a cada mensagem. Se quiseres saber mais antes de entrares na lista, escreve-me.</p>
        <p class="quem__assinatura">{{responsavel}}<span>Consultório Aberto</span></p>
        <a class="botao botao--secundario botao--pequeno" href="{{mensagemLink}}">Enviar mensagem</a>
      </div>
      <div class="quem__gratis">
        <p>Para começares já, de graça e sem te inscreveres:</p>
        <ul>
          <li><a href="/guias/abrir-consultorio-de-psicologia">A lista do que tratar para abrir consultório</a></li>
          <li><a href="/quanto-cobrar">A calculadora de quanto cobrar por consulta</a></li>
          <li><a href="/consentimento-informado">O consentimento informado, pronto a imprimir</a></li>
          <li><a href="/site-em-ordem">O teste a um site que já tens, com o que lhe falta</a></li>
          <li><a href="/guias">Os outros guias</a></li>
        </ul>
      </div>
    </div>
  </section>
`;

const perguntas = `  <!-- ========== As perguntas de quem ainda está a decidir se entra na lista ========== -->
  <section class="seccao pre__seccao" id="perguntas" data-seccao="Perguntas frequentes" aria-labelledby="t-perguntas">
    <div class="contentor perguntas-grelha">
      <div class="perguntas-grelha__lado">
        <h2 id="t-perguntas">Perguntas frequentes</h2>
      </div>
      <div class="perguntas">
        <details>
          <summary>Estou a abrir consultório. Por onde começo?</summary>
          <p>Pela <a href="/guias/abrir-consultorio-de-psicologia">lista do que tratar</a>, por ordem: as Finanças, a Segurança Social, o registo na ERS, o Livro de Reclamações, o seguro, os documentos para os pacientes, o preço da consulta e o site. É grátis. O site e os papéis ficam para o fim, quando já souberes o preço da consulta.</p>
        </details>
        <details>
          <summary>Já tenho site. Posso mudar para&nbsp;cá?</summary>
          <p>Sim, sem pagares mais por isso. Dizes-nos o endereço no fim das perguntas e passamos os textos e as fotografias para o site novo. Se o domínio for teu (por exemplo, joanasilva.pt), o endereço fica o mesmo. O site antigo continua no ar até aprovares o novo.</p>
          <p>Não passamos os artigos de um blogue nem uma loja: o site novo não os tem. Se marcas por outra plataforma, pomos a ligação.</p>
        </details>
        <details>
          <summary>Quando abrem?</summary>
          <p>No início de 2027. Quem está na lista sabe primeiro: o email do lançamento sai pela ordem da fila, e quem convida colegas passa à frente.</p>
        </details>
        <details>
          <summary>Quanto custa?</summary>
          <p>Para quem está na lista, {{precoLancamento}}&nbsp;€ de entrada, com o primeiro ano, e depois {{anuidadeLancamento}}&nbsp;€ por ano nas duas primeiras renovações; a seguir, o preço normal, {{anuidade}}&nbsp;€ por ano. Só pagas depois de veres o site pronto e o aprovares.</p>
        </details>
        <details>
          <summary>Preciso de saber de informática?</summary>
          <p>Não. Respondes a umas perguntas e revemos tudo à mão antes de te enviarmos o site. Depois, mudas as vagas, os textos e as fotografias na tua app: uma página só tua, que abres no telemóvel ou no computador, sem instalar nada.</p>
        </details>
        <details>
          <summary>O site cumpre as regras da Ordem dos Psicólogos?</summary>
          <p>Sim. Tem a tua cédula e o registo na ERS à vista, o aviso de privacidade, o Livro de Reclamações e a caixa com o 112 e o SNS 24. E não tem testemunhos nem promessas de resultados, como o Código Deontológico pede.</p>
        </details>
        <details>
          <summary>Já tenho perfil na Doctoralia. Preciso de um site?</summary>
          <p>Na Doctoralia, o teu perfil aparece ao lado do de outros colegas, com o aspeto e as regras da plataforma. O site é só sobre ti, com o teu endereço: é para lá que mandas quem te encontra no Instagram, no Google ou por recomendação. Podes ter os dois.</p>
        </details>
        <details>
          <summary>E se um dia quiser sair?</summary>
          <p>Podes cancelar quando quiseres. O domínio está em teu nome desde o primeiro dia e, se saíres, enviamos-te os teus textos, as fotografias e os dados, para os usares onde quiseres.</p>
        </details>
        <details>
          <summary>O que fazem com o meu email?</summary>
          <p>Só te enviamos os emails do lançamento: o aviso de que abrimos e, se ainda não tiveres pedido o site, dois lembretes antes de acabar o preço de lançamento. Cada email tem uma ligação para saíres da lista (<a href="/privacidade">aviso de privacidade</a>).</p>
        </details>
      </div>
    </div>
  </section>
`;

// ---------- O fim: uma linha antes do rodapé, e não um bloco escuro a repetir a frase da abertura (até 18/12/2026) ----------
const fim = `  <!-- ========== O fim: a lista, outra vez, numa linha ========== -->
  <section class="fim" aria-labelledby="t-fim">
    <div class="contentor fim__linha">
      <h2 id="t-fim">Abrimos em breve.</h2>
      <p>Deixa o teu email e avisamos-te no dia em que abrirmos.</p>
      <a class="botao botao--primario" href="#lista">Guardar o meu lugar${SETA}</a>
    </div>
  </section>
`;

// O rodapé de index.html, a partir do fim do <main> (a chamada final de lá não entra)
const FIM_DO_MAIN = '</main>';
if (!index.includes(FIM_DO_MAIN)) throw new Error('não encontrei o fim do <main>');
let rodape = index.slice(index.indexOf(FIM_DO_MAIN));
const BARRA = '<div class="barra-movel">';
if (!rodape.includes(BARRA)) throw new Error('não encontrei a barra do telemóvel');
const SCRIPT_DA_BARRA = `<script>
// A barra fixa do telemóvel só aparece depois de se passar o formulário da lista: antes, tapava as propostas e pedia o email
// cedo de mais; por cima dele, tapava-o. Sem JavaScript fica escondida (a lista vem logo a seguir à abertura).
(() => {
  const barra = document.querySelector('.barra-movel');
  const lista = document.querySelector('.inscricao');
  if (!barra || !lista || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entrada]) => barra.classList.toggle('barra-movel--escondida', entrada.isIntersecting || entrada.boundingClientRect.top > 0)).observe(lista);
})();
</script>`;
// «Como funciona» não existe nesta página, e o preço está na lista
const COMO_FUNCIONA = /\s*<a href="#como-funciona">Como funciona<\/a>/;
if (!COMO_FUNCIONA.test(rodape)) throw new Error('não encontrei a ligação «Como funciona» do rodapé');
if (!rodape.includes('<a href="#preco">Preço</a>')) throw new Error('não encontrei a ligação «Preço» do rodapé');
rodape = rodape
  .replace(COMO_FUNCIONA, '')
  .replace('<a href="#preco">Preço</a>', '<a href="#lista">Preço</a>')
  .replace(BARRA, '<div class="barra-movel barra-movel--escondida">')
  .replace('{{{scriptOrigem}}}', `{{{scriptOrigem}}}\n${SCRIPT_DA_BARRA}`);

const pagina = `${cabeca}

${abertura}
${lista}
${montra}
${inclui}
${mudanca}
${porOrdem}
${quem}
${perguntas}
${fim}${rodape}`;

// A página não pode ter ids repetidos, a lista antiga (a secção «Queres saber primeiro?» de lancamento.js), nem
// ligações para secções que não tem
const ids = [...pagina.matchAll(/\sid="([^"{]+)"/g)].map((m) => m[1]);
const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i);
if (repetidos.length) throw new Error('ids repetidos: ' + repetidos.join(', '));
if (pagina.includes('{{{listaLancamentoHtml}}}')) throw new Error('a lista antiga não pode estar aqui');
const semSitio = [...pagina.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).filter((id) => id !== 'conteudo' && !ids.includes(id));
if (semSitio.length) throw new Error('ligações para secções que não há: ' + [...new Set(semSitio)].join(', '));
fs.writeFileSync(PASTA + 'pre-lancamento.html', pagina);
console.log('ok', pagina.length, 'carateres');
