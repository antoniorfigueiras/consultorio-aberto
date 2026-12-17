// Família Atelier: uma sala acolhedora, com uma só forma: o arco, a da porta do consultório. Areia e barro, com o acento
// tirado da fotografia; títulos em Fraunces (suave) e texto em Figtree. Na abertura, o arco (o retrato, a sala ou o
// monograma) assenta numa linha, como uma porta no chão, e por baixo dela ficam as vagas, a próxima hora e os dados
// principais. Nas secções, o título fica à esquerda e o conteúdo à direita, em listas com linhas finas.
// Até 17/12/2026 tinha formas geradas, um sublinhado à mão, seixos, etiquetas tortas e ondas: saíram (pesquisa/08).
import { atributos, cru, html } from '../html.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import {
  atalhoDaHora, atributosDaHora, carasDaEquipa, diaCurto, escolhaDeQuem, imagemHtml, inicioPossivel, ligacaoDasHoras, paraQuemEmTexto, menuHtml, perguntasHtml, proximasHoras, semPartir,
  textoCorrido,
} from './comuns.js';

const SETA = cru('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');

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

// Cada secção: o título à esquerda e o conteúdo à direita (no telemóvel, um por baixo do outro)
const bloco = (id, texto, conteudo) => html`<div class="contentor bloco"><h2 class="bloco__titulo" id="t-${id}">${texto}</h2><div class="bloco__corpo">${conteudo}</div></div>`;

function renderizar(ctx) {
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);

  // ---------- A abertura: o arco ----------
  // No telemóvel, o arco vem primeiro, a assentar numa linha; depois, as vagas e a próxima hora livre, o nome, a frase e
  // os contactos. No computador, o arco fica à direita e o texto à esquerda, os dois sobre a mesma linha.
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  let dentroDoArco;
  if (inicio === 'retrato') dentroDoArco = imagemHtml(ctx.imagens.retrato, { tamanhos: '(min-width: 861px) 460px, 80vw', prioridade: true, largura: 800, altura: 1000 });
  else if (inicio === 'sala') dentroDoArco = imagemHtml({ ...ctx.imagens.galeria[0], alt: '' }, { tamanhos: '(min-width: 861px) 460px, 80vw', prioridade: true, largura: 800, altura: 1000 });
  else dentroDoArco = html`<div class="arco__monograma" aria-hidden="true">${cru(ctx.identidade.monograma)}</div>`;
  let arco = html`<figure class="arco">${dentroDoArco}</figure>`;
  if (inicio === 'retrato' && ctx.clinica) {
    // Numa clínica, a equipa: até três arcos lado a lado, o do meio mais alto (com uma pessoa só, o arco de sempre)
    const caras = carasDaEquipa(ctx, 3);
    const tamanhos = `(min-width: 861px) ${Math.round(480 / caras.length)}px, ${Math.round(88 / caras.length)}vw`;
    arco =
      caras.length === 1
        ? html`<figure class="arco">${imagemHtml(caras[0].imagem, { tamanhos: '(min-width: 861px) 460px, 80vw', prioridade: true, largura: 800, altura: 1000 })}</figure>`
        : html`<div class="arcos arcos--${caras.length}" style="--caras:${caras.length}">${caras.map(
            (membro, i) => html`<figure class="arco">${imagemHtml(membro.imagem, { tamanhos, prioridade: i === 0, largura: 600, altura: 1000 })}</figure>`,
          )}</div>`;
  }
  // Por baixo da linha: as vagas e a próxima hora livre (as três primeiras vão no HTML e vê-se a primeira que ainda não
  // passou; o site.js tira as que passam)
  const horas = proximasHoras(ctx, 3);
  const agora =
    ctx.vagas.texto || horas.length
      ? html`<div class="agora">${
          ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''
        }${
          horas.length
            ? html`<div class="agora__horas" data-com-horarios><p>Próxima hora livre</p><ol>${horas.map(
                (horario) => html`<li><a${atalhoDaHora(horario)}>${diaCurto(horario)}, ${horario.hora}</a></li>`,
              )}</ol></div>`
            : ''
        }</div>`
      : '';
  const partes = [
    html`<section class="abertura abertura--${inicio}${ctx.clinica ? ' abertura--clinica' : ''}" id="inicio" aria-labelledby="t-inicio">
  <div class="contentor abertura__grelha">
    <div class="abertura__arco">${arco}</div>
    ${agora}
    <div class="abertura__texto">
      <p class="abertura__quem"><span class="abertura__nome">${ctx.nome}</span> ${ctx.titulo}${ctx.cidade ? html` · ${ctx.cidade}` : ctx.online ? ' · Online' : ''}</p>
      <h1 id="t-inicio" class="abertura__titulo">${semPartir(ctx.frase)}</h1>
      <p class="abertura__entrada">${ctx.apresentacao}</p>
      ${linguas}
      <div class="botoes">${botao('botao--acento', ctx.botoes.principal)}${botao('botao--simples', ctx.botoes.secundario)}</div>
      ${ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''}
    </div>
    <ul class="selos">${ctx.selos.map((selo) => html`<li>${selo}</li>`)}</ul>
  </div>
</section>`,
  ];

  // ---------- Os horários livres: um por linha ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        bloco(
          'horarios',
          'Horários livres',
          html`<p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="horas">${ctx.horarios.map(
        (horario) => html`<li${atributosDaHora(horario)}><a href="${horario.link}" data-contacto="horario"><span class="horas__hora">${horario.hora}</span><span class="horas__dia">${horario.dia}</span><span class="horas__onde">${horario.onde}</span></a></li>`,
      )}</ol>`,
        ),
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
        bloco(
          'ajuda',
          voz.ajuda,
          html`${ctx.paraQuem.length ? html`<p class="intro">${paraQuemEmTexto(ctx)}</p>` : ''}<ul class="areas${comTexto ? ' areas--com-texto' : ''}">${ctx.areas.map(
            (area) => html`<li><span class="areas__nome">${area}</span>${ctx.textosDasAreas[area] ? html`<span class="areas__texto">${ctx.textosDasAreas[area]}</span>` : ''}</li>`,
          )}</ul>`,
        ),
      ),
    );
  }

  // ---------- A equipa: cada pessoa num arco ----------
  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        bloco(
          'equipa',
          'A equipa',
          html`<ul class="pessoas">${ctx.equipa.map(
            (membro) => html`<li class="pessoa"><div class="pessoa__arco">${
              membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '(min-width: 900px) 280px, 70vw', largura: 600, altura: 750 }) : html`<span class="pessoa__iniciais" aria-hidden="true">${membro.iniciais}</span>`
            }</div><h3>${membro.nome}</h3><p class="pessoa__titulo">${membro.titulo}</p><p class="pessoa__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
              membro.sobre ? html`<p class="pessoa__sobre">${membro.sobre}</p>` : ''
            }${membro.areas?.length ? html`<p class="pessoa__areas">${membro.areas.join(' · ')}</p>` : ''}${ligacaoDasHoras(ctx, membro)}</li>`,
          )}</ul>`,
        ),
      ),
    );
  }

  // ---------- As consultas: a lista de preços e a ficha ----------
  partes.push(
    seccao(
      'consultas',
      bloco(
        'consultas',
        voz.sessoes,
        html`<ul class="precos">${ctx.servicos.map(
          (servico) => html`<li><h3>${servico.nome}</h3>${servico.preco ? html`<p class="precos__valor">${servico.preco}</p>` : ''}${
            servico.duracao || servico.modo || servico.nota ? html`<p class="precos__nota">${[servico.duracao, servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
          }</li>`,
        )}</ul>
      <dl class="ficha">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, <span class="junto">n.º ${ctx.dados.cedula}</span></dd></div>`}
      </dl>`,
      ),
    ),
  );

  // ---------- O consultório: como chegar e as fotografias, a primeira num arco ----------
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    partes.push(
      seccao(
        'caminho',
        html`${bloco('caminho', voz.espaco, textoCorrido(ctx.comoChegar))}${
          galeria.length
            ? html`<div class="contentor"><div class="espaco espaco--${galeria.length}">${galeria.map((foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 46vw, 92vw', largura: 900, altura: 1000 })}</figure>`)}</div></div>`
            : ''
        }`,
      ),
    );
  }

  // ---------- Como trabalho, a primeira consulta e as consultas online ----------
  if (ctx.comoTrabalho.length) {
    partes.push(seccao('como-trabalho', bloco('como-trabalho', voz.comoTrabalho, html`<div class="texto">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div>`)));
  }
  // A primeira consulta: com o texto de sempre da profissão, a não ser que a pessoa a tenha tirado do site
  if (ctx.primeiraConsulta) partes.push(seccao('primeira-consulta', bloco('primeira-consulta', voz.primeira, html`<p class="texto-grande">${ctx.primeiraConsulta}</p>`)));
  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        bloco(
          'online',
          voz.online,
          ctx.comoOnline.length
            ? textoCorrido(ctx.comoOnline)
            : html`<p class="intro">${voz.introOnline}</p><ol class="passos">${ctx.passosOnline.map((passo) => html`<li><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`)}</ol>`,
        ),
      ),
    );
  }

  // ---------- Sobre: o texto e, por baixo, a formação ----------
  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        bloco(
          'sobre',
          voz.sobre,
          html`<div class="texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
            ctx.formacao.length ? html`<div class="formacao"><h3>${voz.formacao}</h3><ul class="linhas">${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></div>` : ''
          }`,
        ),
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', bloco('quando-nao', voz.quandoNao, html`<ul class="linhas">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul>`)));
  }

  // ---------- Os textos: uma lista, com a data, o título e o resumo ----------
  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        bloco(
          'textos',
          'Textos',
          html`<ul class="artigos">${ctx.textos.slice(0, 3).map(
            (texto) => html`<li><a href="${texto.link}"><span class="artigos__data">${texto.data}</span><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="artigos__ler">Ler ${SETA}</span></a></li>`,
          )}</ul>${
            ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''
          }`,
        ),
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', bloco('perguntas', 'Perguntas frequentes', perguntasHtml(ctx.perguntas))));
  }

  // ---------- Os contactos: um bloco escuro ----------
  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos"><div class="contentor contactos__grelha">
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
  nome: 'atelier',
  preload: ['fraunces-suave-v1.woff2', 'figtree-v1.woff2'],
  letras: ['fraunces-suave-v1.woff2', 'fraunces-suave-v1-ext.woff2', 'figtree-v1.woff2', 'figtree-v1-ext.woff2'],
  licencas: ['LICENCA-fraunces.txt', 'LICENCA-figtree.txt'],
  ritmo: ['papel', 'claro'],
  cabecalho,
  renderizar,
};
