// Família Mosaico: azulejo contemporâneo. Uma cor forte sobre muito branco, e quadros juntos por uma linha fina, como as
// juntas de uma parede de azulejos; títulos em Bricolage Grotesque e texto em Instrument Sans. A abertura tem o nome e a
// frase em grande, a fotografia quadrada ao lado e, por baixo, uma fila com o bloco de marcar (o único de cor), as vagas, a
// próxima hora, a primeira consulta e onde. Os azulejos de Truchet, gerados a partir da semente, ficam no lugar da
// fotografia, quando não há, e na faixa dos contactos.
// Até 17/12/2026, a abertura, as áreas, os preços e as horas eram blocos de três cores: saíram (pesquisa/08).
import { atributos, cru, html } from '../html.js';
import { azulejos } from '../identidade/padroes.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import {
  atalhoDaHora, atributosDaHora, carasDaEquipa, colunasComTexto, colunasPara, diaCurto, escolhaDeQuem, imagemHtml, inicioPossivel, ligacaoDasHoras, paraQuemEmTexto, menuHtml, perguntasHtml, proximasHoras, semPartir,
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

const titulo = (id, texto) => html`<h2 class="titulo" id="t-${id}">${texto}</h2>`;

function renderizar(ctx) {
  const { voz } = ctx;
  const semente = ctx.identidade.semente;
  const inicio = inicioPossivel(ctx);

  // ---------- A abertura ----------
  // O nome e a frase sobre o fundo claro, a fotografia quadrada (numa clínica, as caras da equipa, com um azulejo gerado a
  // fechar o quadrado) e a fila dos dados.
  let foto;
  if (inicio === 'retrato' && ctx.clinica) {
    const caras = carasDaEquipa(ctx, 4);
    foto = html`<div class="foto foto--equipa foto--${caras.length}">${caras.map(
      (membro, i) => html`<figure>${imagemHtml(membro.imagem, { tamanhos: '(min-width: 861px) 270px, 46vw', prioridade: i === 0, largura: 500, altura: 500 })}</figure>`,
    )}${caras.length === 3 ? html`<div class="foto__azulejos" aria-hidden="true">${cru(azulejos(`${semente}|abertura`, { colunas: 2, linhas: 2 }))}</div>` : ''}</div>`;
  } else if (inicio === 'retrato' || inicio === 'sala') {
    const imagem = inicio === 'retrato' ? ctx.imagens.retrato : { ...ctx.imagens.galeria[0], alt: '' };
    foto = html`<figure class="foto">${imagemHtml(imagem, { tamanhos: '(min-width: 861px) 540px, 92vw', prioridade: true, largura: 800, altura: 800 })}</figure>`;
  } else {
    // Sem fotografia, só os azulejos gerados (o monograma está no cabeçalho)
    foto = html`<div class="foto foto--azulejos" aria-hidden="true">${cru(azulejos(`${semente}|abertura`, { colunas: 4, linhas: 4 }))}</div>`;
  }
  // As vagas; sem elas no site, a cédula (ou a equipa), para a fila nunca ficar com um buraco
  const vagas = ctx.vagas.texto
    ? html`<div class="dado dado--vagas"><span class="dado__rotulo">Vagas</span><p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p></div>`
    : html`<div class="dado dado--vagas"><span class="dado__rotulo">${ctx.clinica ? 'A equipa' : 'Cédula profissional'}</span><p class="dado__valor">${ctx.clinica ? ctx.selos[0] : `n.º ${ctx.dados.cedula}`}</p></div>`;
  // A próxima hora livre (as três primeiras vão no HTML e vê-se a primeira que não passou; o site.js tira as
  // que passam e, sem nenhuma, o quadro sai)
  const horas = proximasHoras(ctx, 3);
  const hora = horas.length
    ? html`<div class="dado dado--hora" data-com-horarios><span class="dado__rotulo">Próxima hora livre</span><ol>${horas.map(
        (horario) => html`<li><a${atalhoDaHora(horario)}><strong class="dado__valor">${horario.hora}</strong><span>${diaCurto(horario)} · ${horario.onde}</span></a></li>`,
      )}</ol><a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a></div>`
    : '';
  const servico = servicoDaPrimeira(ctx);
  const primeira = servico
    ? html`<div class="dado dado--primeira"><span class="dado__rotulo">${servico.nome}</span>${servico.preco ? html`<p class="dado__valor">${servico.preco}</p>` : ''}${
        servico.duracao ? html`<p>${servico.duracao}</p>` : ''
      }</div>`
    : '';
  // Onde: a cidade em grande e, por baixo, se é no consultório (ou na clínica), online ou as duas
  const local = ctx.clinica ? 'Na clínica' : 'No consultório';
  const onde = html`<div class="dado dado--onde"><span class="dado__rotulo">Onde</span><p class="dado__valor">${ctx.cidade || (ctx.online ? 'Online' : local)}</p>${
    ctx.cidade ? html`<p>${ctx.online ? `${local} e online` : local}</p>` : ctx.online ? html`<p>Por videochamada</p>` : ''
  }</div>`;
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const partes = [
    html`<section class="abertura abertura--${inicio}" id="inicio" aria-labelledby="t-inicio">
  <div class="contentor abertura__grelha">
    <div class="abertura__texto">
      <p class="abertura__quem"><span class="abertura__nome">${ctx.nome}</span> ${ctx.titulo}</p>
      <h1 id="t-inicio" class="abertura__titulo">${semPartir(ctx.frase)}</h1>
      <p class="abertura__entrada">${ctx.apresentacao}</p>
      ${linguas}
    </div>
    ${foto}
    <div class="fila">
      <div class="marcar">
        ${ctx.vagas.estado === 'nao' ? html`<p>${ctx.voz.semVagas}</p>` : html`<p class="marcar__titulo">${ctx.botoes.tituloContactos}</p>`}
        <div class="botoes">${botao('botao--claro', ctx.botoes.principal)}${botao('botao--simples-claro', ctx.botoes.secundario)}</div>
      </div>
      ${vagas}
      ${hora}
      ${primeira}
      ${onde}
    </div>
  </div>
</section>`,
  ];

  // ---------- Os horários livres: quadros com o dia e a hora ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        html`<div class="contentor">${titulo('horarios', 'Horários livres')}
      <p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="quadros quadros--horas">${ctx.horarios.map(
        (horario) => html`<li${atributosDaHora(horario)}><a class="quadro" href="${horario.link}" data-contacto="horario"><span class="quadro__pequeno">${horario.dia}</span><span class="quadro__grande">${horario.hora}</span><span class="quadro__pequeno">${horario.onde}</span></a></li>`,
      )}</ol></div>`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // ---------- As áreas: quadros juntos, com as colunas que fecham a grelha (com textos, até três) ----------
  if (ctx.areas.length) {
    const comTexto = Object.keys(ctx.textosDasAreas).length > 0;
    partes.push(
      seccao(
        'ajuda',
        html`<div class="contentor">${titulo('ajuda', voz.ajuda)}${ctx.paraQuem.length ? html`<p class="intro">${paraQuemEmTexto(ctx)}</p>` : ''}<ul class="quadros quadros--areas${comTexto ? ' quadros--com-texto' : ''}" style="--colunas:${comTexto ? colunasComTexto(ctx.areas.length) : colunasPara(ctx.areas.length)}">${ctx.areas.map(
          (area) =>
            html`<li class="quadro"><span class="quadro__nome">${area}</span>${
              ctx.textosDasAreas[area] ? html`<span class="quadro__texto">${ctx.textosDasAreas[area]}</span>` : ''
            }</li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- A equipa: cada pessoa numa fotografia quadrada ----------
  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`<div class="contentor">${titulo('equipa', 'A equipa')}<ul class="grelha-equipa">${ctx.equipa.map(
          (membro) => html`<li class="cartao-pessoa"><div class="cartao-pessoa__foto">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '(min-width: 900px) 240px, 60vw', largura: 600, altura: 600 }) : html`<span class="cartao-pessoa__iniciais" aria-hidden="true">${membro.iniciais}</span>`
          }</div><h3>${membro.nome}</h3><p class="cartao-pessoa__titulo">${membro.titulo}</p><p class="cartao-pessoa__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p>${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="cartao-pessoa__areas">${membro.areas.join(' · ')}</p>` : ''}${ligacaoDasHoras(ctx, membro)}</li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- As consultas: quadros com o preço em grande, e a ficha em grelha ----------
  partes.push(
    seccao(
      'consultas',
      html`<div class="contentor">${titulo('consultas', voz.sessoes)}
      <ul class="quadros quadros--precos">${ctx.servicos.map(
        (servico) => html`<li class="quadro preco"><h3>${servico.nome}</h3><p class="preco__valor">${servico.preco ?? ''}</p><p class="preco__duracao">${servico.duracao ?? ''}</p>${
          servico.modo || servico.nota ? html`<p class="preco__nota">${[servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
        }</li>`,
      )}</ul>
      <dl class="grelha-ficha">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, <span class="junto">n.º ${ctx.dados.cedula}</span></dd></div>`}
      </dl></div>`,
    ),
  );

  // ---------- O espaço: as fotografias numa grelha quadrada (três: a primeira em grande) ----------
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    partes.push(
      seccao(
        'caminho',
        html`<div class="contentor">${titulo('caminho', voz.espaco)}${textoCorrido(ctx.comoChegar)}${galeria.length ? html`<div class="grelha-fotos grelha-fotos--${galeria.length}">${galeria.map(
          (foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 40vw, 100vw', largura: 900, altura: 900 })}</figure>`,
        )}</div>` : ''}</div>`,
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
        html`<div class="contentor duas-colunas">${titulo('primeira-consulta', voz.primeira)}<p class="texto-grande">${ctx.primeiraConsulta}</p></div>`,
      ),
    );
  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`<div class="contentor duas-colunas">${titulo('online', voz.online)}<div>${ctx.comoOnline.length ? '' : html`<p class="intro">${voz.introOnline}</p>`}${ctx.comoOnline.length ? textoCorrido(ctx.comoOnline) : html`<ol class="passos">${ctx.passosOnline.map(
          (passo) => html`<li><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`,
        )}</ol>`}</div></div>`,
      ),
    );
  }

  // ---------- Sobre: o texto, e a formação ao lado ----------
  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        html`<div class="contentor">${titulo('sobre', voz.sobre)}<div class="sobre-grelha"><div class="sobre-grelha__texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
          ctx.formacao.length ? html`<aside class="sobre-grelha__formacao"><h3>${voz.formacao}</h3><ul>${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></aside>` : ''
        }</div></div>`,
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', html`<div class="contentor duas-colunas">${titulo('quando-nao', voz.quandoNao)}<ul class="linhas">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul></div>`));
  }

  // ---------- Os textos: quadros juntos, com a data, o título e o resumo ----------
  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`<div class="contentor">${titulo('textos', 'Textos')}<ul class="quadros quadros--textos">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li><a class="quadro cartao-texto" href="${texto.link}"><span class="cartao-texto__data">${texto.data}</span><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="cartao-texto__ler">Ler ${SETA}</span></a></li>`,
        )}</ul>${
          ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''
        }</div>`,
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', html`<div class="contentor duas-colunas">${titulo('perguntas', 'Perguntas frequentes')}${perguntasHtml(ctx.perguntas)}</div>`));
  }

  // ---------- Os contactos: um bloco escuro, com uma faixa de azulejos por cima ----------
  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos">${faixa(semente)}<div class="contentor contactos__grelha">
      <div>
        <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
        ${ctx.botoes.notaContactos ? html`<p class="contactos__nota">${ctx.botoes.notaContactos}</p>` : ''}
        ${ctx.aviso ? html`<p class="contactos__aviso"${atributosDoAviso(ctx.aviso)}>${CALENDARIO}${ctx.aviso.texto}</p>` : ''}
        <div class="botoes">${ctx.botoes.contactos.map((opcao, i) => botao(i === 0 ? 'botao--claro' : 'botao--simples-claro', opcao))}</div>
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
