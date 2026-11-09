// Família Atelier: uma sala acolhedora, em papel recortado. Areia e barro, com o acento tirado da fotografia; títulos
// em Fraunces (suave) e texto em Figtree. A abertura começa por um arco (a forma de uma porta) sobre uma forma orgânica
// gerada, com um seixo das vagas e da próxima hora na base, e a frase com um sublinhado como que feito à mão; as áreas
// são seixos, os serviços etiquetas com sombra, o consultório um percurso de arcos, e as secções separam-se com ondas.
// Tudo gerado a partir da semente de cada site.
import { atributos, cru, html } from '../html.js';
import { forma, onda, sublinhado } from '../identidade/padroes.js';
import { gerador } from '../identidade/aleatorio.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import {
  atalhoDaHora, atributosDaHora, carasDaEquipa, colunasComTexto, diaCurto, escolhaDeQuem, imagemHtml, inicioPossivel, listaEmTexto, menuHtml, perguntasHtml, proximasHoras, semPartir,
  textoCorrido,
} from './comuns.js';

const SETA = cru('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');

// As palavras com hífen (mexer-se, diz-me) não se partem ao fim da linha
// A frase de abertura com o fim sublinhado à mão, a partir da última vírgula
function fraseSublinhada(frase, semente) {
  const corte = frase.lastIndexOf(', ');
  if (corte < 12 || corte > frase.length - 6) return html`${semPartir(frase)}`;
  return html`${semPartir(frase.slice(0, corte + 1))} <span class="sublinhado">${semPartir(frase.slice(corte + 2))}${cru(sublinhado(`${semente}|capa`))}</span>`;
}

// Cada seixo com a sua forma (os raios dos cantos), tirada da semente e do nome: dois sites nunca têm os mesmos seixos
function formaDeSeixo(semente, nome) {
  const aleatorio = gerador(`${semente}|seixo|${nome}`);
  const r = () => 38 + Math.round(aleatorio() * 24);
  return `border-radius:${r()}% ${r()}% ${r()}% ${r()}% / ${r()}% ${r()}% ${r()}% ${r()}%`;
}

// Num seixo com texto, os cantos em píxeis: em percentagem, num cartão grande, as curvas comiam o texto
function formaDeSeixoComTexto(semente, nome) {
  const aleatorio = gerador(`${semente}|seixo|${nome}`);
  const r = () => 22 + Math.round(aleatorio() * 30);
  return `border-radius:${r()}px ${r()}px ${r()}px ${r()}px / ${r()}px ${r()}px ${r()}px ${r()}px`;
}

// Uma onda entre duas secções, pintada com o fundo da que vem a seguir (para: 'tom' ou 'escuro'); por cima dela vê-se a
// secção de antes. Fica no fim da abertura e no topo dos contactos.
const divisoria = (semente, n, para) => html`<div class="divisoria" data-para="${para}" aria-hidden="true">${cru(onda(`${semente}|${n}`, { classe: 'p-fundo' }))}</div>`;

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

// O título de cada secção, com uma pequena forma orgânica ao lado
const titulo = (id, texto, semente) => html`<header class="cabeca"><span class="cabeca__forma" aria-hidden="true">${cru(forma(`${semente}|${id}`, { classe: 'p1' }))}</span><h2 id="t-${id}">${texto}</h2></header>`;

function renderizar(ctx) {
  const { voz } = ctx;
  const semente = ctx.identidade.semente;
  const inicio = inicioPossivel(ctx);

  // ---------- A abertura: o arco ----------
  // No telemóvel, o arco vem primeiro: o retrato (ou a sala, ou o monograma sobre a forma orgânica gerada), com um seixo
  // de fundo sólido por cima da base dele, com as vagas e a próxima hora livre. Depois, o nome, a frase com o sublinhado
  // à mão e o botão principal em forma de seixo. No computador, o arco fica à direita e o texto à esquerda.
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  let dentroDoArco;
  if (inicio === 'retrato') dentroDoArco = imagemHtml(ctx.imagens.retrato, { tamanhos: '(min-width: 861px) 440px, 80vw', prioridade: true, largura: 800, altura: 1000 });
  else if (inicio === 'sala') dentroDoArco = imagemHtml({ ...ctx.imagens.galeria[0], alt: '' }, { tamanhos: '(min-width: 861px) 440px, 80vw', prioridade: true, largura: 800, altura: 1000 });
  else dentroDoArco = html`<div class="arco__monograma" aria-hidden="true">${cru(ctx.identidade.monograma)}</div>`;
  let arco = html`<figure class="arco">${dentroDoArco}</figure>`;
  if (inicio === 'retrato' && ctx.clinica) {
    // Numa clínica, a equipa: até três arcos lado a lado, o do meio mais alto (com uma pessoa só, o arco de sempre)
    const caras = carasDaEquipa(ctx, 3);
    const tamanhos = `(min-width: 861px) ${Math.round(440 / caras.length)}px, ${Math.round(88 / caras.length)}vw`;
    arco =
      caras.length === 1
        ? html`<figure class="arco">${imagemHtml(caras[0].imagem, { tamanhos: '(min-width: 861px) 440px, 80vw', prioridade: true, largura: 800, altura: 1000 })}</figure>`
        : html`<div class="arcos arcos--${caras.length}" style="--caras:${caras.length}">${caras.map(
            (membro, i) => html`<figure class="arco">${imagemHtml(membro.imagem, { tamanhos, prioridade: i === 0, largura: 600, altura: 1000 })}</figure>`,
          )}</div>`;
  }
  // O seixo da base do arco: as vagas e a próxima hora livre (as três primeiras vão no HTML e vê-se a primeira que ainda
  // não passou; o site.js tira as que passam)
  const horas = proximasHoras(ctx, 3);
  const seixo =
    ctx.vagas.texto || horas.length
      ? html`<div class="seixo-vagas" style="${formaDeSeixoComTexto(semente, 'vagas')}">${
          ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''
        }${
          horas.length
            ? html`<div class="seixo-vagas__horas" data-com-horarios><p>Próxima hora livre</p><ol>${horas.map(
                (horario) => html`<li><a${atalhoDaHora(horario)}><strong>${diaCurto(horario)}, ${horario.hora}</strong> ${SETA}</a></li>`,
              )}</ol></div>`
            : ''
        }</div>`
      : '';
  const partes = [
    html`<section class="abertura abertura--${inicio}" id="inicio" aria-labelledby="t-inicio">
  <div class="contentor abertura__grelha">
    <div class="abertura__arco">
      <div class="abertura__forma" aria-hidden="true">${cru(forma(`${semente}|abertura`, { classe: 'p2' }))}</div>
      ${arco}
      ${seixo}
    </div>
    <div class="abertura__texto">
      <p class="abertura__quem"><span class="abertura__nome">${ctx.nome}</span> ${ctx.titulo}${ctx.cidade ? html` · ${ctx.cidade}` : ctx.online ? ' · Online' : ''}</p>
      <h1 id="t-inicio" class="abertura__titulo">${fraseSublinhada(ctx.frase, semente)}</h1>
      <div class="botoes"><span class="abertura__marcar" style="${formaDeSeixoComTexto(semente, 'botao').replace('border-radius:', '--forma:')}">${botao('botao--acento', ctx.botoes.principal)}</span>${botao('botao--linha', ctx.botoes.secundario)}</div>
      <p class="abertura__entrada">${ctx.apresentacao}</p>
      ${linguas}
      ${ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''}
    </div>
  </div>
  <div class="contentor"><ul class="selos">${ctx.selos.map((selo) => html`<li>${selo}</li>`)}</ul></div>
  ${divisoria(semente, 1, 'tom')}
</section>`,
  ];

  // ---------- Os horários livres: cartões redondos, lado a lado ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        html`<div class="contentor">${titulo('horarios', 'Horários livres', semente)}
      <p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="cartoes-hora">${ctx.horarios.map(
        (horario) => html`<li${atributosDaHora(horario)}><a href="${horario.link}" data-contacto="horario"><span class="cartoes-hora__dia">${horario.dia}</span><span class="cartoes-hora__hora">${horario.hora}</span><span class="cartoes-hora__onde">${horario.onde}</span></a></li>`,
      )}</ol></div>`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // ---------- Para quem e as áreas: a frase, e os seixos ----------
  if (ctx.paraQuem.length) {
    partes.push(
      seccao(
        'para-quem',
        html`<div class="contentor estreito">${titulo('para-quem', 'Para quem', semente)}<p class="frase-grande">${ctx.clinica ? 'Acompanhamos' : 'Acompanho'} ${listaEmTexto(ctx.paraQuem)}.</p></div>`,
      ),
    );
  }
  if (ctx.areas.length) {
    partes.push(
      seccao(
        'ajuda',
        Object.keys(ctx.textosDasAreas).length
          ? html`<div class="contentor">${titulo('ajuda', voz.ajuda, semente)}<ul class="seixos seixos--com-texto" style="--colunas:${colunasComTexto(ctx.areas.length)}">${ctx.areas.map(
              (area) =>
                html`<li style="${formaDeSeixoComTexto(semente, area)}"><span class="seixo__nome">${area}</span>${
                  ctx.textosDasAreas[area] ? html`<span class="seixo__texto">${ctx.textosDasAreas[area]}</span>` : ''
                }</li>`,
            )}</ul></div>`
          : html`<div class="contentor">${titulo('ajuda', voz.ajuda, semente)}<ul class="seixos">${ctx.areas.map((area) => html`<li style="${formaDeSeixo(semente, area)}">${area}</li>`)}</ul></div>`,
      ),
    );
  }

  // ---------- A equipa: cada pessoa num arco ----------
  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`<div class="contentor">${titulo('equipa', 'A equipa', semente)}<ul class="pessoas">${ctx.equipa.map(
          (membro) => html`<li class="pessoa"><div class="pessoa__arco">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '(min-width: 900px) 280px, 70vw', largura: 600, altura: 750 }) : html`<span class="pessoa__iniciais" aria-hidden="true">${membro.iniciais}</span>`
          }</div><h3>${membro.nome}</h3><p class="pessoa__titulo">${membro.titulo}</p><p class="pessoa__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p class="pessoa__sobre">${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="pessoa__areas">${membro.areas.join(' · ')}</p>` : ''}</li>`,
        )}</ul></div>`,
      ),
    );
  }

  // ---------- As consultas: etiquetas com sombra, e a ficha numa caixa macia ----------
  partes.push(
    seccao(
      'consultas',
      html`<div class="contentor">${titulo('consultas', voz.sessoes, semente)}
      <ul class="etiquetas">${ctx.servicos.map(
        (servico) => html`<li class="etiqueta"><span class="etiqueta__furo" aria-hidden="true"></span><h3>${servico.nome}</h3><p class="etiqueta__valor">${[servico.duracao, servico.preco].filter(Boolean).join(' · ')}</p>${
          servico.modo || servico.nota ? html`<p class="etiqueta__nota">${[servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
        }</li>`,
      )}</ul>
      <dl class="caixa-ficha">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, n.º ${ctx.dados.cedula}</dd></div>`}
      </dl></div>`,
    ),
  );

  // ---------- O consultório: um percurso de arcos, ligados por uma linha a tracejado ----------
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    const legendas = ['A chegada', 'A sala', 'O espaço', 'Até já'];
    partes.push(
      seccao(
        'caminho',
        html`<div class="contentor">${titulo('caminho', voz.espaco, semente)}${textoCorrido(ctx.comoChegar)}${galeria.length ? html`<ol class="percurso percurso--${galeria.length}">${galeria.map(
          (foto, i) => html`<li><figure class="percurso__arco">${imagemHtml(foto, { tamanhos: '(min-width: 900px) 30vw, 80vw', largura: 700, altura: 900 })}</figure><p class="percurso__legenda"><span>${i + 1}</span>${legendas[i]}</p></li>`,
        )}</ol>` : ''}</div>`,
      ),
    );
  }

  // ---------- Como trabalho, a primeira consulta e as consultas online ----------
  if (ctx.comoTrabalho.length) {
    partes.push(seccao('como-trabalho', html`<div class="contentor estreito">${titulo('como-trabalho', voz.comoTrabalho, semente)}<div class="texto-macio">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div></div>`));
  }
  // A primeira consulta: com o texto de sempre da profissão, a não ser que a pessoa a tenha tirado do site
  if (ctx.primeiraConsulta)
    partes.push(
      seccao(
        'primeira-consulta',
        html`<div class="contentor estreito">${titulo('primeira-consulta', voz.primeira, semente)}<p class="balao">${ctx.primeiraConsulta}</p></div>`,
      ),
    );
  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`<div class="contentor">${titulo('online', voz.online, semente)}${ctx.comoOnline.length ? '' : html`<p class="intro">${voz.introOnline}</p>`}${ctx.comoOnline.length ? textoCorrido(ctx.comoOnline) : html`<ol class="passos-macios">${ctx.passosOnline.map(
          (passo, i) => html`<li><span class="passos-macios__numero" aria-hidden="true">${i + 1}</span><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`,
        )}</ol>`}</div>`,
      ),
    );
  }

  // ---------- Sobre: o texto, e a formação num cartão ----------
  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        html`<div class="contentor">${titulo('sobre', voz.sobre, semente)}<div class="sobre${ctx.formacao.length ? ' sobre--com-formacao' : ''}"><div class="sobre__texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
          ctx.formacao.length ? html`<aside class="sobre__formacao"><h3>Formação</h3><ul>${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></aside>` : ''
        }</div></div>`,
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', html`<div class="contentor estreito">${titulo('quando-nao', voz.quandoNao, semente)}<ul class="lista-macia">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul></div>`));
  }

  // ---------- Os textos: cartões de cantos redondos ----------
  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`<div class="contentor">${titulo('textos', 'Textos', semente)}<ul class="cartoes-texto">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li><a href="${texto.link}"><span class="cartoes-texto__data">${texto.data}</span><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="cartoes-texto__ler">Ler ${SETA}</span></a></li>`,
        )}</ul>${
          ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''
        }</div>`,
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', html`<div class="contentor estreito">${titulo('perguntas', 'Perguntas frequentes', semente)}${perguntasHtml(ctx.perguntas)}</div>`));
  }

  // ---------- Os contactos: a sala ao fim do dia, com uma onda por cima e a forma do monograma ----------
  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos">${divisoria(semente, 2, 'escuro')}<div class="contactos__forma" aria-hidden="true">${cru(forma(`${semente}|contactos`, { classe: 'p3' }))}</div><div class="contentor contactos__grelha">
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
  nome: 'atelier',
  preload: ['fraunces-suave-v1.woff2', 'figtree-v1.woff2'],
  letras: ['fraunces-suave-v1.woff2', 'fraunces-suave-v1-ext.woff2', 'figtree-v1.woff2', 'figtree-v1-ext.woff2'],
  licencas: ['LICENCA-fraunces.txt', 'LICENCA-figtree.txt'],
  ritmo: ['tom', 'claro', 'papel'],
  cabecalho,
  renderizar,
};
