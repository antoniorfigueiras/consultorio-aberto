// Família Caderno: o caderno quadriculado em cima da mesa e o quadro de cortiça da sala de espera (maquete aprovada a
// 9/11/2026: pesquisa/maquetes-familias/caderno.html e caderno.md). Os separadores de índice são o menu; a primeira página
// tem o nome escrito à mão no cabeçalho da folha e uma colagem (a fotografia com fita-cola, a seta com a anotação, o
// post-it das vagas com as próximas horas e o do aviso); o botão de marcar é uma etiqueta de cartão; as horas livres
// ficam num horário da escola; as áreas e o «Para quem» levam vistos à mão; os serviços são fichas de cartolina com
// clip; o caminho até à consulta é um percurso tracejado; as perguntas são notas dobradas; os contactos são um anúncio
// com tiras para arrancar, num quadro de cortiça. Títulos em Fredoka, texto em Figtree e a Caveat só nas anotações
// curtas. As cores dos papéis são fixas (identidade/paleta.js, PAPEIS_DO_CADERNO); a caneta é o acento de cada site.
import { atributos, cru, html } from '../html.js';
import { ONDE } from '../../agenda/disponibilidade';
import { emCidade } from '../../textos/cidades.js';
import { recortes } from '../identidade/padroes.js';
import { atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import { atalhoDaHora, atributosDaHora, carasDaEquipa, escolhaDeQuem, imagemHtml, inicioPossivel, proximasHoras, semPartir } from './comuns.js';

// Os desenhos à mão, usados várias vezes (a página leva-os uma vez e cada sítio usa-os com <use>)
const DESENHOS = cru(
  '<svg class="desenhos" width="0" height="0" aria-hidden="true" focusable="false">' +
    '<symbol id="d-porta" viewBox="0 0 56 56"><path d="M15.5 49V9.8c0-1.5 1-2.6 2.4-2.7 7-.4 14-.3 20.8 0 1.3.1 2.2 1.2 2.2 2.6V49"/><path d="M20.5 13.5c5-.3 10-.2 15 .1l.2 11.6c-5 .3-10.1.3-15.2 0z"/><path d="M20.6 30.2c5-.2 10-.2 15 0l.1 12.5c-5 .2-10 .2-15.1 0z"/><circle cx="35.4" cy="28" r="1.3"/><path d="M8 49.4c13.4-.6 26.8-.6 40 0"/></symbol>' +
    '<symbol id="d-cadeira" viewBox="0 0 56 56"><path d="M14.5 29.5V19.2c0-4.8 3.8-8 8.6-8.1 3.4-.1 6.8-.1 10.2 0 4.8.1 8.3 3.4 8.3 8.2v10.2"/><path d="M8.8 31.2c0-3 2.2-5.1 5-5.1 2.9 0 5 2.1 5 5v4.4c6.2-.3 12.4-.3 18.5 0v-4.4c0-2.9 2.2-5 5-5s5 2.1 5 5.1v11.3c-12.8.4-25.6.4-38.4 0z"/><path d="M13.3 42.8v5.4M42.8 42.8v5.4"/></symbol>' +
    '<symbol id="d-ecra" viewBox="0 0 56 56"><path d="M11.6 13.6c0-1.3 1-2.2 2.3-2.3 9.4-.3 18.9-.3 28.3 0 1.2 0 2.2 1 2.2 2.2v22.6c-10.9.3-21.8.3-32.8 0z"/><path d="M5.8 40.2c14.8-.4 29.6-.4 44.4 0l-3.1 5.2c-12.7.4-25.4.4-38.1 0z"/><circle cx="28" cy="21.2" r="4.2"/><path d="M20.4 32.4c1.1-4 4.2-6.1 7.6-6.1s6.5 2.1 7.6 6.1"/></symbol>' +
    '<symbol id="d-pino" viewBox="0 0 56 56"><path d="M28 48.6c-8.6-10.4-13.6-18-13.6-24.9a13.6 13.6 0 0 1 27.2 0c0 6.9-5 14.5-13.6 24.9z"/><circle cx="28" cy="23.6" r="5"/><path d="M15.6 50.2c8.3-.5 16.5-.5 24.8 0"/></symbol>' +
    '<symbol id="d-relogio" viewBox="0 0 24 24"><circle cx="12" cy="12.4" r="8.6"/><path d="M12 7.4v5.2l3.3 2.1"/></symbol>' +
    '<symbol id="d-telefone" viewBox="0 0 24 24"><path d="M6.7 3.6l2.5-.3 1.6 4-2 1.7c1 2.2 2.6 3.8 4.8 4.8l1.6-2 4 1.6-.3 2.5c-.2 1.3-1.3 2.2-2.6 2.1C9.7 17.6 4.6 12.5 4.5 6.2c0-1.3.9-2.4 2.2-2.6z"/></symbol>' +
    '<symbol id="d-mensagem" viewBox="0 0 24 24"><path d="M4.4 5.4c5-.4 10.1-.4 15.2 0 .4 3.6.4 7.2 0 10.7-3.4.2-6.8.2-10.2.1l-4.6 3.6.3-3.7c-.6-3.6-.8-7.1-.7-10.7z"/></symbol>' +
    '<symbol id="d-seta-curta" viewBox="0 0 40 20"><path d="M3 11.2c10-1.9 20.4-2.2 31-.9"/><path d="M27.6 4.4l7 6-6.6 5.8"/></symbol>' +
    '<symbol id="d-clip" viewBox="0 0 26 62"><path d="M9 22v24a4 4 0 0 0 8 0V10.5a6 6 0 0 0-12 0V50a8 8 0 0 0 16 0V18"/></symbol>' +
    '</svg>',
);
const desenho = (nome, classe = '') => cru(`<svg class="desenho${classe ? ` ${classe}` : ''}" aria-hidden="true" focusable="false"><use href="#d-${nome}"/></svg>`);

// O visto à mão (com pathLength, para se desenhar ao descer) e a caixa da ficha de inscrição, em duas versões
const VISTO = cru('<svg class="visto" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path pathLength="1" d="M5.5 15.5c2.6 1.6 4.6 4.1 6.3 7.6 3.3-8.2 8.4-15 15.2-20.6"/></svg>');
const CAIXAS = [
  'M5 6.2c6.7-.9 14-1 21.6-.4.6 6.8.4 13.6.2 20.6-7.2.6-14.4.5-21.5.1-.6-6.9-.7-13.6-.3-20.3z',
  'M5.2 5.8c6.9-.6 14-.7 21.3-.2.7 7 .5 13.9.3 20.8-7.1.4-14.3.5-21.6 0-.4-6.9-.4-13.8 0-20.6z',
];
const caixa = (i) => cru(`<span class="caixa"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="caixa__quadrado" d="${CAIXAS[i % 2]}"/></svg>${VISTO}</span>`);

// A seta à mão da colagem, com a anotação ao lado, e a do tracejado entre as paragens do percurso (de pé no telemóvel,
// deitado no computador)
const SETA_DA_COLAGEM = cru('<svg class="seta" viewBox="0 0 120 88" aria-hidden="true" focusable="false"><path class="desenho" pathLength="1" d="M104 4c-1 24-15 44-38 55-14 7-31 10-50 10"/><path class="desenho" pathLength="1" d="M29 57L15 69l15 9"/></svg>');
const TRACOS = [
  ['M13 2c8 16-8 30 0 48s-8 32 0 48', 'M2 13c16-10 30 10 48 0s32 10 48 0'],
  ['M13 2c-8 16 8 30 0 48s8 32 0 48', 'M2 13c16 10 30-10 48 0s32-10 48 0'],
];
const traco = (i) =>
  cru(
    `<svg class="traco traco--em-pe" viewBox="0 0 26 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="${TRACOS[i % 2][0]}"/></svg>` +
      `<svg class="traco traco--deitado" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="${TRACOS[i % 2][1]}"/></svg>`,
  );

// "Psicóloga clínica" passa a "psicóloga clínica" no cabeçalho da folha; siglas como "PHDA" ficam como estão
const minuscula = (texto) => (texto.length > 1 && texto[1] === texto[1].toLowerCase() ? texto[0].toLowerCase() + texto.slice(1) : texto);
const primeiroNome = (nome) => String(nome).trim().split(/\s+/)[0] ?? '';
// O código postal nunca se parte a meio
const comCodigoPostal = (morada) => String(morada ?? '').split(/(\d{4}-\d{3})/).map((parte) => (/^\d{4}-\d{3}$/.test(parte) ? html`<span class="junto">${parte}</span>` : html`${parte}`));
const DIAS = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
// O dia no post-it, sem o mês (as próximas horas são desta semana ou da seguinte): «Quarta, 11»
const diaDoPostIt = (horario) => `${horario.dia.split(/[-,]/)[0]}, ${Number(horario.quando.slice(8, 10))}`;
const eOnline = (horario) => horario.onde === ONDE.online || horario.onde.endsWith(` · ${ONDE.online}`);
// Numa clínica, o primeiro nome de quem dá a hora (horario.onde: "Ana Primeira · No consultório")
const quemDaHora = (ctx, horario) => (ctx.clinica && horario.onde.includes(' · ') ? primeiroNome(horario.onde.split(' · ')[0]) : '');

/**
 * O marcador fluorescente por trás das áreas que o texto nomeia («…na ansiedade, nas dificuldades de aprendizagem…»):
 * só palavras inteiras, até quatro, pela ordem do texto. Sem nenhuma, o texto fica como está.
 */
function comMarcador(texto, palavras) {
  const baixo = texto.toLowerCase();
  const achados = [];
  for (const palavra of palavras) {
    const alvo = String(palavra).toLowerCase().trim();
    const i = alvo.length > 3 ? baixo.indexOf(alvo) : -1;
    if (i < 0) continue;
    const fim = i + alvo.length;
    const inteira = (i === 0 || !/\p{L}/u.test(baixo[i - 1])) && (fim >= baixo.length || !/\p{L}/u.test(baixo[fim]));
    if (inteira && !achados.some(([a, b]) => i < b && fim > a)) achados.push([i, fim]);
  }
  const escolhidos = achados.sort((a, b) => a[0] - b[0]).slice(0, 4);
  const partes = [];
  let ate = 0;
  for (const [a, b] of escolhidos) {
    partes.push(html`${texto.slice(ate, a)}<span class="marcado">${texto.slice(a, b)}</span>`);
    ate = b;
  }
  partes.push(html`${texto.slice(ate)}`);
  return partes;
}

// ---------- Os separadores de índice: o menu (uma fila no telemóvel; a borda direita do caderno, no computador) ----------
// Cada um com a sua cor (os separadores fixos da família). Os "largos" só aparecem no computador, onde há espaço.
function separadores(ctx) {
  return [
    ctx.horarios.length && ['#horarios', 'Horas', 1, false],
    ctx.paraQuem.length && ['#para-quem', 'Para quem', 2, true],
    ['#consultas', ctx.voz.sessoes, 3, false],
    (ctx.imagens.galeria.length || ctx.comoChegar.length) && ['#caminho', ctx.voz.espaco, 5, true],
    ctx.sobre.length && ['#sobre', ctx.voz.sobre, 4, true],
    ctx.perguntas.length && ['#perguntas', 'Perguntas', 2, true],
    ['#contactos', 'Contactos', 4, false],
  ].filter(Boolean);
}

function cabecalho(ctx, opcoes = {}) {
  const prefixo = opcoes.interior ? (ctx.ligacoes.linkInicio ?? '') : '';
  const marca = ctx.imagens.logotipo
    ? html`<img class="topo__logotipo" src="${ctx.imagens.logotipo.src}" alt="${ctx.nome}" height="44"${atributos({ 'data-tom': ctx.imagens.logotipo.tom })}>`
    : html`<span class="topo__monograma">${cru(ctx.identidade.monograma)}</span><span class="topo__nome${opcoes.interior ? '' : ' topo__nome--na-capa'}">${ctx.nome}</span>`;
  return html`<header class="topo">
  <a class="topo__marca" href="${prefixo}#inicio">${marca}</a>
  <nav class="separadores" aria-label="Principal">${separadores(ctx).map(
    ([destino, texto, cor, largo]) => html`<a class="separador separador--${cor}${largo ? ' separador--largo' : ''}" href="${prefixo}${destino}">${texto}</a>`,
  )}</nav>
  ${botao('botao--acento topo__marcar', ctx.botoes.principal)}
</header>`;
}

// O botão principal: uma etiqueta de cartão, com o furo e o fio (o fio e a ponta são desenhados no CSS)
const etiqueta = ({ texto, link, contacto }) =>
  html`<a class="botao botao--acento etiqueta" href="${link}"${atributos({ 'data-contacto': contacto })}><span class="etiqueta__furo" aria-hidden="true"></span>${texto}</a>`;
// O outro contacto, a tinta, com o desenho do que faz
const DESENHO_DO_CONTACTO = { telefone: 'telefone', whatsapp: 'mensagem', marcacao: 'seta-curta', lista: 'mensagem', rede: 'seta-curta' };
const ligacaoAMao = ({ texto, link, contacto }) =>
  html`<a class="a-tinta" href="${link}"${atributos({ 'data-contacto': contacto })}>${desenho(DESENHO_DO_CONTACTO[contacto] ?? 'seta-curta')}${texto}</a>`;

// O título de uma secção, com a anotação na margem (só no computador, onde a margem é larga)
const titulo = (id, texto, naMargem = '') =>
  html`${naMargem ? html`<p class="na-margem mao" aria-hidden="true">${naMargem}</p>` : ''}<h2 id="t-${id}">${texto}</h2>`;

// Duas secções lado a lado no computador (no telemóvel, uma por baixo da outra); com uma só, fica sozinha
const lado = (partes) => {
  const existentes = partes.filter(Boolean);
  return existentes.length > 1 ? html`<div class="par">${existentes}</div>` : existentes[0] ?? '';
};

function renderizar(ctx) {
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);
  const semente = ctx.identidade.semente;

  // ---------- A abertura: a primeira página do caderno (no computador, o caderno aberto, com a espiral ao meio) ----------
  // A ordem do HTML é a do telemóvel (e a do teclado): o cabeçalho da folha, a colagem, a frase, a etiqueta de marcar e o
  // texto. No computador, a colagem passa para a página da direita.
  const lugar = ctx.cidade ? emCidade(ctx.cidade) : ctx.online ? 'online' : '';
  let colada;
  let rotulo;
  if (inicio === 'retrato' && ctx.clinica) {
    // Numa clínica, as caras da equipa, cada uma numa fotografia com fita-cola e o primeiro nome escrito por baixo
    const caras = carasDaEquipa(ctx, 3);
    colada = html`<div class="colagem__caras colagem__caras--${caras.length}">${caras.map(
      (membro, i) => html`<figure class="colada colada--cara"><span class="fita" aria-hidden="true"></span>${imagemHtml(membro.imagem, { tamanhos: '(min-width: 960px) 150px, 30vw', prioridade: i === 0, largura: 300, altura: 375 })}<figcaption class="mao" aria-hidden="true">${primeiroNome(membro.nome)}</figcaption></figure>`,
    )}</div>`;
    rotulo = 'a equipa';
  } else if (inicio === 'retrato' || inicio === 'sala') {
    const fotografia = inicio === 'retrato' ? ctx.imagens.retrato : { ...ctx.imagens.galeria[0], alt: '' };
    colada = html`<figure class="colada"><span class="fita fita--esq" aria-hidden="true"></span><span class="fita fita--dir" aria-hidden="true"></span>${imagemHtml(fotografia, { tamanhos: '(min-width: 960px) 260px, 54vw', prioridade: true, largura: 520, altura: 650 })}</figure>`;
    rotulo = inicio === 'retrato' ? primeiroNome(ctx.nome) : ctx.clinica ? 'a clínica' : 'a sala';
  } else {
    // Sem fotografia: o monograma num cartão colado sobre recortes de papel gerados (nunca imagens geradas por IA)
    colada = html`<figure class="colada colada--monograma"><span class="fita fita--esq" aria-hidden="true"></span><span class="fita fita--dir" aria-hidden="true"></span><span class="colada__recortes" aria-hidden="true">${cru(recortes(`${semente}|colagem`))}<span class="colada__monograma">${cru(ctx.identidade.monograma)}</span></span></figure>`;
    rotulo = ctx.clinica ? 'a clínica' : primeiroNome(ctx.nome);
  }
  const anotacao = [rotulo, lugar].filter(Boolean).join(', ');

  // O post-it das vagas: o estado escrito à mão e as próximas três horas livres (atalhos para as da secção)
  const horas = proximasHoras(ctx, 3);
  const postItVagas =
    ctx.vagas.texto || horas.length
      ? html`<div class="post-it post-it--vagas">${
          ctx.vagas.texto ? html`<p class="post-it__vagas mao"><span class="ponto ponto--${ctx.vagas.estado}" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''
        }${
          horas.length
            ? html`<div class="post-it__proximas" data-com-horarios><p class="post-it__rotulo">Próximas horas livres</p><ol class="post-it__horas">${horas.map((horario) => {
                const pormenor = [quemDaHora(ctx, horario), eOnline(horario) ? 'online' : ''].filter(Boolean).join(' · ');
                return html`<li><a${atalhoDaHora(horario)}><span class="post-it__dia">${diaDoPostIt(horario)}</span><b>${horario.hora}</b>${pormenor ? html`<small aria-hidden="true">${pormenor}</small>` : ''}<span class="so-leitor">, ${horario.onde}</span></a></li>`;
              })}</ol><a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a></div>`
            : ''
        }</div>`
      : '';
  // O post-it do aviso (férias, ausências), cor-de-rosa: aparece e some com as datas, como o aviso do topo
  const postItAviso = ctx.aviso
    ? html`<aside class="post-it post-it--rosa" aria-label="Aviso"${atributosDoAviso(ctx.aviso)}><p class="post-it__titulo mao" aria-hidden="true">aviso</p><p>${ctx.aviso.texto}</p></aside>`
    : '';

  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const partes = [
    DESENHOS,
    html`<section class="rosto rosto--${inicio}" id="inicio" aria-labelledby="t-inicio">
  <p class="folha-nome"><span class="folha-nome__rotulo">Nome</span> <span class="folha-nome__nome mao">${ctx.nome}</span> <span class="folha-nome__titulo mao">· ${minuscula(ctx.titulo)}</span></p>
  <div class="colagem">
    ${colada}
    <p class="anotacao mao" aria-hidden="true"><span class="anotacao__texto">${anotacao}</span>${SETA_DA_COLAGEM}</p>
    ${postItVagas}
    ${postItAviso}
  </div>
  <h1 id="t-inicio">${semPartir(ctx.frase)}</h1>
  <div class="acoes acoes--rosto">${etiqueta(ctx.botoes.principal)}${ligacaoAMao(ctx.botoes.secundario)}</div>
  <div class="rosto__texto"><p>${comMarcador(ctx.apresentacao, ctx.areas)}</p>${linguas}</div>
  <ul class="rotulos" aria-label="Em resumo">${ctx.selos.map((selo) => html`<li>${selo}</li>`)}</ul>
  <span class="argolas" aria-hidden="true"></span>
</section>`,
  ];

  // ---------- A folha: as secções, numa folha quadriculada com uma margem larga para as anotações ----------
  const folha = [];

  // Os horários livres: um horário da escola, com uma coluna por dia (o cabeçalho na cor de um separador) e as horas
  // pintadas a marcador. Os dias que ficam sem horas (passaram, ou são de outra pessoa no «Com quem?») saem no CSS.
  if (ctx.horarios.length) {
    const dias = [];
    for (const horario of ctx.horarios) {
      const dia = horario.quando.slice(0, 10);
      if (dias.at(-1)?.dia !== dia) dias.push({ dia, horario, horas: [] });
      dias.at(-1).horas.push(horario);
    }
    const algumaOnline = ctx.horarios.some(eOnline);
    const algumaNoConsultorio = ctx.horarios.some((horario) => !eOnline(horario));
    folha.push(
      seccao(
        'horarios',
        html`${titulo('horarios', 'Horários livres', 'próximos dias')}<p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ul class="horario">${dias.map(
        ({ dia, horario, horas: doDia }, i) => html`<li class="horario__dia separador--${(i % 5) + 1}"><p class="horario__cabeca"><span aria-hidden="true">${DIAS[new Date(`${dia}T12:00:00Z`).getUTCDay()]}</span><b aria-hidden="true">${Number(dia.slice(8, 10))}</b><span class="so-leitor">${horario.dia}</span></p><ul class="horario__vagas">${doDia.map((hora) => {
          const pormenor = [quemDaHora(ctx, hora), eOnline(hora) ? 'online' : ''].filter(Boolean);
          return html`<li${atributosDaHora(hora)}><a href="${hora.link}" data-contacto="horario">${hora.hora}${pormenor.map((parte) => html`<small aria-hidden="true">${parte}</small>`)}<span class="so-leitor">, ${hora.onde}</span></a></li>`;
        })}</ul></li>`,
      )}</ul>
      ${algumaOnline && algumaNoConsultorio ? html`<p class="legenda">As horas com «online» são por videochamada; as outras, no consultório.</p>` : ''}`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // Para quem: a ficha de inscrição com as caixas assinaladas; as áreas: cada uma com o visto na margem, como num caderno
  // corrigido (com o texto da área por baixo do nome, quando o tem)
  folha.push(
    lado([
      ctx.paraQuem.length && seccao('para-quem', html`${titulo('para-quem', 'Para quem')}<ul class="caixas">${ctx.paraQuem.map((publico, i) => html`<li>${caixa(i)}<span>${publico}</span></li>`)}</ul>`),
      ctx.areas.length &&
        seccao(
          'ajuda',
          html`${titulo('ajuda', voz.ajuda)}<ul class="corrigidas">${ctx.areas.map(
            (area) => html`<li>${VISTO}<h3>${area}</h3>${ctx.textosDasAreas[area] ? html`<p class="corrigidas__texto">${ctx.textosDasAreas[area]}</p>` : ''}</li>`,
          )}</ul>`,
        ),
    ]),
  );

  // A equipa: uma ficha por pessoa, com a fotografia colada (ou as iniciais num post-it)
  if (ctx.equipa.length) {
    folha.push(
      seccao(
        'equipa',
        html`${titulo('equipa', 'A equipa')}<ul class="fichas-equipa">${ctx.equipa.map(
          (membro) => html`<li class="ficha-pessoa">${
            membro.imagem
              ? html`<figure class="colada colada--pessoa"><span class="fita" aria-hidden="true"></span>${imagemHtml(membro.imagem, { tamanhos: '120px', largura: 240, altura: 300 })}</figure>`
              : html`<span class="ficha-pessoa__iniciais" aria-hidden="true">${membro.iniciais}</span>`
          }<div class="ficha-pessoa__texto"><h3>${membro.nome}</h3><p class="ficha-pessoa__titulo">${membro.titulo}</p><p class="ficha-pessoa__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p>${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="ficha-pessoa__areas">${membro.areas.join(' · ')}</p>` : ''}</div></li>`,
        )}</ul>`,
      ),
    );
  }

  // As consultas: fichas de cartolina presas com um clip (o nome, a duração com um relógio e o preço) e os dados práticos
  folha.push(
    seccao(
      'consultas',
      html`${titulo('consultas', voz.sessoes, 'preços')}<ul class="cartolinas">${ctx.servicos.map(
        (servico) => html`<li class="cartolina">${desenho('clip', 'cartolina__clip')}<h3>${servico.nome}</h3><p class="cartolina__dados">${
          servico.duracao ? html`<span class="cartolina__duracao">${desenho('relogio')}${servico.duracao}</span>` : html`<span></span>`
        }${servico.preco ? html`<span class="cartolina__preco">${servico.preco}</span>` : ''}</p>${
          servico.modo || servico.nota ? html`<p class="cartolina__nota">${[servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
        }</li>`,
      )}</ul>
      <dl class="pautas">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, <span class="junto">n.º ${ctx.dados.cedula}</span></dd></div>`}
      </dl>`,
    ),
  );

  // O caminho até à consulta: um percurso tracejado (a morada, o que a pessoa escreveu em «Como chegar» e, com consultas
  // online, a videochamada como outra chegada), e as fotografias do espaço coladas ao lado
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    // A primeira paragem é a morada (com o primeiro parágrafo de «Como chegar»), as outras são os parágrafos seguintes: a
    // porta e a sala de espera. Só com a videochamada (sem morada nem «Como chegar»), não há percurso.
    const DESENHOS_DAS_PARAGENS = ['pino', 'porta', 'cadeira', 'cadeira'];
    const paragens = [];
    if (ctx.contactos.morada) paragens.push({ desenho: 'pino', titulo: comCodigoPostal(ctx.contactos.morada), texto: ctx.comoChegar[0], mapa: ctx.contactos.mapa });
    for (const texto of ctx.comoChegar.slice(ctx.contactos.morada ? 1 : 0)) paragens.push({ desenho: DESENHOS_DAS_PARAGENS[paragens.length], texto });
    if (ctx.passosOnline.length && paragens.length) paragens.push({ desenho: 'ecra', ou: true, titulo: 'De casa, por videochamada', texto: `Também há ${voz.sessoes.toLowerCase()} online.`, online: true });
    folha.push(
      seccao(
        'caminho',
        html`${titulo('caminho', voz.espaco, ctx.cidade || 'o caminho')}${
          paragens.length
            ? html`<ol class="percurso percurso--${paragens.length}">${paragens.map(
                (paragem, i) => html`<li class="paragem${paragem.ou ? ' paragem--ou' : ''}"><span class="paragem__marca" aria-hidden="true">${desenho(paragem.desenho)}${i < paragens.length - 1 ? traco(i) : ''}</span><div class="paragem__texto">${
                  paragem.ou ? html`<span class="ou mao" aria-hidden="true">ou</span>` : ''
                }${paragem.titulo ? html`<h3>${paragem.titulo}</h3>` : ''}${paragem.texto ? html`<p>${semPartir(paragem.texto)}</p>` : ''}${
                  paragem.mapa ? html`<p><a href="${paragem.mapa}" rel="noopener">Ver no mapa</a></p>` : ''
                }${paragem.online ? html`<p><a href="#online">Como são as ${voz.sessoes.toLowerCase()} online</a></p>` : ''}</div></li>`,
              )}</ol>`
            : ''
        }${
          galeria.length
            ? html`<ul class="coladas coladas--${galeria.length}">${galeria.map(
                (foto) => html`<li><figure class="colada"><span class="fita fita--esq" aria-hidden="true"></span><span class="fita fita--dir" aria-hidden="true"></span>${imagemHtml(foto, { tamanhos: '(min-width: 960px) 300px, 80vw', largura: 600, altura: 450 })}</figure></li>`,
              )}</ul>`
            : ''
        }`,
      ),
    );
  }

  // Como trabalho: o texto corrido
  if (ctx.comoTrabalho.length) folha.push(seccao('como-trabalho', html`${titulo('como-trabalho', voz.comoTrabalho)}<div class="texto">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div>`));

  // A primeira consulta e as consultas online, lado a lado no computador
  folha.push(
    lado([
      ctx.primeiraConsulta && seccao('primeira-consulta', html`${titulo('primeira-consulta', voz.primeira, '1.ª vez')}<div class="texto"><p>${ctx.primeiraConsulta}</p></div>`),
      ctx.passosOnline.length &&
        seccao(
          'online',
          html`${desenho('ecra', 'com-desenho__desenho')}<div>${titulo('online', voz.online)}${
            ctx.comoOnline.length
              ? html`<div class="texto">${ctx.comoOnline.map((p) => html`<p>${p}</p>`)}</div>`
              : html`<p class="intro">${voz.introOnline}</p><ol class="passos-a-mao">${ctx.passosOnline.map(
                  (passo, i) => html`<li><span class="passos-a-mao__numero mao" aria-hidden="true">${i + 1}.</span><div><h3>${passo.titulo}</h3><p>${passo.texto}</p></div></li>`,
                )}</ol>`
          }</div>`,
          { classe: 'com-desenho' },
        ),
    ]),
  );

  // Sobre: o texto e a formação numa ficha pautada, presa com fita-cola; e quando não é a pessoa certa, ao lado
  folha.push(
    lado([
      ctx.sobre.length &&
        seccao(
          'sobre',
          html`${titulo('sobre', voz.sobre)}<div class="texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
            ctx.formacao.length ? html`<div class="pautada"><span class="fita" aria-hidden="true"></span><h3>Formação</h3><ul>${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></div>` : ''
          }`,
        ),
      ctx.quandoNao.length && seccao('quando-nao', html`${titulo('quando-nao', voz.quandoNao)}<ul class="desvios">${ctx.quandoNao.map((linha) => html`<li>${desenho('seta-curta')}<span>${linha}</span></li>`)}</ul>`),
    ]),
  );

  // Os textos: folhas arrancadas do caderno (os três mais recentes), e os outros numa lista
  if (ctx.textos.length) {
    folha.push(
      seccao(
        'textos',
        html`${titulo('textos', 'Textos')}<ul class="arrancadas arrancadas--${Math.min(ctx.textos.length, 3)}">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li class="arrancada"><a href="${texto.link}"><span class="arrancada__data">${texto.data}</span><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="arrancada__ler">Ler o texto ${desenho('seta-curta')}</span></a></li>`,
        )}</ul>${ctx.textos.length > 3 ? html`<ul class="outros-textos">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''}`,
      ),
    );
  }

  // As perguntas: notas dobradas, com o canto que se desfaz quando a nota abre (sem JavaScript)
  if (ctx.perguntas.length) {
    folha.push(
      seccao(
        'perguntas',
        html`${titulo('perguntas', 'Perguntas frequentes', 'dúvidas?')}<div class="notas">${ctx.perguntas.map(({ pergunta, resposta }) => html`<details class="nota"><summary>${pergunta}</summary><p>${resposta}</p></details>`)}</div>`,
      ),
    );
  }
  partes.push(html`<div class="folha">${folha}</div>`);

  // ---------- Os contactos: o quadro de cortiça, com o anúncio de tiras para arrancar ----------
  // As tiras levam o telefone (numa clínica, o da clínica); sem telefone, o WhatsApp; sem nenhum, não há tiras e o anúncio
  // fica com o email. Só a primeira tira se lê e se alcança com o teclado: as outras são iguais.
  const whatsapp = [ctx.botoes.principal, ...ctx.botoes.contactos].find((opcao) => opcao.contacto === 'whatsapp');
  const numero = ctx.dados.telefone || (whatsapp ? ctx.dados.whatsapp : '');
  const paraAsTiras = numero
    ? {
        numero: String(numero).replace(/^\+351\s*/, ''),
        link: ctx.dados.telefone ? ctx.contactos.telLink : whatsapp.link,
        contacto: ctx.dados.telefone ? 'telefone' : 'whatsapp',
        quem: ctx.dados.telefone ? (ctx.clinica ? '' : primeiroNome(ctx.nome)) : 'WhatsApp',
      }
    : null;
  const tiraTexto = paraAsTiras && ((paraAsTiras.quem ? paraAsTiras.quem.length + 3 : 0) + paraAsTiras.numero.length <= 22 ? paraAsTiras.quem : '');
  const tiras = paraAsTiras
    ? html`<div class="tiras">${Array.from({ length: 8 }, (_, i) =>
        [2, 6].includes(i)
          ? html`<span class="tira tira--arrancada" aria-hidden="true"></span>`
          : html`<a class="tira" href="${paraAsTiras.link}" data-contacto="${paraAsTiras.contacto}"${
              i === 0 ? atributos({ 'aria-label': `${paraAsTiras.contacto === 'telefone' ? 'Ligar para o' : 'Enviar mensagem para o'} ${numero}` }) : atributos({ 'aria-hidden': 'true', tabindex: '-1' })
            }><span>${tiraTexto ? html`<i>${tiraTexto}</i> · ` : ''}${paraAsTiras.numero}</span></a>`,
      )}</div>`
    : '';
  const [primeiroContacto, ...outrosContactos] = ctx.botoes.contactos;
  partes.push(
    html`<section class="quadro" id="contactos" aria-labelledby="t-contactos"><div class="quadro__conteudo">
      <div class="anuncio${paraAsTiras ? '' : ' anuncio--sem-tiras'}">
        <div class="anuncio__papel">
          <span class="alfinete" aria-hidden="true"></span>
          <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
          ${ctx.botoes.notaContactos ? html`<p class="anuncio__nota">${ctx.botoes.notaContactos}</p>` : ''}
          <div class="acoes">${etiqueta(primeiroContacto)}${outrosContactos.map(ligacaoAMao)}</div>
          ${ctx.urgencias ? urgenciasHtml() : ''}
          <dl class="anuncio__dados">
            ${ctx.contactos.telefone ? html`<div><dt>Telefone</dt><dd><a href="${ctx.contactos.telLink}" data-contacto="telefone">${ctx.contactos.telefone}</a></dd></div>` : ''}
            <div><dt>Email</dt><dd><a href="mailto:${ctx.contactos.email}" data-contacto="email">${ctx.contactos.email}</a></dd></div>
            ${ctx.contactos.morada ? html`<div><dt>Morada</dt><dd>${comCodigoPostal(ctx.contactos.morada)}${ctx.contactos.mapa ? html`<br><a href="${ctx.contactos.mapa}" rel="noopener">Ver no mapa</a>` : ''}</dd></div>` : ''}
          </dl>
        </div>
        ${tiras}
      </div>
      <div class="quadro__lado">
        <div class="cartao-pautado">
          <span class="alfinete" aria-hidden="true"></span>
          ${ctx.horario.length ? html`<h3>Horário</h3><p>${ctx.horario.map((linha, i) => html`${i ? html`<br>` : ''}${linha}`)}</p>` : ''}
          <h3>Onde</h3><p>${ctx.consultasOnde}</p>
        </div>
        ${
          ctx.vagas.texto || ctx.horarios.length
            ? html`<div class="post-it post-it--quadro">${ctx.vagas.texto ? html`<p class="post-it__vagas mao"><span class="ponto ponto--${ctx.vagas.estado}" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''}${
                ctx.horarios.length ? html`<a class="post-it__mais mao" href="#horarios" data-com-horarios>ver as horas livres ${desenho('seta-curta')}</a>` : ''
              }</div>`
            : ''
        }
        ${ctx.aviso ? html`<aside class="post-it post-it--rosa post-it--quadro" aria-label="Aviso"${atributosDoAviso(ctx.aviso)}><p class="post-it__titulo mao" aria-hidden="true">aviso</p><p>${ctx.aviso.texto}</p></aside>` : ''}
      </div>
    </div></section>`,
  );
  return html`${partes}`;
}

export default {
  nome: 'caderno',
  preload: ['fredoka-v1.woff2', 'figtree-v1.woff2'],
  letras: ['fredoka-v1.woff2', 'fredoka-v1-ext.woff2', 'caveat-v1.woff2', 'caveat-v1-ext.woff2', 'figtree-v1.woff2', 'figtree-v1-ext.woff2'],
  licencas: ['LICENCA-fredoka.txt', 'LICENCA-caveat.txt', 'LICENCA-figtree.txt'],
  ritmo: ['papel'],
  cabecalho,
  renderizar,
};
