// Família Essencial: o site de saúde que as pessoas esperam encontrar. Fundo branco, uma só letra (Figtree), a abertura
// como o cartão de perfil de um diretório de saúde (a fotografia redonda, o nome, uma lista com vistos, as vagas e os
// botões, e as próximas horas ao lado), cartões simples com uma linha fina, a lista de preços como uma tabela e os
// contactos num cartão. Sem padrões gerados: a identidade está nas cores e no monograma (as iniciais num quadrado da cor
// do acento).
import { atributos, cru, html } from '../html.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import {
  atalhoDaHora, atributosDaHora, carasDaEquipa, colunasComTexto, colunasPara, diaCurto, escolhaDeQuem, imagemHtml, inicioPossivel, menuHtml, perguntasHtml, proximasHoras, semPartir, servicoDaPrimeira,
  textoCorrido,
} from './comuns.js';

const VISTO = cru('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>');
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

  // ---------- A abertura: o cartão de perfil profissional, como num diretório de saúde ----------
  // A frase por cima (ao lado, no computador) e o cartão: a fotografia redonda (ou o monograma), o nome, o título, uma
  // lista curta com vistos (a cédula, onde, a primeira consulta, as línguas), as vagas e os botões. A apresentação vem a
  // seguir ao cartão (no computador, por baixo da frase) e, no computador, as próximas horas livres ao lado do cartão.
  // Nada de selos de «verificado» nem de avaliações: a publicidade em saúde não os deixa.
  const monograma = html`<span class="perfil__monograma" aria-hidden="true">${cru(ctx.identidade.monograma)}</span>`;
  // A primeira fotografia do espaço como a capa do cartão (como a de um perfil): sai da secção do consultório, por isso
  // leva o texto alternativo dela («O consultório de …»), para quem usa um leitor de ecrã saber que existe
  const capaDoEspaco = () =>
    html`<figure class="perfil__capa">${imagemHtml(ctx.imagens.galeria[0], { tamanhos: '(min-width: 1100px) 440px, 90vw', prioridade: true, largura: 900, altura: 450 })}</figure>`;
  let capa = '';
  let quem;
  if (inicio === 'retrato' && ctx.clinica) {
    // Numa clínica, as caras da equipa em fila, umas por cima das outras (até quatro)
    const caras = carasDaEquipa(ctx, 4);
    quem = html`<div class="perfil__caras perfil__caras--${caras.length}">${caras.map(
      (membro, i) => html`<figure class="perfil__cara">${imagemHtml(membro.imagem, { tamanhos: '96px', prioridade: i === 0, largura: 240, altura: 240 })}</figure>`,
    )}</div>`;
  } else if (inicio === 'retrato') {
    // Com fotografias do espaço, a primeira é a capa, e o retrato fica por cima da beira dela (9/11/2026)
    if (ctx.imagens.galeria.length) capa = capaDoEspaco();
    quem = html`<figure class="perfil__foto">${imagemHtml(ctx.imagens.retrato, { tamanhos: '(min-width: 1100px) 128px, 104px', prioridade: true, largura: 320, altura: 320 })}</figure>`;
  } else {
    // Com a fotografia do espaço, a capa do cartão, e o monograma por cima da beira dela
    if (inicio === 'sala') capa = capaDoEspaco();
    quem = monograma;
  }
  // A lista com vistos: cada linha com o principal e, por baixo, o pormenor
  const servico = servicoDaPrimeira(ctx);
  const ordens = [...new Set(ctx.equipa.map((membro) => membro.ordem).filter(Boolean))];
  const credencial = ctx.clinica ? [ctx.selos[0], ordens.join(' · ')] : [html`Cédula profissional <span class="junto">n.º ${ctx.dados.cedula}</span>`, ctx.profissao.ordem];
  const itens = [
    credencial,
    [ctx.consultasOnde.replace(/\.$/, '')],
    servico && [servico.nome, [servico.duracao, servico.preco].filter(Boolean).join(' · ')],
    ctx.linguas.outras.length ? [ctx.selos.find((selo) => selo.startsWith(`${voz.sessoes} em `))] : null,
  ].filter((item) => item?.[0]);
  const horas = proximasHoras(ctx, 4);
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const partes = [
    html`<section class="perfil perfil--${inicio}" id="inicio" aria-labelledby="t-inicio">
  <div class="contentor perfil__grelha">
    <h1 id="t-inicio" class="perfil__frase">${semPartir(ctx.frase)}</h1>
    <div class="perfil__cartao${capa ? ' perfil__cartao--com-capa' : ''}">
      ${capa}
      <div class="perfil__quem">${quem}<div class="perfil__nomes"><p class="perfil__nome">${ctx.nome}</p><p class="perfil__titulo">${ctx.titulo}</p></div></div>
      <ul class="perfil__lista">${itens.map(([principal, pormenor]) => html`<li>${VISTO}<span>${principal}${pormenor ? html`<span class="perfil__pormenor">${pormenor}</span>` : ''}</span></li>`)}</ul>
      ${
        ctx.vagas.texto || ctx.horarios.length
          ? html`<div class="perfil__estado">${ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''}${
              ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''
            }</div>`
          : ''
      }
      <div class="botoes">${botao('botao--acento', ctx.botoes.principal)}${botao('botao--linha', ctx.botoes.secundario)}</div>
    </div>
    <div class="perfil__sobre"><p class="perfil__resumo">${ctx.apresentacao}</p>${linguas}</div>
    ${
      horas.length
        ? html`<aside class="perfil__horas" aria-labelledby="t-proximas" data-com-horarios>
      <p class="perfil__horas-titulo" id="t-proximas">Próximas horas livres</p>
      <ol>${horas.map((horario) => html`<li><a class="perfil__hora"${atalhoDaHora(horario)}><span class="perfil__hora-dia">${diaCurto(horario)}</span><strong>${horario.hora}</strong><span class="perfil__hora-onde">${horario.onde.split(' · ').map((parte) => html`<span>${parte}</span>`)}</span></a></li>`)}</ol>
      <a class="perfil__todas" href="#horarios">Todas as horas ${SETA}</a>
    </aside>`
        : ''
    }
  </div>
</section>`,
  ];

  // ---------- Os horários livres: cartões com o dia, a hora e onde ----------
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

  // ---------- Para quem: etiquetas; as áreas: cartões com um visto ----------
  if (ctx.paraQuem.length) {
    partes.push(
      seccao(
        'para-quem',
        html`<div class="contentor">${titulo('para-quem', 'Para quem', ctx.clinica ? 'Acompanhamos:' : 'Acompanho:')}<ul class="publicos">${ctx.paraQuem.map((publico) => html`<li>${publico}</li>`)}</ul></div>`,
      ),
    );
  }
  if (ctx.areas.length) {
    partes.push(
      seccao(
        'ajuda',
        Object.keys(ctx.textosDasAreas).length
          ? html`<div class="contentor">${titulo('ajuda', voz.ajuda)}<ul class="cartoes-areas cartoes-areas--com-texto" style="--colunas:${colunasComTexto(ctx.areas.length)}">${ctx.areas.map(
              (area) =>
                html`<li><span class="cartoes-areas__icone">${VISTO}</span><span class="cartoes-areas__corpo"><span class="cartoes-areas__nome">${area}</span>${
                  ctx.textosDasAreas[area] ? html`<span class="cartoes-areas__texto">${ctx.textosDasAreas[area]}</span>` : ''
                }</span></li>`,
            )}</ul></div>`
          : html`<div class="contentor">${titulo('ajuda', voz.ajuda)}<ul class="cartoes-areas" style="--colunas:${colunasPara(ctx.areas.length)}">${ctx.areas.map((area) => html`<li><span class="cartoes-areas__icone">${VISTO}</span>${area}</li>`)}</ul></div>`,
      ),
    );
  }

  // ---------- A equipa: cartões com a fotografia redonda ----------
  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`<div class="contentor">${titulo('equipa', 'A equipa')}<ul class="cartoes-equipa">${ctx.equipa.map(
          (membro) => html`<li class="profissional"><div class="profissional__foto">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '120px', largura: 240, altura: 240 }) : html`<span aria-hidden="true">${membro.iniciais}</span>`
          }</div><div><h3>${membro.nome}</h3><p class="profissional__titulo">${membro.titulo}</p><p class="profissional__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p class="profissional__sobre">${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="profissional__areas">${membro.areas.join(' · ')}</p>` : ''}</div></li>`,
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
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, n.º ${ctx.dados.cedula}</dd></div>`}
      </dl></div>`,
    ),
  );

  // ---------- O espaço: as fotografias numa grelha (sem a que está na capa do cartão) ----------
  const galeria = ctx.imagens.galeria.slice(capa ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    partes.push(
      seccao(
        'caminho',
        html`<div class="contentor">${titulo('caminho', voz.espaco)}${textoCorrido(ctx.comoChegar)}${galeria.length ? html`<div class="fotografias fotografias--${galeria.length}">${galeria.map(
          (foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 33vw, 100vw', largura: 900, altura: 675 })}</figure>`,
        )}</div>` : ''}</div>`,
      ),
    );
  }

  // ---------- Como trabalho, a primeira consulta e as consultas online ----------
  if (ctx.comoTrabalho.length) {
    partes.push(seccao('como-trabalho', html`<div class="contentor estreito">${titulo('como-trabalho', voz.comoTrabalho)}<div class="texto-corrido">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div></div>`));
  }
  // A primeira consulta: com o texto de sempre da profissão, a não ser que a pessoa a tenha tirado do site
  if (ctx.primeiraConsulta)
    partes.push(
      seccao(
        'primeira-consulta',
        html`<div class="contentor estreito">${titulo('primeira-consulta', voz.primeira)}<p class="caixa-nota">${ctx.primeiraConsulta}</p></div>`,
      ),
    );
  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`<div class="contentor">${titulo('online', voz.online, ctx.comoOnline.length ? '' : voz.introOnline)}${ctx.comoOnline.length ? textoCorrido(ctx.comoOnline) : html`<ol class="passos-numerados">${ctx.passosOnline.map(
          (passo, i) => html`<li><span class="passos-numerados__numero" aria-hidden="true">${i + 1}</span><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`,
        )}</ol>`}</div>`,
      ),
    );
  }

  // ---------- Sobre: o texto e a formação num cartão ao lado ----------
  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        html`<div class="contentor">${titulo('sobre', voz.sobre)}<div class="sobre-colunas"><div class="texto-corrido">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
          ctx.formacao.length ? html`<aside class="cartao-formacao"><h3>Formação</h3><ul>${ctx.formacao.map((linha) => html`<li>${VISTO}<span>${linha}</span></li>`)}</ul></aside>` : ''
        }</div></div>`,
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', html`<div class="contentor estreito">${titulo('quando-nao', voz.quandoNao)}<ul class="lista-pontos">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul></div>`));
  }

  // ---------- Os textos: cartões com uma linha fina ----------
  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`<div class="contentor">${titulo('textos', 'Textos')}<ul class="artigos">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li><a class="artigo-cartao" href="${texto.link}"><span class="artigo-cartao__data">${texto.data}</span><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="artigo-cartao__ler">Ler ${SETA}</span></a></li>`,
        )}</ul>${
          ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''
        }</div>`,
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', html`<div class="contentor estreito">${titulo('perguntas', 'Perguntas frequentes')}${perguntasHtml(ctx.perguntas)}</div>`));
  }

  // ---------- Os contactos: um cartão branco sobre o tom claro do acento ----------
  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos"><div class="contentor"><div class="cartao-contactos">
      <div>
        <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
        ${ctx.botoes.notaContactos ? html`<p class="cartao-contactos__nota">${ctx.botoes.notaContactos}</p>` : ''}
        ${ctx.aviso ? html`<p class="cartao-contactos__aviso"${atributosDoAviso(ctx.aviso)}>${CALENDARIO}${ctx.aviso.texto}</p>` : ''}
        <div class="botoes">${ctx.botoes.contactos.map((opcao, i) => botao(i === 0 ? 'botao--acento' : 'botao--linha', opcao))}</div>
        ${ctx.urgencias ? urgenciasHtml() : ''}
      </div>
      <dl class="cartao-contactos__lista">
        ${ctx.contactos.morada ? html`<div><dt>Morada</dt><dd>${ctx.contactos.morada}${ctx.contactos.mapa ? html`<br><a href="${ctx.contactos.mapa}" rel="noopener">Ver no mapa</a>` : ''}</dd></div>` : ''}
        <div><dt>Telefone</dt><dd><a href="${ctx.contactos.telLink}" data-contacto="telefone">${ctx.contactos.telefone}</a></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:${ctx.contactos.email}" data-contacto="email">${ctx.contactos.email}</a></dd></div>
      </dl>
    </div></div></section>`,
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
