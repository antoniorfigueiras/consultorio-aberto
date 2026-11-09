// Família Editorial: como uma revista de domingo. Papel tingido, títulos grandes em serifa (Newsreader), secções
// numeradas em versaletes com filetes finos, a abertura como uma capa (o retrato alto e legendado), as áreas como um
// índice, os serviços como uma lista de preços, o "sobre" como um artigo com capitular, e os contactos num bloco escuro.
import { atributos, cru, html } from '../html.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import { atributosDaHora, carasDaEquipa, escolhaDeQuem, imagemHtml, inicioPossivel, listaEmTexto, menuHtml, perguntasHtml, semPartir, textoCorrido } from './comuns.js';
import { emCidade } from '../../textos/cidades.js';

const SETA = cru('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');

// A frase de abertura com o fim em itálico, a partir da última vírgula: "Psicologia clínica para adultos, *em Braga e online.*"
function fraseComItalico(frase) {
  const corte = frase.lastIndexOf(', ');
  if (corte < 12 || corte > frase.length - 6) return html`${semPartir(frase)}`;
  return html`${semPartir(frase.slice(0, corte + 1))} <em>${semPartir(frase.slice(corte + 2))}</em>`;
}

function cabecalho(ctx, opcoes = {}) {
  // Nas páginas interiores (privacidade, textos), o menu leva à página inicial
  const prefixo = opcoes.interior ? (ctx.ligacoes.linkInicio ?? '') : '';
  const marca = ctx.imagens.logotipo
    ? html`<img class="topo__logotipo" src="${ctx.imagens.logotipo.src}" alt="${ctx.nome}" height="44"${atributos({ 'data-tom': ctx.imagens.logotipo.tom })}>`
    : html`<span class="topo__monograma">${cru(ctx.identidade.monograma)}</span><span class="topo__nome">${ctx.nome}</span>`;
  return html`<header class="topo">
  <div class="contentor topo__linha">
    <a class="topo__marca" href="${prefixo}#inicio">${marca}</a>
    ${menuHtml(ctx, prefixo)}
    ${botao('botao--acento topo__marcar', ctx.botoes.principal)}
  </div>
</header>`;
}

// Cada secção numerada: o número em versaletes, o filete e o título
const cabeca = (numero, id, titulo) => html`<header class="seccao__cabeca"><span class="seccao__numero" aria-hidden="true">${numero}</span><h2 id="t-${id}">${titulo}</h2></header>`;

function renderizar(ctx) {
  let contagem = 0;
  const numero = () => String(++contagem).padStart(2, '0');
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);

  // ---------- A capa ----------
  const rubrica = html`<p class="capa__rubrica"><span>${ctx.titulo}</span>${ctx.cidade ? html`<span>${ctx.cidade}</span>` : ctx.online ? html`<span>Online</span>` : ''}</p>`;
  const estado = html`<div class="capa__estado">
        ${ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''}
        ${ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''}
      </div>`;
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const texto = html`<div class="capa__texto">
      ${rubrica}
      <h1 id="t-inicio" class="capa__titulo">${fraseComItalico(ctx.frase)}</h1>
      <p class="capa__entrada">${ctx.apresentacao}</p>
      ${linguas}
      ${estado}
      <div class="botoes">${botao('botao--acento', ctx.botoes.principal)}${botao('botao--linha', ctx.botoes.secundario)}</div>
    </div>`;
  const ficha = html`<ul class="ficha">${ctx.selos.map((selo) => html`<li>${selo}</li>`)}</ul>`;
  const monogramaGrande = html`<div class="capa__monograma" aria-hidden="true">${cru(ctx.identidade.monograma)}</div>`;
  let capa;
  if (inicio === 'retrato' && ctx.clinica) {
    // Numa clínica, a equipa: até três retratos lado a lado, cada um com o nome, como a equipa de uma revista
    const caras = carasDaEquipa(ctx, 3);
    const tamanhos = `(min-width: 900px) ${Math.round(440 / caras.length)}px, ${Math.round(100 / caras.length)}vw`;
    capa = html`<div class="contentor capa__grelha">${texto}
    <div class="capa__equipa capa__equipa--${caras.length}" style="--caras:${caras.length}">${caras.map(
      (membro, i) => html`<figure class="capa__cara">${imagemHtml(membro.imagem, { tamanhos, prioridade: i === 0, largura: 600, altura: 800 })}<figcaption>${membro.nome}</figcaption></figure>`,
    )}</div>
  </div>`;
  } else if (inicio === 'retrato') {
    capa = html`<div class="contentor capa__grelha">${texto}
    <figure class="capa__retrato">${imagemHtml(ctx.imagens.retrato, { tamanhos: '(min-width: 900px) 440px, 100vw', prioridade: true, largura: 800, altura: 1000 })}<figcaption>${ctx.nome}, ${ctx.titulo.toLowerCase()}${ctx.cidade ? `, ${emCidade(ctx.cidade)}` : ''}.</figcaption></figure>
  </div>`;
  } else if (inicio === 'sala') {
    const sala = ctx.imagens.galeria[0];
    capa = html`<figure class="capa__sala">${imagemHtml({ ...sala, alt: '' }, { tamanhos: '100vw', prioridade: true, largura: 1200, altura: 800 })}</figure>
  <div class="contentor capa__grelha capa__grelha--sala">${texto}</div>`;
  } else {
    capa = html`<div class="contentor capa__grelha capa__grelha--tipografica">${texto}${monogramaGrande}</div>`;
  }
  const partes = [
    html`<section class="capa capa--${inicio}" id="inicio" aria-labelledby="t-inicio">${capa}<div class="contentor">${ficha}</div></section>`,
  ];

  // ---------- Agenda: os horários livres ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        html`<div class="contentor">${cabeca(numero(), 'horarios', 'Horários livres')}
      <p class="seccao__intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="agenda">${ctx.horarios.map(
        (horario) => html`<li${atributosDaHora(horario)}><a class="agenda__linha" href="${horario.link}" data-contacto="horario"><span class="agenda__dia">${horario.dia}</span><span class="agenda__hora">${horario.hora}</span><span class="agenda__onde">${horario.onde}</span>${SETA}</a></li>`,
      )}</ol></div>`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // ---------- Para quem, numa frase grande ----------
  if (ctx.paraQuem.length) {
    partes.push(
      seccao(
        'para-quem',
        html`<div class="contentor">${cabeca(numero(), 'para-quem', 'Para quem')}<p class="destaque">${ctx.clinica ? 'Acompanhamos' : 'Acompanho'} <em>${listaEmTexto(ctx.paraQuem)}</em>.</p></div>`,
      ),
    );
  }

  // ---------- As áreas, como um índice ----------
  if (ctx.areas.length) {
    partes.push(
      seccao(
        'ajuda',
        html`<div class="contentor">${cabeca(numero(), 'ajuda', voz.ajuda)}<ol class="indice">${ctx.areas.map(
          (area, i) =>
            html`<li><span class="indice__nome">${area}</span><span class="indice__numero" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>${
              ctx.textosDasAreas[area] ? html`<span class="indice__texto">${ctx.textosDasAreas[area]}</span>` : ''
            }</li>`,
        )}</ol></div>`,
      ),
    );
  }

  // ---------- A equipa (clínicas) ----------
  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`<div class="contentor">${cabeca(numero(), 'equipa', 'A equipa')}<ul class="equipa">${ctx.equipa.map(
          (membro) => html`<li class="membro">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '(min-width: 900px) 300px, 100vw', largura: 600, altura: 750 }) : html`<div class="membro__iniciais" aria-hidden="true">${membro.iniciais}</div>`
          }<h3>${membro.nome}</h3><p class="membro__titulo">${membro.titulo}</p><p class="membro__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p class="membro__sobre">${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="membro__areas">${membro.areas.join(' · ')}</p>` : ''}</li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- As consultas: a lista de preços e a ficha ----------
  partes.push(
    seccao(
      'consultas',
      html`<div class="contentor">${cabeca(numero(), 'consultas', voz.sessoes)}
      <ul class="precario">${ctx.servicos.map(
        (servico) => html`<li><span class="precario__nome">${servico.nome}</span><span class="precario__pontos" aria-hidden="true"></span><span class="precario__valor">${[servico.duracao, servico.preco].filter(Boolean).join(' · ')}</span>${
          servico.modo || servico.nota ? html`<span class="precario__nota">${[servico.modo, servico.nota].filter(Boolean).join('. ')}</span>` : ''
        }</li>`,
      )}</ul>
      <dl class="ficha-consultas">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, n.º ${ctx.dados.cedula}</dd></div>`}
      </dl></div>`,
    ),
  );

  // ---------- O consultório: uma reportagem com fotografias legendadas ----------
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    partes.push(
      seccao(
        'caminho',
        html`<div class="contentor">${cabeca(numero(), 'caminho', voz.espaco)}${textoCorrido(ctx.comoChegar)}${galeria.length ? html`<div class="reportagem reportagem--${galeria.length}">${galeria.map(
          (foto, i) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 50vw, 100vw', largura: 1200, altura: 900 })}<figcaption>${String(i + 1).padStart(2, '0')}</figcaption></figure>`,
        )}</div>` : ''}</div>`,
      ),
    );
  }

  // ---------- Como trabalho, a primeira consulta e as consultas online ----------
  if (ctx.comoTrabalho.length) {
    partes.push(seccao('como-trabalho', html`<div class="contentor">${cabeca(numero(), 'como-trabalho', voz.comoTrabalho)}<div class="colunas">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div></div>`));
  }
  // A primeira consulta: com o texto de sempre da profissão, a não ser que a pessoa a tenha tirado do site
  if (ctx.primeiraConsulta)
    partes.push(
      seccao(
        'primeira-consulta',
        html`<div class="contentor">${cabeca(numero(), 'primeira-consulta', voz.primeira)}<p class="nota-grande">${ctx.primeiraConsulta}</p></div>`,
      ),
    );
  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`<div class="contentor">${cabeca(numero(), 'online', voz.online)}${ctx.comoOnline.length ? '' : html`<p class="seccao__intro">${voz.introOnline}</p>`}${ctx.comoOnline.length ? textoCorrido(ctx.comoOnline) : html`<ol class="passos">${ctx.passosOnline.map(
          (passo, i) => html`<li><span class="passos__numero" aria-hidden="true">${i + 1}</span><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`,
        )}</ol>`}</div>`,
      ),
    );
  }

  // ---------- Sobre: um artigo com capitular e, ao lado, a formação ----------
  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        html`<div class="contentor">${cabeca(numero(), 'sobre', voz.sobre)}<div class="artigo${ctx.formacao.length ? ' artigo--com-lado' : ''}"><div class="artigo__corpo">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
          ctx.formacao.length ? html`<aside class="artigo__lado"><h3>Formação</h3><ul>${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></aside>` : ''
        }</div></div>`,
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', html`<div class="contentor">${cabeca(numero(), 'quando-nao', voz.quandoNao)}<ul class="lista-simples">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul></div>`));
  }

  // ---------- Textos: como os artigos de uma revista ----------
  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`<div class="contentor">${cabeca(numero(), 'textos', 'Textos')}<ul class="textos">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li><a class="texto-cartao" href="${texto.link}"><span class="texto-cartao__data">${texto.data}</span><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="texto-cartao__ler">Ler ${SETA}</span></a></li>`,
        )}</ul>${
          ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''
        }</div>`,
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', html`<div class="contentor estreito">${cabeca(numero(), 'perguntas', 'Perguntas frequentes')}${perguntasHtml(ctx.perguntas)}</div>`));
  }

  // ---------- Contactos, num bloco escuro ----------
  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos"><div class="contactos__monograma" aria-hidden="true">${cru(ctx.identidade.monograma)}</div><div class="contentor contactos__grelha">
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
  nome: 'editorial',
  // As letras a pré-carregar (as do primeiro ecrã) e todas as que o site usa (para publicar só essas)
  preload: ['newsreader-v1.woff2', 'instrument-sans-v1.woff2'],
  letras: ['newsreader-v1.woff2', 'newsreader-v1-ext.woff2', 'newsreader-italico-v1.woff2', 'newsreader-italico-v1-ext.woff2', 'instrument-sans-v1.woff2'],
  licencas: ['LICENCA-newsreader.txt', 'LICENCA-instrument.txt'],
  ritmo: ['claro', 'papel', 'claro', 'tom'],
  cabecalho,
  renderizar,
};
