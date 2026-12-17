// Família Essencial: o site de um consultório, sem enfeites. Fundo branco, uma só letra (Figtree) e tudo em linhas: na
// abertura, a frase e, ao lado, a ficha da pessoa (o retrato retangular com o nome e, por baixo, uma tabela com a cédula,
// onde, a primeira consulta e as línguas). Nas secções, tabelas e listas com uma linha fina, sem cartões nem vistos. A
// identidade está nas cores e no monograma (as iniciais num quadrado da cor do acento).
// Até 17/12/2026 era um cartão de perfil, com o retrato redondo por cima da capa e vistos em círculos (pesquisa/08).
import { atributos, cru, html } from '../html.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import {
  atalhoDaHora, atributosDaHora, carasDaEquipa, diaCurto, escolhaDeQuem, imagemHtml, inicioPossivel, ligacaoDasHoras, menuHtml, paraQuemEmTexto, perguntasHtml, proximasHoras, semPartir, servicoDaPrimeira,
  textoCorrido,
} from './comuns.js';

const SETA = cru('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');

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

// O título de cada secção, com uma linha de introdução opcional
const titulo = (id, texto, introducao = '') => html`<div class="titulo-seccao"><h2 id="t-${id}">${texto}</h2>${introducao ? html`<p>${introducao}</p>` : ''}</div>`;

function renderizar(ctx) {
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);

  // ---------- A abertura: a frase e a ficha ----------
  // No telemóvel: a frase, a ficha (o retrato e o nome, a tabela, as vagas e os botões) e a apresentação. No computador, a
  // ficha à direita e, por baixo da frase e da apresentação, as próximas horas livres. Nada por cima de nada.
  // Nada de selos de «verificado» nem de avaliações: a publicidade em saúde não os deixa.
  let cimo = '';
  let quem;
  if (inicio === 'retrato' && ctx.clinica) {
    // Numa clínica, as caras da equipa lado a lado, à largura da ficha (até quatro)
    const caras = carasDaEquipa(ctx, 4);
    cimo = html`<div class="perfil__caras" style="--caras:${caras.length}">${caras.map(
      (membro, i) => html`<figure class="perfil__cara">${imagemHtml(membro.imagem, { tamanhos: '(min-width: 1000px) 150px, 45vw', prioridade: i === 0, largura: 360, altura: 450 })}</figure>`,
    )}</div>`;
    quem = '';
  } else if (inicio === 'retrato') {
    quem = html`<figure class="perfil__foto">${imagemHtml(ctx.imagens.retrato, { tamanhos: '(min-width: 1000px) 190px, 132px', prioridade: true, largura: 480, altura: 600 })}</figure>`;
  } else {
    // Sem retrato, a fotografia do espaço abre a ficha, com o texto alternativo dela («O consultório de …»), porque sai da
    // secção do consultório; o monograma fica por baixo, ao lado do nome
    if (inicio === 'sala')
      cimo = html`<figure class="perfil__espaco">${imagemHtml(ctx.imagens.galeria[0], { tamanhos: '(min-width: 1000px) 460px, 92vw', prioridade: true, largura: 900, altura: 560 })}</figure>`;
    quem = html`<span class="perfil__monograma" aria-hidden="true">${cru(ctx.identidade.monograma)}</span>`;
  }
  // A ficha: o rótulo à esquerda, o dado à direita
  const servico = servicoDaPrimeira(ctx);
  const ordens = [...new Set(ctx.equipa.map((membro) => membro.ordem).filter(Boolean))];
  const ficha = [
    ctx.clinica ? ['Equipa', html`${ctx.selos[0]}${ordens.length ? html`<br>${ordens.join(', ')}` : ''}`] : ['Cédula', html`<span class="junto">n.º ${ctx.dados.cedula}</span><br>${ctx.profissao.ordem}`],
    ['Onde', ctx.consultasOnde.replace(/\.$/, '')],
    servico && ['Preço', html`${servico.nome}${servico.duracao || servico.preco ? html`<br>${[servico.duracao, servico.preco].filter(Boolean).join(', ')}` : ''}`],
    ctx.linguas.outras.length ? ['Línguas', ctx.linguas.texto] : null,
  ].filter((linha) => linha?.[1]);
  const horas = proximasHoras(ctx, 4);
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const partes = [
    html`<section class="perfil perfil--${inicio}${ctx.clinica ? ' perfil--clinica' : ''}" id="inicio" aria-labelledby="t-inicio">
  <div class="contentor perfil__grelha">
    <h1 id="t-inicio" class="perfil__frase">${semPartir(ctx.frase)}</h1>
    <div class="perfil__cartao">
      ${cimo}
      <div class="perfil__quem">${quem}<div class="perfil__nomes"><p class="perfil__nome">${ctx.nome}</p><p class="perfil__titulo">${ctx.titulo}</p>${
        ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''
      }</div></div>
      <dl class="perfil__ficha">${ficha.map(([rotulo, dado]) => html`<div><dt>${rotulo}</dt><dd>${dado}</dd></div>`)}</dl>
      <div class="botoes">${botao('botao--acento', ctx.botoes.principal)}${botao('botao--simples', ctx.botoes.secundario)}</div>
      ${ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''}
    </div>
    <div class="perfil__sobre"><p class="perfil__resumo">${ctx.apresentacao}</p>${linguas}</div>
    ${
      horas.length
        ? html`<aside class="perfil__horas" aria-labelledby="t-proximas" data-com-horarios>
      <p class="perfil__horas-titulo" id="t-proximas">Próximas horas livres</p>
      <ol>${horas.map((horario) => html`<li><a class="perfil__hora"${atalhoDaHora(horario)}><span class="perfil__hora-dia">${diaCurto(horario)}</span><strong>${horario.hora}</strong><span class="perfil__hora-onde">${horario.onde.split(' · ').map((parte) => html`<span>${parte}</span>`)}</span></a></li>`)}</ol>
      <a class="perfil__todas" href="#horarios">Todas as horas</a>
    </aside>`
        : ''
    }
  </div>
</section>`,
  ];

  // ---------- Os horários livres: o dia, a hora e onde, em casas com uma linha fina ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        html`<div class="contentor">${titulo('horarios', 'Horários livres', `Toque num horário para o pedir por mensagem. ${voz.confirmo}`)}
      ${escolhaDeQuem(ctx)}
      <ol class="lista-horas">${ctx.horarios.map(
        (horario) => html`<li${atributosDaHora(horario)}><a class="hora-livre" href="${horario.link}" data-contacto="horario"><span class="hora-livre__dia">${horario.dia}</span><span class="hora-livre__hora">${horario.hora}</span><span class="hora-livre__onde">${horario.onde}</span></a></li>`,
      )}</ol></div>`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // ---------- As áreas (e para quem): uma lista em duas colunas, com o texto de cada uma ----------
  if (ctx.areas.length) {
    const comTexto = Object.keys(ctx.textosDasAreas).length > 0;
    partes.push(
      seccao(
        'ajuda',
        html`<div class="contentor">${titulo('ajuda', voz.ajuda, paraQuemEmTexto(ctx))}<ul class="areas${comTexto ? ' areas--com-texto' : ''}">${ctx.areas.map(
          (area) => html`<li><span class="areas__nome">${area}</span>${ctx.textosDasAreas[area] ? html`<span class="areas__texto">${ctx.textosDasAreas[area]}</span>` : ''}</li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- A equipa: a fotografia retangular e os dados ao lado ----------
  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`<div class="contentor">${titulo('equipa', 'A equipa')}<ul class="profissionais">${ctx.equipa.map(
          (membro) => html`<li class="profissional"><div class="profissional__foto">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '140px', largura: 320, altura: 400 }) : html`<span aria-hidden="true">${membro.iniciais}</span>`
          }</div><div><h3>${membro.nome}</h3><p class="profissional__titulo">${membro.titulo}</p><p class="profissional__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p class="profissional__sobre">${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="profissional__areas">${membro.areas.join(' · ')}</p>` : ''}${ligacaoDasHoras(ctx, membro)}</div></li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- As consultas: uma tabela de preços e os dados práticos ----------
  partes.push(
    seccao(
      'consultas',
      html`<div class="contentor">${titulo('consultas', voz.sessoes)}
      <ul class="tabela-precos">${ctx.servicos.map(
        (servico) => html`<li><div class="tabela-precos__nome"><h3>${servico.nome}</h3>${
          servico.modo || servico.nota ? html`<p>${[servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
        }</div><p class="tabela-precos__valor">${servico.duracao ? html`<span>${servico.duracao}</span>` : ''}<strong>${servico.preco ?? ''}</strong></p></li>`,
      )}</ul>
      <dl class="dados-praticos">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, <span class="junto">n.º ${ctx.dados.cedula}</span></dd></div>`}
      </dl></div>`,
    ),
  );

  // ---------- O consultório: como chegar e as fotografias (sem a que abre a ficha) ----------
  // Com uma fotografia só, o texto fica ao lado dela
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    partes.push(
      seccao(
        'caminho',
        html`<div class="contentor${galeria.length === 1 ? ' ao-lado' : ''}"><div>${titulo('caminho', voz.espaco)}${textoCorrido(ctx.comoChegar)}</div>${galeria.length ? html`<div class="fotografias fotografias--${galeria.length}">${galeria.map(
          (foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 50vw, 100vw', largura: 900, altura: 675 })}</figure>`,
        )}</div>` : ''}</div>`,
      ),
    );
  }

  // ---------- Como trabalho, a primeira consulta e as consultas online: o título à esquerda do texto ----------
  if (ctx.comoTrabalho.length) {
    partes.push(seccao('como-trabalho', html`<div class="contentor lado">${titulo('como-trabalho', voz.comoTrabalho)}<div class="texto-corrido">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div></div>`));
  }
  // A primeira consulta: com o texto de sempre da profissão, a não ser que a pessoa a tenha tirado do site
  if (ctx.primeiraConsulta) partes.push(seccao('primeira-consulta', html`<div class="contentor lado">${titulo('primeira-consulta', voz.primeira)}<p class="texto-forte">${ctx.primeiraConsulta}</p></div>`));
  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`<div class="contentor lado">${titulo('online', voz.online, ctx.comoOnline.length ? '' : voz.introOnline)}${ctx.comoOnline.length ? textoCorrido(ctx.comoOnline) : html`<ol class="passos">${ctx.passosOnline.map(
          (passo) => html`<li><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`,
        )}</ol>`}</div>`,
      ),
    );
  }

  // ---------- Sobre: o texto e, por baixo, a formação ----------
  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        html`<div class="contentor lado">${titulo('sobre', voz.sobre)}<div><div class="texto-corrido">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
          ctx.formacao.length ? html`<div class="formacao"><h3>${voz.formacao}</h3><ul class="linhas">${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></div>` : ''
        }</div></div>`,
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', html`<div class="contentor lado">${titulo('quando-nao', voz.quandoNao)}<ul class="linhas">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul></div>`));
  }

  // ---------- Os textos: uma lista, com a data ao lado ----------
  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`<div class="contentor">${titulo('textos', 'Textos')}<ul class="artigos">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li><a href="${texto.link}"><span class="artigos__data">${texto.data}</span><div class="artigos__corpo"><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="artigos__ler">Ler ${SETA}</span></div></a></li>`,
        )}</ul>${
          ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''
        }</div>`,
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', html`<div class="contentor lado">${titulo('perguntas', 'Perguntas frequentes')}<div>${perguntasHtml(ctx.perguntas)}</div></div>`));
  }

  // ---------- Os contactos: sobre o tom claro do acento ----------
  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos"><div class="contentor contactos__grelha">
      <div>
        <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
        ${ctx.botoes.notaContactos ? html`<p class="contactos__nota">${ctx.botoes.notaContactos}</p>` : ''}
        ${ctx.aviso ? html`<p class="contactos__aviso"${atributosDoAviso(ctx.aviso)}>${CALENDARIO}${ctx.aviso.texto}</p>` : ''}
        <div class="botoes">${ctx.botoes.contactos.map((opcao, i) => botao(i === 0 ? 'botao--acento' : 'botao--simples', opcao))}</div>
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
  nome: 'essencial',
  preload: ['figtree-v1.woff2'],
  letras: ['figtree-v1.woff2', 'figtree-v1-ext.woff2'],
  licencas: ['LICENCA-figtree.txt'],
  ritmo: ['claro', 'papel'],
  cabecalho,
  renderizar,
};
