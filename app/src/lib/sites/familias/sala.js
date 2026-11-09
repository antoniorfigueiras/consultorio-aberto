// Família Sala: entrar numa sala calma (maquete aprovada a 9/11/2026: pesquisa/maquetes-familias/sala.html e sala.md).
// É exclusiva da psicologia (identidade/propostas.js, EXCLUSIVAS). O primeiro ecrã é a entrada do consultório: na parede,
// a placa de latão com o nome e, por baixo, a linha das vagas; ao lado, a porta aberta para quem chega e, no vão, o
// retrato recortado no rosto (sem retrato, a sala; numa clínica, as caras da equipa ou a sala; sem fotografias, só a
// luz). Pela página fora, o sol de uma janela cai na parede e muda de ângulo de secção para secção, e as secções são
// objetos da sala: a placa do horário, a estante das áreas, os cartões de visita no balcão, o caminho de porta em porta,
// as duas cadeiras, a janela da primeira consulta, o ecrã do online, a parede com o retrato e os diplomas, as placas de
// direção, as cartas das perguntas e a campainha dos contactos; o rodapé é um rodapé (o de pagina.js, com a madeira no
// CSS). Títulos em Spectral, texto em Figtree. A areia, o latão e a madeira são fixos (identidade/paleta.js,
// PECAS_DA_SALA); o acento é o de cada site. Na psicologia diz-se sempre «consulta».
import { atributos, cru, html } from '../html.js';
import { ONDE } from '../../agenda/disponibilidade';
import { atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import { atributosDaHora, carasDaEquipa, diaCurto, escolhaDeQuem, imagemHtml, inicioPossivel, listaEmTexto, menuHtml, semPartir, servicoDaPrimeira } from './comuns.js';

// Os ícones de traço, usados várias vezes (a página leva-os uma vez e cada sítio usa-os com <use>)
const ICONES = cru(
  '<svg class="icones" width="0" height="0" aria-hidden="true" focusable="false">' +
    '<symbol id="s-relogio" viewBox="0 0 24 24"><circle cx="12" cy="12.5" r="8.5"/><path d="M12 7.5v5l3.2 2"/></symbol>' +
    '<symbol id="s-telefone" viewBox="0 0 24 24"><path d="M6.7 3.6l2.5-.3 1.6 4-2 1.7c1 2.2 2.6 3.8 4.8 4.8l1.6-2 4 1.6-.3 2.5c-.2 1.3-1.3 2.2-2.6 2.1C9.7 17.6 4.6 12.5 4.5 6.2c0-1.3.9-2.4 2.2-2.6z"/></symbol>' +
    '<symbol id="s-mensagem" viewBox="0 0 24 24"><path d="M4.5 5.5h15v10h-9l-4.5 3.5v-3.5h-1.5z"/></symbol>' +
    '<symbol id="s-calendario" viewBox="0 0 24 24"><path d="M4.5 6.5h15v13h-15z"/><path d="M4.5 10.5h15M8.5 4v4M15.5 4v4"/></symbol>' +
    '<symbol id="s-ecra" viewBox="0 0 24 24"><path d="M4.5 5.5h15v10h-15z"/><path d="M2.5 18.5h19"/></symbol>' +
    '<symbol id="s-seta" viewBox="0 0 40 20"><path d="M3 10h32"/><path d="M28 4l7 6-7 6"/></symbol>' +
    '</svg>',
);
const icone = (nome) => cru(`<svg class="icone" aria-hidden="true" focusable="false"><use href="#s-${nome}"/></svg>`);
const ICONE_DO_CONTACTO = { telefone: 'telefone', whatsapp: 'mensagem', lista: 'mensagem', marcacao: 'calendario', rede: 'seta' };

// A porta aberta, em traço fino (as medidas da maquete, num quadro de 300 × 472): o rodapé da parede e o chão de ponta a
// ponta, a luz que sai pelo vão e cai no chão, o aro e a folha aberta para quem chega (a ponta livre está mais perto,
// por isso é mais alta e tapa o vão de cima a baixo: sem triângulos de fundo), com os almofadados e o puxador
const PORTA = cru(
  '<svg class="porta__desenho" viewBox="0 0 300 472" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="sala-luz-chao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="porta__luz-1"/><stop offset="1" class="porta__luz-2"/></linearGradient></defs>' +
    '<path class="porta__rodape" d="M-1200 418H20V430H-1200ZM280 418H900V430H280Z"/>' +
    '<path class="porta__traco" d="M-1200 430H900"/>' +
    '<path class="porta__luz-chao" d="M112 430.5L266 430.5L250 472L70 472Z" fill="url(#sala-luz-chao)"/>' +
    '<path class="porta__aro" d="M20 430V14h260v416h-14V28H34v402z"/>' +
    '<path class="porta__traco" d="M20 430V14h260v416M34 430V28h232v402"/>' +
    '<path class="porta__traco porta__fino" d="M25.5 430V19.5h249v410.5"/>' +
    '<g class="porta__folha">' +
    '<path class="porta__face" d="M34 28L104 16V444L34 430Z"/>' +
    '<path class="porta__canto" d="M104 16L112 17V443L104 444Z"/>' +
    '<path class="porta__traco porta__fino" d="M42 55L96 47.1V204.3L42 204.8ZM47 60.4L91 54.2V198.1L47 198.7ZM42 241.3L96 242.7V412.7L42 403.3ZM47 247.5L91 248.8V405.4L47 398ZM99 240.7v4"/>' +
    '<path class="porta__traco porta__puxador" d="M99 229.9L91.5 230.9"/>' +
    '<circle class="porta__roseta" cx="99" cy="229.9" r="2.8"/>' +
    '</g></svg>',
);

// Os desenhos de traço do caminho, cada um dentro de um vão (com pathLength, para se desenharem ao descer)
const traco = (caminhos) => cru(`<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${caminhos.map((d) => `<path pathLength="1" d="${d}"/>`).join('')}</svg>`);
const DESENHOS = {
  rua: traco(['M10 58V12h28v46', 'M15 18h6v7h-6zM27 18h6v7h-6zM15 31h6v7h-6zM27 31h6v7h-6z', 'M20 58V47h8v11', 'M51 58V24', 'M46 24h10l-1.8-6h-6.4z']),
  porta: traco(['M18 58V14h26v44', 'M22 58V18h18v40', 'M36 38h.01']),
  cadeira: traco(['M13 36V24c0-3 2-5 5-5h16c3 0 5 2 5 5v12', 'M9 39a4 4 0 0 1 8 0v4h18v-4a4 4 0 0 1 8 0v10H9z', 'M13 49v9M39 49v9', 'M54 58V24', 'M48 24h12l-2.5-8h-7z']),
  ecra: traco(['M14 22h36v24H14z', 'M8 50h48l-3 5H11z', 'M19 27h12v14H19zM33 27h12v14H33z']),
};

// As duas cadeiras de perfil, uma em frente da outra, com a mesa baixa e uma planta (Como trabalho)
const CADEIRA = '<path pathLength="1" d="M18 32L33 30L44 92L29 94Z"/><path pathLength="1" d="M31 92H92Q96 92 96 96V102Q96 106 92 106H35Q31 106 31 102Z"/><path pathLength="1" d="M41 76H94M90 76V92"/><path pathLength="1" d="M39 106L31 132M88 106L96 132"/>';
const CADEIRAS = cru(
  '<svg class="cadeiras" viewBox="0 0 320 140" aria-hidden="true" focusable="false">' +
    '<path pathLength="1" d="M0 132H320"/>' +
    `<g>${CADEIRA}</g><g transform="matrix(-1 0 0 1 320 0)">${CADEIRA}</g>` +
    '<path pathLength="1" d="M138 94H182M142 94V132M178 94V132M142 116H178"/><path pathLength="1" d="M151 78H169L166 94H154Z"/><path pathLength="1" d="M160 78V58"/>' +
    '<path pathLength="1" d="M160 72C156 64 149 60 140 60C145 66 151 70 160 72Z"/><path pathLength="1" d="M160 66C162 57 169 51 179 50C175 57 168 63 160 66Z"/>' +
    '</svg>',
);
// O vaso no fim da prateleira da estante
const PLANTA = cru(
  '<svg class="estante__planta" viewBox="0 0 46 62" aria-hidden="true" focusable="false"><path d="M12 44h22l-3 17H15z"/><path d="M23 44V24"/><path d="M23 34c-3-8-10-12-18-12 4 5 10 9 18 12z"/><path d="M23 28c2-9 9-15 18-16-3 6-9 12-18 16z"/><path d="M23 24c-1-7 1-14 6-20 2 7 0 14-6 20z"/></svg>',
);
// O arame do retrato pendurado (Sobre mim) e a base do portátil (Consultas online)
const ARAME = cru('<svg class="pendurado__arame" viewBox="0 0 200 46" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M2 46L100 4L198 46"/></svg>');
const BASE_DO_PORTATIL = cru('<svg class="portatil__base" viewBox="0 0 400 16" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M0 .5H400L390 15.5H10Z"/></svg>');

const primeiroNome = (nome) => String(nome).trim().split(/\s+/)[0] ?? '';
const eOnline = (horario) => horario.onde === ONDE.online || horario.onde.endsWith(` · ${ONDE.online}`);
// Numa clínica, o primeiro nome de quem dá a hora (horario.onde: "Ana Primeira · No consultório")
const quemDaHora = (ctx, horario) => (ctx.clinica && horario.onde.includes(' · ') ? primeiroNome(horario.onde.split(' · ')[0]) : '');
// O código postal nunca se parte a meio
const comCodigoPostal = (morada) => String(morada ?? '').split(/(\d{4}-\d{3})/).map((parte) => (/^\d{4}-\d{3}$/.test(parte) ? html`<span class="junto">${parte}</span>` : html`${parte}`));
// Na frase de abertura, as palavras de uma ou duas letras («em», «e», «a») ficam com a seguinte, para nenhuma linha
// acabar nelas (na maquete, «em&nbsp;Braga»)
const comCurtasJuntas = (texto) => String(texto ?? '').replace(/(?<=^|\s)(\p{L}{1,2}) (?=\p{L})/gu, '$1 ');
// O ponto de foco e a proporção do retrato, como variáveis do vão: o CSS recorta-o no rosto (sem scripts)
const noRosto = (imagem) => {
  const [fx, fy] = imagem.foco ?? [50, 35];
  return `--fx:${fx / 100};--fy:${fy / 100};--proporcao:${Math.round((imagem.proporcao || 0.8) * 1000) / 1000}`;
};

function cabecalho(ctx, opcoes = {}) {
  const prefixo = opcoes.interior ? (ctx.ligacoes.linkInicio ?? '') : '';
  const marca = ctx.imagens.logotipo
    ? html`<img class="topo__logotipo" src="${ctx.imagens.logotipo.src}" alt="${ctx.nome}" height="44"${atributos({ 'data-tom': ctx.imagens.logotipo.tom })}>`
    : html`<span class="topo__monograma">${cru(ctx.identidade.monograma)}</span><span class="topo__nome${opcoes.interior ? '' : ' topo__nome--na-capa'}">${ctx.nome}</span>`;
  // A morada à porta, só no computador (sem morada, onde dá consultas)
  return html`<header class="topo">
  <a class="topo__marca" href="${prefixo}#inicio">${marca}</a>
  <p class="topo__morada">${ctx.contactos.morada || (ctx.online ? `${ctx.voz.sessoes} online` : ctx.cidade)}</p>
  ${menuHtml(ctx, prefixo)}
</header>`;
}

// O outro contacto, a tinta, com o ícone do que faz (no início, o telefone leva o número: «Ligar · 900 000 000»)
const ligacao = ({ texto, link, contacto }, comTexto = texto) =>
  html`<a class="ligar" href="${link}"${atributos({ 'data-contacto': contacto })}>${icone(ICONE_DO_CONTACTO[contacto] ?? 'seta')}${comTexto}</a>`;

function renderizar(ctx) {
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);

  // Cada secção com o sol da janela na sua hora (--sol, de 0 à chegada a 14 ao fim da tarde; o CSS muda-lhe o sítio, a
  // inclinação e a cor)
  let hora = 0;
  const parte = (id, conteudo, opcoes = {}) => seccao(id, conteudo, { ...opcoes, extra: { ...opcoes.extra, style: `--sol:${++hora}` } });

  // ---------- A entrada: a parede com a placa e as vagas, e a porta aberta ----------
  // No vão: o retrato (recortado no rosto pelo foco da fotografia); numa clínica, as caras da equipa, umas por cima das
  // outras; sem retrato, a sala; sem fotografias, só a luz
  let noVao = '';
  let rosto = '';
  if (inicio === 'retrato' && ctx.clinica) {
    const caras = carasDaEquipa(ctx, 3);
    noVao = html`<div class="porta__caras porta__caras--${caras.length}">${caras.map((membro, i) => imagemHtml(membro.imagem, { tamanhos: '(min-width: 960px) 230px, 34vw', prioridade: i === 0, largura: 400, altura: 400 }))}</div>`;
  } else if (inicio === 'retrato') {
    noVao = imagemHtml(ctx.imagens.retrato, { tamanhos: '(min-width: 960px) 540px, 80vw', prioridade: true, largura: 1200, altura: 1500, classe: 'porta__retrato' });
    rosto = noRosto(ctx.imagens.retrato);
  } else if (inicio === 'sala') {
    noVao = imagemHtml(ctx.imagens.galeria[0], { tamanhos: '(min-width: 960px) 390px, 58vw', prioridade: true, largura: 600, altura: 800, classe: 'porta__foto' });
  }

  // Na parede: a placa do nome (numa clínica, a da clínica e uma pequena por profissional: com mais de quatro, as três
  // primeiras e «e mais 2 na equipa»), a linha das vagas (sem vagas, «Lista de espera», e a porta continua aberta) e a
  // ligação para as horas
  const pessoas = ctx.clinica ? (ctx.equipa.length > 4 ? ctx.equipa.slice(0, 3) : ctx.equipa) : [];
  const placasDaEquipa = pessoas.length
    ? html`<ul class="placas" aria-label="Na clínica">${pessoas.map((membro) => html`<li class="placa placa--pequena">${membro.nome}</li>`)}${
        ctx.equipa.length > pessoas.length ? html`<li class="placas__mais"><a href="#equipa">e mais ${ctx.equipa.length - pessoas.length} na equipa</a></li>` : ''
      }</ul>`
    : '';
  const textoDasVagas = ctx.vagas.estado === 'nao' ? 'Lista de espera' : ctx.vagas.texto;
  const telefone = String(ctx.contactos.telefone ?? '').replace(/^\+351\s*/, '');
  const { secundario } = ctx.botoes;

  const partes = [
    ICONES,
    html`<section class="entrada entrada--${inicio}" id="inicio" aria-labelledby="t-inicio" style="--sol:0">
  <div class="entrada__grelha">
    <div class="entrada__cena">
      <div class="parede">
        <p class="placa"><span class="placa__nome">${ctx.nome}</span><span class="placa__titulo">${ctx.titulo}</span></p>
        ${placasDaEquipa}
        ${textoDasVagas ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${textoDasVagas}</p>` : ''}
        ${ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''}
      </div>
      <div class="porta">
        <div class="porta__sala"><div class="porta__vao"${atributos({ style: rosto || false })}>${noVao}</div></div>
        ${PORTA}
      </div>
    </div>
    <div class="entrada__texto">
      <h1 id="t-inicio">${semPartir(comCurtasJuntas(ctx.frase))}</h1>
      <div class="acoes">${botao('botao--acento', ctx.botoes.principal)}${ligacao(secundario, secundario.contacto === 'telefone' && telefone ? `${secundario.texto} · ${telefone}` : secundario.texto)}</div>
      ${ctx.aviso ? html`<aside class="aviso" aria-label="Aviso"${atributosDoAviso(ctx.aviso)}>${icone('calendario')}<p>${ctx.aviso.texto}</p></aside>` : ''}
      <p class="entrada__apresentacao">${ctx.apresentacao}</p>
      ${ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : ''}
    </div>
  </div>
</section>`,
  ];

  // ---------- Os horários livres: a placa do horário, à porta (as próximas horas por dia e o horário da semana no fundo) ----------
  // Os dias que ficam sem horas (passaram, ou são de outra pessoa no «Com quem?») saem no CSS
  if (ctx.horarios.length) {
    const dias = [];
    for (const horario of ctx.horarios) {
      const dia = horario.quando.slice(0, 10);
      if (dias.at(-1)?.dia !== dia) dias.push({ dia, horario, horas: [] });
      dias.at(-1).horas.push(horario);
    }
    const algumaOnline = ctx.horarios.some(eOnline);
    const algumaNoConsultorio = ctx.horarios.some((horario) => !eOnline(horario));
    partes.push(
      parte(
        'horarios',
        html`<div class="contentor ao-lado">
  <div>
    <h2 id="t-horarios">Horários livres</h2>
    <p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
    ${algumaOnline && algumaNoConsultorio ? html`<p class="legenda">As horas com «online» são por videochamada; as outras, no consultório.</p>` : ''}
    ${escolhaDeQuem(ctx)}
  </div>
  <div class="placa-horario">
    <p class="placa-horario__titulo">Próximas horas livres</p>
    <ul class="dias">${dias.map(({ horario, horas }) => {
      const [nome, data] = diaCurto(horario).split(', ');
      return html`<li class="dia"><p class="dia__nome">${nome} <small>${data}</small></p><ul class="horas">${horas.map((hora) => {
        const quem = quemDaHora(ctx, hora);
        return html`<li${atributosDaHora(hora)}><a href="${hora.link}" data-contacto="horario">${hora.hora}${quem ? html`<small aria-hidden="true">${quem}</small>` : ''}${
          eOnline(hora) ? html`<small aria-hidden="true">${icone('ecra')}online</small>` : ''
        }<span class="so-leitor">, ${hora.onde}</span></a></li>`;
      })}</ul></li>`;
    })}</ul>
    ${ctx.horario.length ? html`<p class="placa-horario__pe">${ctx.horario.map((linha, i) => html`${i ? html`<br>` : ''}${linha}`)}</p>` : ''}
  </div>
</div>`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // ---------- Para quem: uma frase, sem objetos (o bengaleiro da maquete saiu, para ficar mais sóbria) ----------
  if (ctx.paraQuem.length) {
    partes.push(parte('para-quem', html`<div class="contentor ao-lado"><h2 id="t-para-quem">Para quem</h2><p class="frase-grande">${ctx.clinica ? 'Acompanhamos' : 'Acompanho'} ${listaEmTexto(ctx.paraQuem)}.</p></div>`));
  }

  // ---------- Como posso ajudar: a estante, com uma lombada por área e o nome inteiro (até oito), e as áreas por baixo ----------
  if (ctx.areas.length) {
    partes.push(
      parte(
        'ajuda',
        html`<div class="contentor">
  <h2 id="t-ajuda">${voz.ajuda}</h2>
  <div class="estante-e-areas">
    <div class="estante" aria-hidden="true"><div class="estante__livros">${ctx.areas.slice(0, 8).map((area) => html`<span class="livro"><span>${area}</span></span>`)}${PLANTA}</div><span class="estante__prateleira"></span></div>
    <ul class="areas">${ctx.areas.map((area) => html`<li><h3>${area}</h3>${ctx.textosDasAreas[area] ? html`<p class="areas__texto">${ctx.textosDasAreas[area]}</p>` : ''}</li>`)}</ul>
  </div>
</div>`,
      ),
    );
  }

  // ---------- A equipa (numa clínica): os retratos emoldurados, cada um com a cédula ----------
  if (ctx.equipa.length) {
    partes.push(
      parte(
        'equipa',
        html`<div class="contentor"><h2 id="t-equipa">A equipa</h2><ul class="retratos">${ctx.equipa.map(
          (membro) => html`<li><div class="moldura">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '(min-width: 960px) 200px, 40vw', largura: 400, altura: 500 }) : html`<span class="moldura__iniciais" aria-hidden="true">${membro.iniciais}</span>`
          }</div><div><h3>${membro.nome}</h3><p class="retratos__titulo">${membro.titulo}</p><p class="retratos__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p>${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="retratos__areas">${membro.areas.join(' · ')}</p>` : ''}</div></li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- As consultas: os cartões de visita pousados no balcão, e onde e quando ----------
  partes.push(
    parte(
      'consultas',
      html`<div class="contentor">
  <h2 id="t-consultas">${voz.sessoes}</h2>
  <div class="consultas">
    <div class="balcao"><ul class="cartoes-visita">${ctx.servicos.map(
      (servico) => html`<li class="cartao-visita"><p class="cartao-visita__quem">${ctx.nome}</p><h3>${servico.nome}</h3>${
        servico.modo || servico.nota ? html`<p class="cartao-visita__nota">${[servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
      }<p class="cartao-visita__dados">${servico.duracao ? html`<span>${icone('relogio')}${servico.duracao}</span>` : html`<span></span>`}${
        servico.preco ? html`<span class="cartao-visita__preco">${servico.preco}</span>` : ''
      }</p></li>`,
    )}</ul></div>
    <dl class="quando">
      <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
      ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha, i) => html`${i ? html`<br>` : ''}${linha}`)}</dd></div>` : ''}
      ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
    </dl>
  </div>
</div>`,
    ),
  );

  // ---------- O consultório: o caminho da rua à cadeira, de porta em porta, e as fotografias do espaço emolduradas ----------
  // A rua é a morada (com o primeiro parágrafo de «Como chegar»), cada parágrafo seguinte é uma porta, e no fim fica a
  // sala de consulta; com consultas online, «Ou de casa». O motor não sabe o que diz cada parágrafo (a entrada, o
  // elevador, o estacionamento), por isso só a rua, a cadeira e a casa têm nome. Sem morada nem «Como chegar», só as
  // fotografias.
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  const temSitio = Boolean(ctx.contactos.morada) || ctx.comoChegar.length > 0;
  if (temSitio || galeria.length) {
    const paragens = [];
    if (temSitio) {
      if (ctx.contactos.morada) paragens.push({ desenho: 'rua', rotulo: 'A rua', titulo: comCodigoPostal(ctx.contactos.morada), texto: ctx.comoChegar[0], mapa: ctx.contactos.mapa });
      for (const texto of ctx.comoChegar.slice(ctx.contactos.morada ? 1 : 0)) paragens.push({ desenho: 'porta', texto });
      const duracao = ctx.servicos[0]?.duracao;
      paragens.push({
        desenho: 'cadeira',
        rotulo: 'A cadeira',
        titulo: `A sala de ${voz.sessao}`,
        texto: duracao ? `As ${voz.sessoes.toLowerCase()} duram ${duracao}.` : '',
        ligacao: ctx.primeiraConsulta ? ['#primeira-consulta', 'Como é a primeira'] : null,
      });
      if (ctx.passosOnline.length) paragens.push({ desenho: 'ecra', rotulo: 'Ou de casa', titulo: 'Por videochamada', texto: `Também há ${voz.sessoes.toLowerCase()} online.`, ligacao: ['#online', 'Como são'], online: true });
    }
    partes.push(
      parte(
        'caminho',
        html`<div class="contentor">
  <h2 id="t-caminho">${voz.espaco}</h2>
  ${temSitio ? html`<p class="intro">O caminho até à ${voz.sessao}, da rua à cadeira.</p>` : ''}
  ${
    paragens.length
      ? html`<ol class="percurso percurso--${paragens.length}">${paragens.map(
          (paragem, i) => html`<li class="paragem${paragem.online ? ' paragem--online' : ''}"><span class="vao" aria-hidden="true">${DESENHOS[paragem.desenho]}</span><div><span class="paragem__n">${
            paragem.online ? paragem.rotulo : `${i + 1}${paragem.rotulo ? ` · ${paragem.rotulo}` : ''}`
          }</span>${paragem.titulo ? html`<h3>${paragem.titulo}</h3>` : ''}${paragem.texto ? html`<p>${semPartir(paragem.texto)}</p>` : ''}${
            paragem.mapa ? html`<p><a href="${paragem.mapa}" rel="noopener">Ver no mapa</a></p>` : ''
          }${paragem.ligacao ? html`<p><a href="${paragem.ligacao[0]}">${paragem.ligacao[1]}</a></p>` : ''}</div></li>`,
        )}</ol>`
      : ''
  }
  ${
    galeria.length
      ? html`<ul class="fotos fotos--${galeria.length}">${galeria.map(
          (foto, i) => html`<li class="moldura-fina">${imagemHtml(foto, { tamanhos: i ? '(min-width: 960px) 360px, 90vw' : '(min-width: 960px) 1100px, 90vw', largura: 1200, altura: 900 })}</li>`,
        )}</ul>`
      : ''
  }
</div>`,
      ),
    );
  }

  // ---------- Como trabalho: as duas cadeiras, uma em frente da outra ----------
  if (ctx.comoTrabalho.length) {
    partes.push(parte('como-trabalho', html`<div class="contentor conversa"><h2 id="t-como-trabalho">${voz.comoTrabalho}</h2>${CADEIRAS}<div class="conversa__texto">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div></div>`));
  }

  // ---------- A primeira consulta: a frase em letra grande, ao lado de uma janela com a luz (desenhada, sem fotografia) ----------
  if (ctx.primeiraConsulta) {
    const servico = servicoDaPrimeira(ctx);
    const dados = [servico?.duracao, servico?.preco].filter(Boolean).join(' · ');
    partes.push(
      parte(
        'primeira-consulta',
        html`<div class="contentor janela-e-frase"><div><h2 id="t-primeira-consulta">${voz.primeira}</h2><p class="frase-grande">${ctx.primeiraConsulta}</p>${
          dados ? html`<p class="janela-dados">${icone('relogio')}${dados}</p>` : ''
        }</div><div class="janela" aria-hidden="true"><span class="janela__vidros"></span></div></div>`,
      ),
    );
  }

  // ---------- As consultas online: o texto dentro do ecrã de um portátil ----------
  if (ctx.passosOnline.length) {
    partes.push(
      parte(
        'online',
        html`<div class="contentor"><h2 id="t-online">${voz.online}</h2><div class="portatil"><div class="portatil__ecra">${
          ctx.comoOnline.length
            ? ctx.comoOnline.map((p) => html`<p>${p}</p>`)
            : html`<p>${voz.introOnline}</p><ol class="passos">${ctx.passosOnline.map((passo) => html`<li><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`)}</ol>`
        }</div>${BASE_DO_PORTATIL}</div></div>`,
      ),
    );
  }

  // ---------- Sobre mim: a parede, com o retrato pendurado numa moldura de madeira, e a formação em diplomas ----------
  if (ctx.sobre.length) {
    const retrato = ctx.clinica ? null : ctx.imagens.retrato;
    partes.push(
      parte(
        'sobre',
        html`<div class="contentor sobre${retrato ? '' : ' sobre--sem-retrato'}">${
          retrato
            ? html`<figure class="pendurado"><span class="pendurado__prego" aria-hidden="true"></span>${ARAME}<div class="moldura">${imagemHtml(retrato, { tamanhos: '(min-width: 960px) 300px, 70vw', largura: 600, altura: 750 })}</div></figure>`
            : ''
        }<div><h2 id="t-sobre">${voz.sobre}</h2>${ctx.sobre.map((p, i) => html`<p${i ? '' : ' class="intro"'}>${p}</p>`)}${
          ctx.formacao.length ? html`<h3 class="diplomas__titulo">Formação</h3><ul class="diplomas">${ctx.formacao.map((linha) => html`<li><span>${semPartir(linha)}</span></li>`)}</ul>` : ''
        }</div></div>`,
      ),
    );
  }

  // ---------- Quando não sou a pessoa certa: as placas de direção do corredor ----------
  if (ctx.quandoNao.length) {
    partes.push(parte('quando-nao', html`<div class="contentor"><h2 id="t-quando-nao">${voz.quandoNao}</h2><ul class="direcoes">${ctx.quandoNao.map((linha) => html`<li><span>${linha}</span>${icone('seta')}</li>`)}</ul></div>`));
  }

  // ---------- Os textos: uma lista simples (o expositor da maquete saiu, para ficar mais sóbria) ----------
  if (ctx.textos.length) {
    partes.push(
      parte(
        'textos',
        html`<div class="contentor ao-lado"><h2 id="t-textos">Textos</h2><ul class="textos">${ctx.textos.map(
          (texto) => html`<li><p class="textos__data">${texto.data}</p><h3><a href="${texto.link}">${texto.titulo}</a></h3><p>${texto.resumo}</p></li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- As perguntas: cartas em envelopes que se abrem (sem JavaScript) ----------
  if (ctx.perguntas.length) {
    partes.push(
      parte(
        'perguntas',
        html`<div class="contentor"><h2 id="t-perguntas">Perguntas frequentes</h2><div class="cartas">${ctx.perguntas.map(
          ({ pergunta, resposta }) => html`<details class="carta"><summary>${pergunta}</summary><p class="carta__folha">${resposta}</p></details>`,
        )}</div></div>`,
      ),
    );
  }

  // ---------- Os contactos: o botão de marcar, a caixa de crise comum e a campainha do prédio, com um botão por contacto ----------
  const [primeiroContacto, ...outrosContactos] = ctx.botoes.contactos;
  const whatsapp = [ctx.botoes.principal, ...ctx.botoes.contactos].find((opcao) => opcao.contacto === 'whatsapp');
  const campainha = [
    ctx.contactos.telefone && { rotulo: 'Telefone', valor: ctx.contactos.telefone, link: ctx.contactos.telLink, contacto: 'telefone' },
    whatsapp && ctx.dados.whatsapp && { rotulo: 'WhatsApp', valor: ctx.dados.whatsapp, link: whatsapp.link, contacto: 'whatsapp' },
    { rotulo: 'Email', valor: ctx.contactos.email, link: `mailto:${ctx.contactos.email}`, contacto: 'email' },
  ].filter(Boolean);
  partes.push(
    parte(
      'contactos',
      html`<div class="contentor contactos">
  <div>
    <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
    ${ctx.botoes.notaContactos ? html`<p class="intro">${ctx.botoes.notaContactos}</p>` : ''}
    <div class="acoes">${botao('botao--acento', primeiroContacto)}${outrosContactos.map((opcao) => ligacao(opcao))}</div>
    ${ctx.urgencias ? urgenciasHtml() : ''}
    ${ctx.aviso ? html`<p class="contactos__aviso"${atributosDoAviso(ctx.aviso)}>${icone('calendario')}<span>${ctx.aviso.texto}</span></p>` : ''}
  </div>
  <div>
    <div class="campainha">
      <span class="campainha__grelha" aria-hidden="true"></span>
      <p class="campainha__placa"><small>${ctx.cidade || `${voz.sessoes} online`}</small>${ctx.nome}</p>
      <ul class="campainha__botoes">${campainha.map(
        ({ rotulo, valor, link, contacto }) => html`<li><a href="${link}" data-contacto="${contacto}"><span class="campainha__botao" aria-hidden="true"></span><span class="campainha__rotulo">${rotulo}</span><span class="campainha__valor">${valor}</span></a></li>`,
      )}</ul>
    </div>
    <dl class="quando">
      ${ctx.contactos.morada ? html`<div><dt>Morada</dt><dd>${comCodigoPostal(ctx.contactos.morada)}${ctx.contactos.mapa ? html`<br><a href="${ctx.contactos.mapa}" rel="noopener">Ver no mapa</a>` : ''}</dd></div>` : ''}
      ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha, i) => html`${i ? html`<br>` : ''}${linha}`)}</dd></div>` : ''}
    </dl>
  </div>
</div>`,
      { classe: 'seccao--fim' },
    ),
  );
  return html`${partes}`;
}

export default {
  nome: 'sala',
  preload: ['spectral-300-v1.woff2', 'figtree-v1.woff2'],
  letras: ['spectral-300-v1.woff2', 'spectral-300-v1-ext.woff2', 'spectral-400-v1.woff2', 'spectral-400-v1-ext.woff2', 'spectral-italico-v1.woff2', 'spectral-italico-v1-ext.woff2', 'figtree-v1.woff2', 'figtree-v1-ext.woff2'],
  licencas: ['LICENCA-spectral.txt', 'LICENCA-figtree.txt'],
  ritmo: ['parede'],
  cabecalho,
  renderizar,
};
