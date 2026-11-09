// Família Mosaico: azulejo contemporâneo. Duas ou três cores fortes em blocos (os blocos da paleta), uma grelha
// quadrada e azulejos de Truchet gerados a partir da semente; títulos em Bricolage Grotesque e texto em Instrument
// Sans. A abertura é uma grelha de azulejos de cor (o nome, a frase, a fotografia, as vagas, a próxima hora, a primeira
// consulta, onde e o azulejo de marcar); as áreas, os preços e os horários são azulejos; os contactos fecham com uma
// faixa de azulejos.
import { atributos, cru, html } from '../html.js';
import { azulejos } from '../identidade/padroes.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import {
  atalhoDaHora, atributosDaHora, carasDaEquipa, colunasComTexto, colunasPara, diaCurto, escolhaDeQuem, imagemHtml, inicioPossivel, listaEmTexto, menuHtml, perguntasHtml, proximasHoras, semPartir,
  servicoDaPrimeira, textoCorrido,
} from './comuns.js';

const SETA = cru('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');

// Uma faixa de 30 azulejos gerados (decoração), mais larga do que o ecrã e cortada ao centro (mosaico.css)
const faixa = (semente) => html`<div class="faixa" aria-hidden="true">${cru(azulejos(`${semente}|faixa`, { colunas: 30, linhas: 1 }))}</div>`;

function cabecalho(ctx, opcoes = {}) {
  const prefixo = opcoes.interior ? (ctx.ligacoes.linkInicio ?? '') : '';
  const marca = ctx.imagens.logotipo
    ? html`<img class="topo__logotipo" src="${ctx.imagens.logotipo.src}" alt="${ctx.nome}" height="44"${atributos({ 'data-tom': ctx.imagens.logotipo.tom })}>`
    : html`<span class="topo__monograma">${cru(ctx.identidade.monograma)}</span><span class="topo__nome${opcoes.interior ? '' : ' topo__nome--na-capa'}">${ctx.nome}</span>`;
  return html`<header class="topo">
  <div class="contentor topo__linha">
    <a class="topo__marca" href="${prefixo}#inicio">${marca}</a>
    ${menuHtml(ctx, prefixo)}
    ${botao('botao--acento topo__marcar', ctx.botoes.principal)}
  </div>
</header>`;
}

// O título de cada secção: um quadrado de cor e o texto, em grotesca
const titulo = (id, texto) => html`<h2 class="titulo" id="t-${id}"><span class="titulo__quadrado" aria-hidden="true"></span>${texto}</h2>`;

function renderizar(ctx) {
  const { voz } = ctx;
  const semente = ctx.identidade.semente;
  const inicio = inicioPossivel(ctx);

  // ---------- A abertura: uma grelha de azulejos ----------
  // Cada coisa no seu azulejo, nas cores da paleta: o nome, a frase (larga), a fotografia (quadrada; numa clínica, as caras
  // da equipa), as vagas, a próxima hora livre em grande, a primeira consulta, onde, e o azulejo escuro de marcar. Duas
  // colunas no telemóvel e quatro no computador (mosaico.css). Nunca texto por cima dos azulejos gerados.
  let foto;
  if (inicio === 'retrato' && ctx.clinica) {
    // Numa clínica, as caras da equipa: até quatro azulejos redondos sobre os azulejos gerados
    const caras = carasDaEquipa(ctx, 4);
    foto = html`<div class="ladrilho ladrilho--foto ladrilho--padrao"><div class="ladrilho__azulejos" aria-hidden="true">${cru(azulejos(`${semente}|abertura`, { colunas: 4, linhas: 4 }))}</div><div class="redondos redondos--${caras.length}">${caras.map(
      (membro, i) => html`<figure class="redondo">${imagemHtml(membro.imagem, { tamanhos: '(min-width: 861px) 220px, 22vw', prioridade: i === 0, largura: 400, altura: 400 })}</figure>`,
    )}</div></div>`;
  } else if (inicio === 'retrato' || inicio === 'sala') {
    const imagem = inicio === 'retrato' ? ctx.imagens.retrato : { ...ctx.imagens.galeria[0], alt: '' };
    foto = html`<figure class="ladrilho ladrilho--foto">${imagemHtml(imagem, { tamanhos: '(min-width: 861px) 600px, 46vw', prioridade: true, largura: 800, altura: 800 })}</figure>`;
  } else {
    // Sem fotografia, o monograma num azulejo redondo, sobre os azulejos gerados
    foto = html`<div class="ladrilho ladrilho--foto ladrilho--padrao"><div class="ladrilho__azulejos" aria-hidden="true">${cru(azulejos(`${semente}|abertura`, { colunas: 4, linhas: 4 }))}</div><figure class="redondo"><div class="redondo__monograma" aria-hidden="true">${cru(ctx.identidade.monograma)}</div></figure></div>`;
  }
  // As vagas; sem elas no site, a cédula (ou a equipa), para o azulejo ao lado da fotografia nunca ficar vazio
  const vagas = ctx.vagas.texto
    ? html`<div class="ladrilho ladrilho--vagas ladrilho--vagas-${ctx.vagas.estado}"><span class="ladrilho__rotulo">Vagas</span><p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p></div>`
    : html`<div class="ladrilho ladrilho--vagas"><span class="ladrilho__rotulo">${ctx.clinica ? 'A equipa' : 'Cédula profissional'}</span><p class="ladrilho__medio">${ctx.clinica ? ctx.selos[0] : `n.º ${ctx.dados.cedula}`}</p></div>`;
  // A próxima hora livre em grande (as três primeiras vão no HTML e vê-se a primeira que não passou; o site.js tira as
  // que passam e, sem nenhuma, o azulejo sai)
  const horas = proximasHoras(ctx, 3);
  const hora = horas.length
    ? html`<div class="ladrilho ladrilho--hora" data-com-horarios><span class="ladrilho__rotulo">Próxima hora livre</span><ol>${horas.map(
        (horario) => html`<li><a${atalhoDaHora(horario)}><strong class="ladrilho__grande">${horario.hora}</strong><span>${diaCurto(horario)} · ${horario.onde}</span></a></li>`,
      )}</ol><a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a></div>`
    : '';
  const servico = servicoDaPrimeira(ctx);
  const primeira = servico
    ? html`<div class="ladrilho ladrilho--primeira"><span class="ladrilho__rotulo">${servico.nome}</span>${servico.preco ? html`<p class="ladrilho__grande">${servico.preco}</p>` : ''}${
        servico.duracao ? html`<p>${servico.duracao}</p>` : ''
      }</div>`
    : '';
  // Onde: a cidade em grande e, por baixo, se é no consultório (ou na clínica), online ou as duas
  const local = ctx.clinica ? 'Na clínica' : 'No consultório';
  const onde = html`<div class="ladrilho ladrilho--onde"><span class="ladrilho__rotulo">Onde</span><p class="ladrilho__medio">${ctx.cidade || (ctx.online ? 'Online' : local)}</p>${
    ctx.cidade ? html`<p>${ctx.online ? `${local} e online` : local}</p>` : ctx.online ? html`<p>Por videochamada</p>` : ''
  }</div>`;
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const partes = [
    html`<section class="abertura abertura--${inicio}" id="inicio" aria-labelledby="t-inicio">
  <div class="contentor ladrilhos">
    <div class="ladrilho ladrilho--nome"><span class="ladrilho__rotulo">${ctx.titulo}</span><p class="ladrilho__nome">${ctx.nome}</p></div>
    <div class="ladrilho ladrilho--frase">
      <h1 id="t-inicio" class="abertura__titulo">${semPartir(ctx.frase)}</h1>
      <p class="abertura__entrada">${ctx.apresentacao}</p>
      ${linguas}
    </div>
    <div class="ladrilho ladrilho--marcar">
      <div class="ladrilho__marcar">
        ${ctx.vagas.estado === 'nao' ? html`<p>${ctx.voz.semVagas}</p>` : html`<p class="ladrilho__medio">${ctx.botoes.tituloContactos}</p>`}
        <div class="botoes">${botao('botao--claro', ctx.botoes.principal)}${botao('botao--linha-clara', ctx.botoes.secundario)}</div>
      </div>
      <div class="ladrilho__faixa" aria-hidden="true">${cru(azulejos(`${semente}|marcar`, { colunas: 2, linhas: 2 }))}</div>
    </div>
    ${foto}
    ${vagas}
    ${hora}
    ${primeira}
    ${onde}
  </div>
</section>`,
  ];

  // ---------- Os horários livres: azulejos com o dia e a hora ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        html`<div class="contentor">${titulo('horarios', 'Horários livres')}
      <p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="grelha-horas">${ctx.horarios.map(
        (horario, i) => html`<li${atributosDaHora(horario)}><a class="azulejo azulejo--${(i % 3) + 1}" href="${horario.link}" data-contacto="horario"><span class="azulejo__pequeno">${horario.dia}</span><span class="azulejo__grande">${horario.hora}</span><span class="azulejo__pequeno">${horario.onde}</span></a></li>`,
      )}</ol></div>`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // ---------- Para quem: uma frase num bloco de cor ----------
  if (ctx.paraQuem.length) {
    partes.push(
      seccao(
        'para-quem',
        html`<div class="contentor"><div class="bloco-frase">${titulo('para-quem', 'Para quem')}<p>${ctx.clinica ? 'Acompanhamos' : 'Acompanho'} ${listaEmTexto(ctx.paraQuem)}.</p></div></div>`,
      ),
    );
  }

  // ---------- As áreas: uma grelha de azulejos, com as colunas que a fecham (com textos, até três) ----------
  if (ctx.areas.length) {
    const comTexto = Object.keys(ctx.textosDasAreas).length > 0;
    partes.push(
      seccao(
        'ajuda',
        html`<div class="contentor">${titulo('ajuda', voz.ajuda)}<ul class="grelha-areas${comTexto ? ' grelha-areas--com-texto' : ''}" style="--colunas:${comTexto ? colunasComTexto(ctx.areas.length) : colunasPara(ctx.areas.length)}">${ctx.areas.map(
          (area, i) =>
            html`<li class="azulejo azulejo--${((i + 1) % 3) + 1}"><span class="azulejo__canto" aria-hidden="true"></span><span class="azulejo__texto">${area}</span>${
              ctx.textosDasAreas[area] ? html`<span class="azulejo__descricao">${ctx.textosDasAreas[area]}</span>` : ''
            }</li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- A equipa: cada pessoa num azulejo redondo ----------
  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`<div class="contentor">${titulo('equipa', 'A equipa')}<ul class="grelha-equipa">${ctx.equipa.map(
          (membro, i) => html`<li class="cartao-pessoa"><div class="cartao-pessoa__redondo azulejo--${(i % 3) + 1}">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '(min-width: 900px) 240px, 60vw', largura: 600, altura: 600 }) : html`<span class="cartao-pessoa__iniciais" aria-hidden="true">${membro.iniciais}</span>`
          }</div><h3>${membro.nome}</h3><p class="cartao-pessoa__titulo">${membro.titulo}</p><p class="cartao-pessoa__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p>${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="cartao-pessoa__areas">${membro.areas.join(' · ')}</p>` : ''}</li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- As consultas: azulejos com o preço em grande, e a ficha em grelha ----------
  partes.push(
    seccao(
      'consultas',
      html`<div class="contentor">${titulo('consultas', voz.sessoes)}
      <ul class="grelha-precos">${ctx.servicos.map(
        (servico, i) => html`<li class="preco-azulejo${i === 0 ? ' preco-azulejo--primeiro' : ''}"><h3>${servico.nome}</h3><p class="preco-azulejo__valor">${servico.preco ?? ''}</p><p class="preco-azulejo__duracao">${servico.duracao ?? ''}</p>${
          servico.modo || servico.nota ? html`<p class="preco-azulejo__nota">${[servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
        }</li>`,
      )}</ul>
      <dl class="grelha-ficha">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, n.º ${ctx.dados.cedula}</dd></div>`}
      </dl></div>`,
    ),
  );

  // ---------- O espaço: as fotografias numa grelha quadrada (com um número ímpar, os azulejos fecham a grelha) ----------
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    partes.push(
      seccao(
        'caminho',
        html`<div class="contentor">${titulo('caminho', voz.espaco)}${textoCorrido(ctx.comoChegar)}${galeria.length ? html`<div class="grelha-fotos grelha-fotos--${galeria.length}">${galeria.map(
          (foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 40vw, 100vw', largura: 900, altura: 900 })}</figure>`,
        )}${galeria.length % 2 ? html`<div class="grelha-fotos__azulejos" aria-hidden="true">${cru(azulejos(`${semente}|galeria`, { colunas: 3, linhas: 3 }))}</div>` : ''}</div>` : ''}</div>`,
      ),
    );
  }

  // ---------- Como trabalho, a primeira consulta e as consultas online ----------
  if (ctx.comoTrabalho.length) {
    partes.push(
      seccao(
        'como-trabalho',
        html`<div class="contentor duas-colunas">${titulo('como-trabalho', voz.comoTrabalho)}<div class="duas-colunas__texto">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div></div>`,
      ),
    );
  }
  // A primeira consulta: com o texto de sempre da profissão, a não ser que a pessoa a tenha tirado do site
  if (ctx.primeiraConsulta)
    partes.push(
      seccao(
        'primeira-consulta',
        html`<div class="contentor"><div class="bloco-cor">${titulo('primeira-consulta', voz.primeira)}<p>${ctx.primeiraConsulta}</p></div></div>`,
      ),
    );
  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`<div class="contentor">${titulo('online', voz.online)}${ctx.comoOnline.length ? '' : html`<p class="intro">${voz.introOnline}</p>`}${ctx.comoOnline.length ? textoCorrido(ctx.comoOnline) : html`<ol class="grelha-passos">${ctx.passosOnline.map(
          (passo, i) => html`<li><span class="grelha-passos__numero azulejo--${(i % 3) + 1}" aria-hidden="true">${i + 1}</span><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`,
        )}</ol>`}</div>`,
      ),
    );
  }

  // ---------- Sobre: o texto, e a formação num azulejo ----------
  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        html`<div class="contentor">${titulo('sobre', voz.sobre)}<div class="sobre-grelha"><div class="sobre-grelha__texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
          ctx.formacao.length ? html`<aside class="sobre-grelha__formacao"><h3>Formação</h3><ul>${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></aside>` : ''
        }</div></div>`,
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', html`<div class="contentor">${titulo('quando-nao', voz.quandoNao)}<ul class="lista-quadrados">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul></div>`));
  }

  // ---------- Os textos: cartões quadrados, com uma barra de cor ----------
  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`<div class="contentor">${titulo('textos', 'Textos')}<ul class="grelha-textos">${ctx.textos.slice(0, 3).map(
          (texto, i) => html`<li><a class="cartao-texto cartao-texto--${(i % 3) + 1}" href="${texto.link}"><span class="cartao-texto__data">${texto.data}</span><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="cartao-texto__ler">Ler ${SETA}</span></a></li>`,
        )}</ul>${
          ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''
        }</div>`,
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', html`<div class="contentor estreito">${titulo('perguntas', 'Perguntas frequentes')}${perguntasHtml(ctx.perguntas)}</div>`));
  }

  // ---------- Os contactos: um bloco escuro, com uma faixa de azulejos por cima ----------
  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos">${faixa(semente)}<div class="contentor contactos__grelha">
      <div>
        <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
        ${ctx.botoes.notaContactos ? html`<p class="contactos__nota">${ctx.botoes.notaContactos}</p>` : ''}
        ${ctx.aviso ? html`<p class="contactos__aviso"${atributosDoAviso(ctx.aviso)}>${CALENDARIO}${ctx.aviso.texto}</p>` : ''}
        <div class="botoes">${ctx.botoes.contactos.map((opcao, i) => botao(i === 0 ? 'botao--claro' : 'botao--linha-clara', opcao))}</div>
        ${ctx.urgencias ? urgenciasHtml() : ''}
      </div>
      <dl class="contactos__lista">
        ${ctx.contactos.morada ? html`<div><dt>Morada</dt><dd>${ctx.contactos.morada}${ctx.contactos.mapa ? html`<br><a href="${ctx.contactos.mapa}" rel="noopener">Ver no mapa</a>` : ''}</dd></div>` : ''}
        <div><dt>Telefone</dt><dd><a href="${ctx.contactos.telLink}" data-contacto="telefone">${ctx.contactos.telefone}</a></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:${ctx.contactos.email}" data-contacto="email">${ctx.contactos.email}</a></dd></div>
      </dl>
    </div></section>`,
  );
  return html`${partes}`;
}

export default {
  nome: 'mosaico',
  preload: ['bricolage-v1.woff2', 'instrument-sans-v1.woff2'],
  letras: ['bricolage-v1.woff2', 'bricolage-v1-ext.woff2', 'instrument-sans-v1.woff2'],
  licencas: ['LICENCA-bricolagegrotesque.txt', 'LICENCA-instrument.txt'],
  ritmo: ['claro', 'papel'],
  cabecalho,
  renderizar,
};
