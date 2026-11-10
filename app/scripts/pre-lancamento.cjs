// Monta app/modelos/principal/pre-lancamento.html (node scripts/pre-lancamento.cjs, na pasta app): a página principal antes de abrir (9/11/2026, pesquisa/17).
// Curta e só com um objetivo, entrar na lista: a abertura para psicólogos com a lista no primeiro ecrã, o Experimenta,
// o que tens no primeiro dia, os desenhos, o preço, as perguntas e a chamada. O que é comum (a cabeça, o Experimenta,
// os desenhos, a chamada e o rodapé) vem de index.html, para não haver duas versões: corre outra vez quando index.html
// mudar nessas partes. As partes só desta página (a abertura com o bilhete, os passos, o que tens no primeiro dia, o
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
// Só para psicólogos, também no que aparece quando se partilha o link (WhatsApp, Instagram) e no Google
const ETIQUETAS = [
  [/<title>[^<]*<\/title>/, '<title>Consultório Aberto · Sites para psicólogos, prontos em 3 dias úteis</title>'],
  [/<meta name="description" content="[^"]*">/, '<meta name="description" content="Sites para psicólogos, prontos em até 3 dias úteis, feitos para as regras da Ordem, com a cédula à vista e as vagas sempre certas. Abrimos em breve: entra na lista.">'],
  [/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Sites para psicólogos, prontos em até 3 dias úteis e feitos para as regras da Ordem. Vês o site pronto antes de pagar. Abrimos em breve.">'],
  [/<meta property="og:image" content="\{\{url\}\}\/partilha\.png">/, '<meta property="og:image" content="{{url}}/partilha-psicologos.png">'],
  [/<meta property="og:image:alt" content="[^"]*">/, '<meta property="og:image:alt" content="Consultório Aberto: sites para psicólogos, prontos em 3 dias úteis">'],
];
for (const [padrao, etiqueta] of ETIQUETAS) {
  if (!padrao.test(cabeca)) throw new Error('não encontrei a etiqueta: ' + padrao);
  cabeca = cabeca.replace(padrao, etiqueta);
}
const experimenta = entre('  <!-- ========== Experimenta', '</noscript>');
// «Os desenhos» só com psicologia (10/11/2026: até ao lançamento, tudo só para psicólogos): o site da Inês em cada
// desenho e a Marta no Caderno, com a Sala primeiro. Os controlos do carrossel vêm de index.html.
const SEIS = [
  ['ines-sala', 'Sala', 'Serena · Acolhedora · Discreta', 'Feito para a psicologia'],
  ['ines', 'Editorial', 'Revista · Serena · Elegante', 'A Inês, psicóloga em Braga'],
  ['ines-atelier', 'Atelier', 'Acolhedora · Calorosa · Próxima', 'A Inês, noutro desenho'],
  ['marta', 'Caderno', 'Cuidada · Familiar · Organizada', 'A Marta, psicóloga de crianças'],
  ['ines-mosaico', 'Mosaico', 'Viva · Geométrica · Alegre', 'A Inês, noutro desenho'],
  ['ines-essencial', 'Essencial', 'Clara · Simples · Profissional', 'A Inês, noutro desenho'],
];
const controloDosDesenhos = entre('      <!-- As setas e os pontos', '      </div>\n');
const desenhos = `  <!-- ========== Os desenhos: só com psicologia (o site da Inês em cada desenho e a Marta no Caderno; as imagens saem de
       scripts/exemplos.cjs) ========== -->
  <section class="seccao" id="desenhos" data-seccao="Os desenhos" aria-labelledby="t-desenhos">
    <div class="contentor">
      <p class="sobretitulo">Os desenhos</p>
      <h2 class="desenhos__titulo" id="t-desenhos">Seis desenhos, <em>a tua cor</em>.</h2>
      <p class="desenhos__intro">O mesmo site, o da Inês, em cada um dos seis desenhos, um deles feito só para a psicologia. O teu ganha as tuas cores, o teu monograma e as tuas fotografias. No questionário, escolhes entre três propostas feitas para ti, e na tua app mudas quando quiseres.</p>
      <ul class="desenhos" data-carrossel>
${SEIS.map(
  ([exemplo, nome, palavras, quem]) => `        <li>
          <a class="desenho" href="/exemplos/${exemplo}">
            <span class="desenho__ecra"><img src="/recursos/principal/exemplos/${exemplo}.webp" alt="" width="390" height="844" loading="lazy" decoding="async"></span>
            <span class="desenho__nome" data-carrossel-nome>${nome}</span>
            <span class="desenho__palavras">${palavras}</span>
            <span class="desenho__quem">${quem}</span>
          </a>
        </li>`,
).join('\n')}
      </ul>
${controloDosDesenhos}      <p class="desenhos__nota">Abre um para ver o site de exemplo inteiro.</p>
    </div>
  </section>`;
const chamadaERodape = index.slice(index.indexOf('  <!-- ========== Chamada final'));
if (!chamadaERodape.startsWith('  <!-- ========== Chamada final')) throw new Error('não encontrei a chamada final');

const SETA = '<svg class="botao__seta" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SUBLINHADO = '<svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 17c40-9 102-14 212-6" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>';
// Os ícones de «O que tens no primeiro dia», com o traço da marca
const ICONE = {
  relogio: '<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/>',
  escudo: '<path d="M12 3.5l7 3v5.2c0 4.3-3 7.6-7 8.8-4-1.2-7-4.5-7-8.8V6.5l7-3z"/><path d="M8.8 12.2l2.2 2.2 4.3-4.6"/>',
  vagas: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M10 6.8h4"/><circle cx="12" cy="13" r="2.6"/>',
  papel: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 15.5h5"/>',
};
const icone = (nome) =>
  `<svg class="pre__icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONE[nome]}</svg>`;

const abertura = `  <!-- ========== A abertura do pré-lançamento (pesquisa/17): para psicólogos, com a lista no primeiro ecrã. O bilhete
       com o lugar na fila é a forma de entrar; as outras profissões continuam no formulário, para se medir a procura ========== -->
  <section class="pre" id="lista" data-seccao="A lista" aria-labelledby="t-inicio">
    <div class="pre__fundo" aria-hidden="true"><svg class="pre__simbolo" viewBox="11 8.21 68.74 84.79"><path d="M64.06 41.93A27 27 0 1 1 37.47 33.8" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><path d="M66.68 25.08L73.74 14.21" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/></svg></div>
    <div class="contentor pre__grelha">
      <div class="pre__texto">
        <p class="selo"><span class="selo__ponto" aria-hidden="true"></span>Abrimos em breve</p>
        <h1 id="t-inicio">Sites para <em class="sublinhado">psicólogos${SUBLINHADO}</em>, prontos em 3&nbsp;dias úteis.</h1>
        <p class="pre__sub">Feitos para as regras da Ordem, com a cédula à vista e as vagas sempre certas.</p>
        <ol class="pre__passos" aria-label="Como funciona">
          <li><span aria-hidden="true">1</span>Respondes em 3 minutos</li>
          <li><span aria-hidden="true">2</span>Revemos em 3 dias úteis</li>
          <li><span aria-hidden="true">3</span>Aprovas, e só então pagas</li>
        </ol>
      </div>
      <div class="bilhete">
        <div class="bilhete__topo">
          <p class="bilhete__titulo">O teu lugar na fila</p>
          <p class="bilhete__texto">Deixa o teu email e avisamos-te no dia em que abrirmos. O email sai pela ordem da fila.</p>
          {{{contagemDaListaHtml}}}
        </div>
        <div class="bilhete__corte" aria-hidden="true"></div>
        {{{formularioDaListaHtml}}}
        <p class="bilhete__nota">Depois de confirmares, tens uma ligação tua para convidar colegas e passar à frente. Só te enviamos os emails do lançamento.</p>
      </div>
    </div>
  </section>
`;

const inclui = `  <!-- ========== O que tens no primeiro dia: quatro coisas só (a página completa volta no lançamento) ========== -->
  <section class="seccao seccao--linho pre__seccao" id="inclui" data-seccao="No primeiro dia" aria-labelledby="t-inclui">
    <div class="contentor">
      <p class="sobretitulo">No lançamento</p>
      <h2 id="t-inclui">O que tens <em>no primeiro dia</em>.</h2>
      <ul class="pre__inclui">
        <li>${icone('relogio')}<h3>Pronto em 3 dias úteis</h3><p>Respondes a umas perguntas no telemóvel, em minutos. Revemos tudo à mão e envias-te o site para aprovares.</p></li>
        <li>${icone('escudo')}<h3>As regras da Ordem, já cumpridas</h3><p>A cédula, o registo na ERS, o Livro de Reclamações e o aviso de privacidade. Sem testemunhos nem promessas, como o código pede.</p></li>
        <li>${icone('vagas')}<h3>As vagas sempre certas</h3><p>Mudas num toque no telemóvel, e o site mostra sozinho as tuas horas livres.</p></li>
        <li>${icone('papel')}<h3>Os papéis do consultório</h3><p>O consentimento informado, o contrato terapêutico, os cartões de visita e o perfil no Google Maps, com o teu nome e a tua cédula.</p></li>
      </ul>
    </div>
  </section>
`;

const preco = `  <!-- ========== O preço: um cartão só, o de lançamento, e o piloto ========== -->
  <section class="seccao seccao--linho pre__seccao" id="preco" data-seccao="Preço" aria-labelledby="t-preco">
    <div class="contentor pre__preco">
      <div class="pre__preco-texto">
        <p class="sobretitulo">Preço</p>
        <h2 id="t-preco">Um preço simples. <em>Vês o site antes de pagar.</em></h2>
        <p>A entrada inclui o primeiro ano, e pagas quando aprovares o site. A seguir, uma vez por ano, para o manter no ar.</p>
      </div>
      <div class="pre__preco-extra">
        <p class="pre__fundador"><strong>Queres ser dos primeiros?</strong> Em janeiro escolhemos 5 psicólogos para fazerem o site antes de todos, a preço de fundador: {{precoFundador}}&nbsp;€ de entrada e {{anuidadeFundador}}&nbsp;€ por ano. Inscreve-te e marca a caixa do piloto na confirmação.</p>
        <p class="pre__clinicas">Tens uma clínica? <a href="/clinicas">Vê o site para clínicas</a>.</p>
      </div>
      <div class="preco__cartao">
        <p class="preco__etiqueta">Preço de lançamento</p>
        <p class="preco__valor"><s class="preco__antes" aria-label="Em vez de {{preco}} euros">{{preco}}&nbsp;€</s><strong>{{precoLancamento}}&nbsp;€</strong><span>de entrada</span></p>
        <p class="preco__anual">E depois {{anuidadeLancamento}}&nbsp;€ por ano, enquanto renovares, se pedires o site nos {{diasPrecoLancamento}} dias a seguir à abertura. O preço normal é {{preco}}&nbsp;€ e {{anuidade}}&nbsp;€ por ano.</p>
        <a class="botao botao--primario botao--largo" href="#lista">Entrar na lista${SETA}</a>
      </div>
    </div>
  </section>
`;

const quem = `  <!-- ========== Quem está por trás: antes de abrir não há clientes nem testemunhos, e a confiança vem de uma pessoa.
       O nome é o dos termos (responsavel, em config.json) ========== -->
  <section class="seccao pre__seccao" id="quem" data-seccao="Quem está por trás" aria-labelledby="t-quem">
    <div class="contentor pre__quem">
      <div>
        <p class="sobretitulo">Quem está por trás</p>
        <h2 id="t-quem">Uma pessoa, <em>não uma plataforma</em>.</h2>
      </div>
      <div class="pre__carta">
        <p>Olá! Quem abre consultório costuma ter duas saídas para ter um site: semanas a lutar com um construtor de sites, ou centenas de euros a uma agência. E, no fim, muitas vezes, um site que não mostra a cédula, esquece o registo na ERS e continua a dizer «aceito novos pacientes» quando a agenda já encheu.</p>
        <p>O Consultório Aberto é a terceira saída. Respondes a umas perguntas, eu revejo o teu site à mão, linha a linha, contra as regras da Ordem, e só o publico quando o aprovares. A partir daí, mudas tu as vagas no telemóvel, num toque.</p>
        <p>Sou eu que leio e respondo a cada mensagem. Se quiseres saber mais antes de entrares na fila, escreve-me.</p>
        <p class="pre__assinatura">{{responsavel}}</p>
        <a class="botao botao--secundario botao--pequeno" href="{{mensagemLink}}">Enviar mensagem</a>
      </div>
    </div>
  </section>
`;

const perguntas = `  <!-- ========== As perguntas de quem ainda está a decidir se entra na lista ========== -->
  <section class="seccao seccao--linho pre__seccao" id="perguntas" data-seccao="Perguntas frequentes" aria-labelledby="t-perguntas">
    <div class="contentor perguntas-grelha">
      <div class="perguntas-grelha__lado">
        <p class="sobretitulo">Perguntas</p>
        <h2 id="t-perguntas">Perguntas <em>frequentes</em></h2>
      </div>
      <div class="perguntas">
        <details>
          <summary>Quando abrem?</summary>
          <p>No início de 2027. Quem está na lista sabe primeiro: o email do lançamento sai pela ordem da fila, e quem convida colegas passa à frente.</p>
        </details>
        <details>
          <summary>Quanto custa?</summary>
          <p>Para quem está na lista, {{precoLancamento}}&nbsp;€ de entrada, com o primeiro ano, e depois {{anuidadeLancamento}}&nbsp;€ por ano enquanto renovares. Só pagas depois de veres o site pronto e o aprovares.</p>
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
// A barra fixa do telemóvel só aparece quando o bilhete da lista sai do ecrã: por cima dele, tapava o formulário.
// Sem JavaScript fica escondida (o formulário está no primeiro ecrã, e a chamada no fim).
(() => {
  const barra = document.querySelector('.barra-movel');
  const bilhete = document.querySelector('.bilhete');
  if (!barra || !bilhete || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entrada]) => barra.classList.toggle('barra-movel--escondida', entrada.isIntersecting)).observe(bilhete);
})();
</script>`;
const rodape = chamadaERodape.replace(BARRA, '<div class="barra-movel barra-movel--escondida">').replace('{{{scriptOrigem}}}', `{{{scriptOrigem}}}\n${SCRIPT_DA_BARRA}`);
const pagina = `${cabeca}

${abertura}
${experimenta}

${inclui}
${desenhos}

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
