// Monta app/modelos/principal/pre-lancamento.html (node scripts/pre-lancamento.cjs, na pasta app): a página principal antes de abrir (9/11/2026, pesquisa/17).
// Curta e só com um objetivo, entrar na lista: a abertura para psicólogos com o Experimenta (desde 16/12/2026), a lista,
// o que tens no primeiro dia, os desenhos, o preço, as perguntas e a chamada. O que é comum (a cabeça, os desenhos, a
// chamada e o rodapé) vem de index.html, para não haver duas versões: corre outra vez quando index.html
// mudar nessas partes. As partes só desta página (a abertura, a lista, os passos, o que tens no primeiro dia, o
// preço, quem está por trás e as perguntas) mudam-se aqui, e não no .html, que este script reescreve.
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
// O Experimenta desta página está na abertura (abaixo), e não no index.html: lá, continua a ser uma secção à parte
// «Os desenhos» só com psicologia (até ao lançamento, tudo só para psicólogos), e cada um com uma pessoa, uma cidade e
// fotografias diferentes (pesquisa/19, 11/11/2026: com a mesma fotografia da Inês em cinco dos seis, pareciam peles do
// mesmo site). Dois não têm retrato e um não tem fotografia nenhuma: também se vê que o site funciona assim. Os controlos
// do carrossel vêm de index.html.
const SEIS = [
  ['sofia', 'Sala', 'A Sofia, em Lisboa', 'Só o consultório, sem retrato'],
  ['ines', 'Editorial', 'A Inês, em Braga', 'Com retrato e consultas online'],
  ['duarte', 'Atelier', 'O Duarte, no Porto', 'Para jovens adultos e estudantes'],
  ['marta', 'Caderno', 'A Marta, em Aveiro', 'Psicóloga de crianças'],
  ['carolina', 'Mosaico', 'A Carolina, só online', 'Sem fotografias: só o monograma'],
  ['beatriz', 'Essencial', 'A Beatriz, em Coimbra', 'Consultas em português e em inglês'],
];
const controloDosDesenhos = entre('      <!-- As setas e os pontos', '      </div>\n');
const controloDoInclui = entre('      <!-- No telemóvel, os cartões deslizam para o lado (carrossel.js)', '      </div>\n');
const desenhos = `  <!-- ========== Os desenhos: só com psicologia, um consultório diferente em cada um (as imagens saem de
       scripts/exemplos.cjs) ========== -->
  <section class="seccao" id="desenhos" data-seccao="Os desenhos" aria-labelledby="t-desenhos">
    <div class="contentor">
      <h2 class="desenhos__titulo" id="t-desenhos">Seis psicólogos, seis sites.</h2>
      <p class="desenhos__intro">Nenhum é igual ao outro, e o teu também não vai ser: ganha as tuas cores, o teu monograma e as tuas fotografias. Ou nenhuma, que há sites sem retrato. Escolhes entre três propostas feitas para ti e mudas na tua app quando quiseres.</p>
      <ul class="desenhos desenhos--soltos" data-carrossel>
${SEIS.map(
  ([exemplo, nome, quem, nota]) => `        <li>
          <a class="desenho" href="/exemplos/${exemplo}">
            <span class="desenho__ecra"><img src="/recursos/principal/exemplos/${exemplo}.webp" alt="" width="390" height="844" loading="lazy" decoding="async"></span>
            <span class="desenho__pessoa">${quem}</span>
            <span class="desenho__quem">${nota}</span>
            <span class="desenho__familia">Desenho <span data-carrossel-nome>${nome}</span></span>
          </a>
        </li>`,
).join('\n')}
      </ul>
${controloDosDesenhos}      <p class="desenhos__nota">São sites de exemplo, com pessoas inventadas. Abre um e vê-o inteiro, como um paciente o veria.</p>
    </div>
  </section>`;
const chamadaERodape = index.slice(index.indexOf('  <!-- ========== Chamada final'));
if (!chamadaERodape.startsWith('  <!-- ========== Chamada final')) throw new Error('não encontrei a chamada final');

const SETA = '<svg class="botao__seta" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// Os desenhos de «O que tens no primeiro dia»: o que se vê de cada coisa, em pequeno (como os da página completa, em
// index.html: as vagas e os papéis são os de lá). O site pronto é a imagem do exemplo da Sofia, na Sala, a mesma de «Os
// desenhos» (só se descarrega uma vez).
const CERTO = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const VISUAL = {
  pronto: `<div class="pre__visual ui-pronto" aria-hidden="true">
            <span class="ui-pronto__ecra"><img src="/recursos/principal/exemplos/sofia.webp" alt="" width="390" height="844" loading="lazy" decoding="async"></span>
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

const abertura = `  <!-- ========== A abertura do pré-lançamento (pesquisa/17). Desde 16/12/2026, o primeiro ecrã é o próprio produto: escreve-se
       o nome e vê-se o site (o Experimenta: lib/publico/experimenta.js e experimenta.js), e só depois se pede o email, na secção
       a seguir. Antes, o primeiro ecrã do telemóvel só tinha texto e o formulário, e as propostas estavam dois ecrãs abaixo.
       A promessa é a de tratarmos do site, para quem abre e para quem já tem consultório ========== -->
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
        <div class="pre__botoes">
          <a class="botao botao--alperce" href="#lista" data-guardar>Guardar o meu lugar${SETA}</a>
          <a class="botao pre__continuar" href="/comecar" data-continuar>Continuar o meu site</a>
        </div>
        <p class="experimenta__nota">Continuar são mais uns 2 minutos de perguntas. É grátis e sem compromisso.</p>
      </div>
    </form>
  </section>
  <!-- Sem JavaScript, o site não se mostra: fica a promessa, e a lista logo a seguir -->
  <noscript><style>.experimenta__nome, .experimenta__opcoes, .experimenta__telemovel, .experimenta__acao { display: none; }</style></noscript>

  <!-- ========== A lista: o preço de lançamento e o email, depois de se ver o site. O preço é o que se ganha em entrar.
       Ao lado, como funciona, e para onde vai quem já tem site e quem ainda está no início ========== -->
  <section class="seccao lugar" id="lista" data-seccao="A lista" aria-labelledby="t-lista">
    <div class="contentor lugar__grelha">
      <div class="lugar__texto">
        <h2 id="t-lista">Gostaste? Guarda o teu lugar.</h2>
        <p>O site a sério leva os teus textos e as tuas fotografias, o que a Ordem e a ERS pedem, e a ajuda com o Google Maps.</p>
      </div>
      <div class="inscricao">
        <p class="inscricao__preco"><strong>{{precoLancamento}}&nbsp;€</strong> em vez de {{preco}}&nbsp;€</p>
        <p class="inscricao__texto">É o preço de entrada para quem está na lista e pede o site nos {{diasPrecoLancamento}} dias a seguir à abertura. Avisamos-te por email nesse dia.</p>
        {{{contagemDaListaHtml}}}
        {{{formularioDaListaHtml}}}
        <p class="inscricao__nota">Depois de confirmares, tens uma ligação tua para convidar colegas e passar à frente. Só te enviamos os emails do lançamento.</p>
      </div>
      <div class="lugar__mais">
        <p>Respondes a umas perguntas em 3 minutos. Revemos tudo à mão. <strong>Só pagas depois de veres o site e o aprovares.</strong></p>
        <p class="lugar__guia">Já tens site? <a href="/site-em-ordem">Vê se está em ordem</a>, em 2 minutos. Ainda vais abrir consultório? <a href="/guias/abrir-consultorio-de-psicologia">Vê o que tratar, por ordem</a>.</p>
      </div>
    </div>
  </section>
`;

// Abrir consultório, por ordem (14/12/2026): a promessa da abertura, passo a passo. Os passos e os valores são os do guia
// «Abrir consultório de psicologia: a lista» (modelos/guias): se mudarem lá, mudam aqui. Cada passo diz onde tem ajuda,
// numa ligação: sete são grátis, e o último, o site, é o serviço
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
const porOrdem = `  <!-- ========== Abrir consultório, por ordem: os oito passos do guia, com a ajuda de cada um (o último, a pinho, é o
       serviço). Desde 16/12/2026, depois dos desenhos: no topo, parecia que a página era só para quem abre. Quatro por linha no computador, dois a partir de 700 px, e em lista no telemóvel ========== -->
  <section class="seccao pre__seccao" id="por-ordem" data-seccao="Por ordem" aria-labelledby="t-por-ordem">
    <div class="contentor">
      <h2 id="t-por-ordem">Vais abrir consultório? Por esta ordem.</h2>
      <p class="ordem__intro">Oito passos, do primeiro papel ao primeiro paciente. Para os sete primeiros, tens aqui ajuda grátis. O último fazemos nós, contigo.</p>
      <ol class="ordem">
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

// Para quem já tem site (16/12/2026)
const mudanca = `  <!-- ========== Para quem já tem site: o que passa para o novo e o que fica para trás, e o teste grátis ========== -->
  <section class="seccao seccao--linho pre__seccao" id="ja-tens-site" data-seccao="Já tens site?" aria-labelledby="t-ja-tens-site">
    <div class="contentor mudanca">
      <div class="mudanca__texto">
        <h2 id="t-ja-tens-site">Já tens site? Passamo-lo para&nbsp;cá.</h2>
        <p>Dizes-nos o endereço e fazemos a mudança por ti, sem pagares mais por isso. O site antigo fica no ar até aprovares o novo.</p>
        <p>Não sabes se vale a pena? Responde a dez perguntas sobre o site que tens e vê o que lhe falta. Se não faltar nada, fica com ele.</p>
        <a class="botao botao--secundario" href="/site-em-ordem">O meu site está em ordem?</a>
      </div>
      <div class="mudanca__folha">
        <h3>Vem contigo</h3>
        <ul>
          <li><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Os teus textos, revistos contra as regras da Ordem</li>
          <li><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>As tuas fotografias</li>
          <li><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>O teu domínio, se estiver em teu nome</li>
          <li><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>A ligação para onde já te marcam consulta</li>
        </ul>
        <h3>Fica para trás</h3>
        <ul class="mudanca__fica">
          <li><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Testemunhos e promessas, que o código manda evitar</li>
          <li><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Os artigos do blogue e a loja, se tiveres</li>
        </ul>
      </div>
    </div>
  </section>
`;

const inclui = `  <!-- ========== O que tens no primeiro dia: quatro coisas só, com a primeira em destaque (a página completa volta no
       lançamento) ========== -->
  <section class="seccao seccao--linho pre__seccao" id="inclui" data-seccao="No primeiro dia" aria-labelledby="t-inclui">
    <div class="contentor">
      <h2 id="t-inclui">O que tens no primeiro dia.</h2>
      <ul class="pre__inclui" data-carrossel>
        <li class="pre__inclui-destaque">
          ${VISUAL.pronto}
          <h3>O teu site, pronto em 3 dias úteis</h3>
          <p>Respondes a umas perguntas no telemóvel, em minutos. Revemos tudo à mão e enviamos-te o site para aprovares. Se não gostares, não pagas.</p>
        </li>
        <li>
          ${VISUAL.regras}
          <h3>As regras da Ordem, já cumpridas</h3>
          <p>A cédula, o registo na ERS, o Livro de Reclamações e o aviso de privacidade. Sem testemunhos nem promessas, como o código pede.</p>
        </li>
        <li>
          ${VISUAL.vagas}
          <h3>As vagas sempre certas</h3>
          <p>Mudas num toque no telemóvel, e o site mostra sozinho as tuas horas livres.</p>
        </li>
        <li class="pre__inclui-largo">
          ${VISUAL.papeis}
          <h3>Os papéis do consultório</h3>
          <p>O consentimento informado, o contrato terapêutico, os cartões de visita e o perfil no Google Maps, com o teu nome e a tua cédula.</p>
        </li>
      </ul>
${controloDoInclui}    </div>
  </section>
`;

const preco = `  <!-- ========== O preço: um cartão só, o de lançamento, e o piloto ========== -->
  <section class="seccao seccao--linho pre__seccao" id="preco" data-seccao="Preço" aria-labelledby="t-preco">
    <div class="contentor pre__preco">
      <div class="pre__preco-texto">
        <h2 id="t-preco">Um preço simples. Vês o site antes de pagar.</h2>
        <p>A entrada inclui o primeiro ano, e pagas quando aprovares o site. A seguir, uma vez por ano, para o manter no ar.</p>
      </div>
      <div class="pre__preco-extra">
        <p class="pre__fundador"><strong>Queres ser dos primeiros?</strong> Em janeiro escolhemos 5 psicólogos para fazerem o site antes de todos, a preço de fundador. Inscreve-te e marca a caixa do piloto na confirmação: contamos-te tudo por email.</p>
        <p class="pre__clinicas">Tens uma clínica? <a href="/clinicas">Vê o site para clínicas</a>.</p>
      </div>
      <div class="preco__cartao">
        <p class="preco__etiqueta">Preço de lançamento</p>
        <p class="preco__valor"><s class="preco__antes" aria-label="Em vez de {{preco}} euros">{{preco}}&nbsp;€</s><strong>{{precoLancamento}}&nbsp;€</strong><span>de entrada</span></p>
        <p class="preco__anual">E depois {{anuidadeLancamento}}&nbsp;€ por ano nas duas primeiras renovações, se pedires o site nos {{diasPrecoLancamento}} dias a seguir à abertura. O preço normal é {{preco}}&nbsp;€ e {{anuidade}}&nbsp;€ por ano.</p>
        <a class="botao botao--primario botao--largo" href="#lista">Entrar na lista${SETA}</a>
      </div>
    </div>
  </section>
`;

const quem = `  <!-- ========== Quem está por trás: antes de abrir não há clientes nem testemunhos, e a confiança vem de uma pessoa.
       O nome é o dos termos (responsavel, em config.json) ========== -->
  <section class="seccao pre__seccao" id="quem" data-seccao="Quem está por trás" aria-labelledby="t-quem">
    <div class="contentor pre__quem">
      <div class="pre__quem-lado">
        <h2 id="t-quem">Uma pessoa, não uma plataforma.</h2>
        <p class="pre__gratis">Para começares já, de graça e sem te inscreveres:</p>
        <ul class="pre__gratis-lista">
          <li><a href="/guias/abrir-consultorio-de-psicologia">A lista do que tratar para abrir consultório</a></li>
          <li><a href="/quanto-cobrar">A calculadora de quanto cobrar por consulta</a></li>
          <li><a href="/consentimento-informado">O consentimento informado, pronto a imprimir</a></li>
          <li><a href="/site-em-ordem">O teste a um site que já tens, com o que lhe falta</a></li>
          <li><a href="/guias">Os outros guias</a></li>
        </ul>
      </div>
      <div class="pre__carta">
        <p>Olá! Quem dá consultas por conta própria tem muito para tratar além das consultas: as Finanças, a Segurança Social, o registo na ERS, o Livro de Reclamações, os papéis para os pacientes. E ainda o site, que costuma custar semanas a lutar com um construtor de sites ou centenas de euros a uma agência, e muitas vezes fica sem a cédula e sem o registo na ERS.</p>
        <p>No Consultório Aberto, a lista do que tratar e a calculadora do preço são grátis. O site e os papéis saem de umas perguntas: eu revejo tudo à mão, linha a linha, contra as regras da Ordem, e só publico o site quando o aprovares. A partir daí, mudas tu as vagas no telemóvel, num toque.</p>
        <p>Sou eu que leio e respondo a cada mensagem. Se quiseres saber mais antes de entrares na lista, escreve-me.</p>
        <p class="pre__assinatura">{{responsavel}}</p>
        <a class="botao botao--secundario botao--pequeno" href="{{mensagemLink}}">Enviar mensagem</a>
      </div>
    </div>
  </section>
`;

const perguntas = `  <!-- ========== As perguntas de quem ainda está a decidir se entra na lista ========== -->
  <section class="seccao pre__seccao pre__seccao--seguida" id="perguntas" data-seccao="Perguntas frequentes" aria-labelledby="t-perguntas">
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
          <p>Não. Respondes a umas perguntas no telemóvel e revemos tudo à mão antes de te enviarmos o site. Depois, mudas as vagas, os textos e as fotografias na tua app, também no telemóvel.</p>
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

const BARRA = '<div class="barra-movel">';
if (!chamadaERodape.includes(BARRA)) throw new Error('não encontrei a barra do telemóvel');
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
// «Como funciona» não existe nesta página: a ligação do rodapé sai
const COMO_FUNCIONA = /\s*<a href="#como-funciona">Como funciona<\/a>/;
if (!COMO_FUNCIONA.test(chamadaERodape)) throw new Error('não encontrei a ligação «Como funciona» do rodapé');
const rodape = chamadaERodape.replace(COMO_FUNCIONA, '').replace(BARRA, '<div class="barra-movel barra-movel--escondida">').replace('{{{scriptOrigem}}}', `{{{scriptOrigem}}}\n${SCRIPT_DA_BARRA}`);
const pagina = `${cabeca}

${abertura}
${inclui}
${desenhos}

${mudanca}
${porOrdem}
${preco}
${quem}
${perguntas}
${rodape}`;

// A página não pode ter ids repetidos nem a lista antiga (a secção «Queres saber primeiro?» de lancamento.js)
const ids = [...pagina.matchAll(/\sid="([^"{]+)"/g)].map((m) => m[1]);
const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i);
if (repetidos.length) throw new Error('ids repetidos: ' + repetidos.join(', '));
if (pagina.includes('{{{listaLancamentoHtml}}}')) throw new Error('a lista antiga não pode estar aqui');
fs.writeFileSync(PASTA + 'pre-lancamento.html', pagina);
console.log('ok', pagina.length, 'carateres');
