// Família Lado (só na psicologia): a pessoa está sempre ao lado do que se lê. No computador, o retrato, o nome e a
// próxima hora livre ficam parados à esquerda, e a página corre à direita; no telemóvel, o retrato abre a página e a
// próxima hora fica na barra de baixo, ao lado do botão. Uma só letra (Familjen Grotesk), fundo claro e um só bloco
// escuro, o do retrato. Precisa de um bom retrato: nas propostas, só aparece a quem o tem (identidade/propostas.js).
// Maquete: pesquisa/maquetes-familias/psicologia-sobrias/lado.html (17/12/2026).
import { atributos, html } from '../html.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import {
  atalhoDaHora, atributosDaHora, carasDaEquipa, diaCurto, escolhaDeQuem, fichaPratica, imagemHtml, inicioPossivel, ligacaoDasHoras, menuHtml, ondeCurto, paraQuemEmTexto, perguntasHtml, proximasHoras, semPartir,
  textoCorrido,
} from './comuns.js';

const vagasHtml = (ctx) => (ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : '');

// A próxima hora livre: vão as três primeiras no HTML e vê-se a primeira que ainda não passou (o site.js tira as outras)
const proximaHora = (ctx) => {
  const horas = proximasHoras(ctx, 3);
  return horas.length
    ? html`<div class="proxima" data-com-horarios><p>Próxima hora livre</p><ol>${horas.map((horario) => html`<li><a${atalhoDaHora(horario)}>${diaCurto(horario)}, ${horario.hora}</a></li>`)}</ol></div>`
    : '';
};

// A fotografia da ficha: o retrato, as caras da equipa ou a sala; sem fotografias, a ficha é só o bloco com o nome
function fotografiaDaFicha(ctx) {
  const inicio = inicioPossivel(ctx);
  const medidas = { tamanhos: '(min-width: 1000px) 36vw, 100vw', prioridade: true, largura: 1000, altura: 1200 };
  if (inicio === 'retrato' && ctx.clinica) {
    const caras = carasDaEquipa(ctx, 4);
    return html`<div class="ficha__fotografia ficha__caras ficha__caras--${caras.length}">${caras.map((membro, i) => imagemHtml(membro.imagem, { ...medidas, tamanhos: '(min-width: 1000px) 18vw, 50vw', prioridade: i === 0 }))}</div>`;
  }
  if (inicio === 'retrato') return html`<div class="ficha__fotografia">${imagemHtml(ctx.imagens.retrato, medidas)}</div>`;
  if (inicio === 'sala') return html`<div class="ficha__fotografia">${imagemHtml(ctx.imagens.galeria[0], medidas)}</div>`;
  return '';
}

function cabecalho(ctx, opcoes = {}) {
  const prefixo = opcoes.interior ? (ctx.ligacoes.linkInicio ?? '') : '';
  const fotografia = fotografiaDaFicha(ctx);
  const onde = [ctx.cidade, ctx.online ? 'online' : ''].filter(Boolean).join(' e ');
  const marca = ctx.imagens.logotipo
    ? html`<img class="topo__logotipo" src="${ctx.imagens.logotipo.src}" alt="${ctx.nome}" height="44"${atributos({ 'data-tom': ctx.imagens.logotipo.tom })}>`
    : html`<span class="topo__nome">${ctx.nome}</span>`;
  return html`<header class="topo ficha${fotografia ? '' : ' ficha--so-nome'}${opcoes.interior ? ' ficha--interior' : ''}">
  ${fotografia}
  <div class="ficha__dados">
    <a class="topo__marca" href="${prefixo}#inicio">${marca}</a>
    <p class="ficha__titulo">${ctx.titulo}${onde ? html`, <span class="junto">${onde}</span>` : ''}</p>
    ${menuHtml(ctx, prefixo)}
    <div class="ficha__marcar">${opcoes.interior ? '' : proximaHora(ctx)}${botao('botao--claro topo__marcar', ctx.botoes.principal)}</div>
  </div>
</header>`;
}

// A barra do telemóvel: a próxima hora livre (ou as vagas) e o botão. Fica sempre, porque a abertura não repete o botão
const barra = (ctx, { interior = false } = {}) => html`<div class="barra-movel barra-lado" data-sempre>${(!interior && proximaHora(ctx)) || vagasHtml(ctx)}${botao('botao--acento', ctx.botoes.principal)}</div>`;

const titulo = (id, texto) => html`<h2 class="titulo-seccao" id="t-${id}">${texto}</h2>`;

// As horas juntas por dia, pela ordem em que vêm
function porDia(horarios) {
  const dias = new Map();
  for (const horario of horarios) {
    const dia = horario.quando.slice(0, 10);
    dias.set(dia, [...(dias.get(dia) ?? []), horario]);
  }
  return [...dias.values()];
}

function renderizar(ctx) {
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const partes = [
    html`<section class="abertura abertura--${inicio}" id="inicio" aria-labelledby="t-inicio">
  <h1 id="t-inicio">${semPartir(ctx.frase)}</h1>
  <p class="abertura__entrada">${ctx.apresentacao}</p>
  ${linguas}
  ${vagasHtml(ctx)}
  <div class="abertura__ligacoes">${ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''}${botao('botao--simples', ctx.botoes.secundario)}</div>
</section>`,
  ];

  // ---------- Os horários livres: uma coluna por dia ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        html`${titulo('horarios', 'Horários livres')}<p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="semana">${porDia(ctx.horarios).map(
        (horas) => html`<li class="dia"><p class="dia__nome"><span class="dia__semana">${diaCurto(horas[0]).split(', ')[0]}</span> <span class="dia__data">${diaCurto(horas[0]).split(', ')[1]}</span></p><ol>${horas.map(
          (horario) => html`<li${atributosDaHora(horario)}><a class="hora" href="${horario.link}" data-contacto="horario"><span class="hora__hora">${horario.hora}</span> <span class="hora__onde">${ondeCurto(horario)}</span></a></li>`,
        )}</ol></li>`,
      )}</ol>`,
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  // ---------- As áreas: duas colunas, sem caixas ----------
  if (ctx.areas.length) {
    const comTexto = Object.keys(ctx.textosDasAreas).length > 0;
    partes.push(
      seccao(
        'ajuda',
        html`${titulo('ajuda', voz.ajuda)}${ctx.paraQuem.length ? html`<p class="intro">${paraQuemEmTexto(ctx)}</p>` : ''}<ul class="areas${comTexto ? ' areas--com-texto' : ''}">${ctx.areas.map(
          (area) => html`<li><span class="areas__nome">${area}</span>${ctx.textosDasAreas[area] ? html`<span class="areas__texto">${ctx.textosDasAreas[area]}</span>` : ''}</li>`,
        )}</ul>`,
      ),
    );
  }

  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`${titulo('equipa', 'A equipa')}<ul class="equipa">${ctx.equipa.map(
          (membro) => html`<li class="membro"><div class="membro__foto">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '160px', largura: 320, altura: 400 }) : html`<span aria-hidden="true">${membro.iniciais}</span>`
          }</div><div><h3>${membro.nome}</h3><p>${membro.titulo}</p><p class="membro__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p class="membro__sobre">${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="membro__cedula">${membro.areas.join(' · ')}</p>` : ''}${ligacaoDasHoras(ctx, membro)}</div></li>`,
        )}</ul>`,
      ),
    );
  }

  // ---------- As consultas: o nome e, à direita, o preço ----------
  partes.push(
    seccao(
      'consultas',
      html`${titulo('consultas', `${voz.sessoes} e preços`)}<ul class="servicos">${ctx.servicos.map(
        (servico) => html`<li><h3>${servico.nome}</h3>${servico.preco ? html`<strong>${servico.preco}</strong>` : ''}${
          servico.duracao || servico.modo || servico.nota ? html`<p>${[servico.duracao, servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
        }</li>`,
      )}</ul>
      ${fichaPratica(ctx)}`,
    ),
  );

  // ---------- A primeira consulta: uma faixa, com o texto maior ----------
  if (ctx.primeiraConsulta) {
    partes.push(seccao('primeira-consulta', html`${titulo('primeira-consulta', voz.primeira)}<p class="texto-grande">${ctx.primeiraConsulta}</p>`, { classe: 'larga' }));
  }

  if (ctx.comoTrabalho.length) {
    partes.push(seccao('como-trabalho', html`${titulo('como-trabalho', voz.comoTrabalho)}<div class="texto">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div>`));
  }

  // ---------- O consultório: a fotografia e, ao lado, como chegar ----------
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  if (galeria.length || ctx.comoChegar.length) {
    const [primeira, ...outras] = galeria;
    partes.push(
      seccao(
        'caminho',
        html`${titulo('caminho', voz.espaco)}<div class="sala${primeira && ctx.comoChegar.length ? ' sala--com-texto' : ''}">${
          primeira ? html`<figure>${imagemHtml(primeira, { tamanhos: '(min-width: 1000px) 30vw, 92vw', largura: 900, altura: 1100 })}</figure>` : ''
        }${textoCorrido(ctx.comoChegar)}</div>${
          outras.length
            ? html`<div class="fotografias fotografias--${outras.length}">${outras.map((foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 1000px) 30vw, 92vw', largura: 900, altura: 675 })}</figure>`)}</div>`
            : ''
        }`,
      ),
    );
  }

  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`${titulo('online', voz.online)}${
          ctx.comoOnline.length
            ? textoCorrido(ctx.comoOnline)
            : html`<p class="intro">${voz.introOnline}</p><ol class="passos">${ctx.passosOnline.map((passo) => html`<li><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`)}</ol>`
        }`,
      ),
    );
  }

  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        html`${titulo('sobre', voz.sobre)}<div class="texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
          ctx.formacao.length ? html`<div class="formacao"><h3>${voz.formacao}</h3><ul class="linhas">${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></div>` : ''
        }`,
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', html`${titulo('quando-nao', voz.quandoNao)}<ul class="linhas">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul>`));
  }

  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`${titulo('textos', 'Textos')}<ul class="artigos">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li><a href="${texto.link}"><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="artigos__data">${texto.data}</span></a></li>`,
        )}</ul>${ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''}`,
      ),
    );
  }

  if (ctx.perguntas.length) partes.push(seccao('perguntas', html`${titulo('perguntas', 'Perguntas frequentes')}${perguntasHtml(ctx.perguntas)}`));

  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos">
      <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
      ${ctx.botoes.notaContactos ? html`<p class="contactos__nota">${ctx.botoes.notaContactos}</p>` : ''}
      ${ctx.aviso ? html`<p class="contactos__aviso"${atributosDoAviso(ctx.aviso)}>${CALENDARIO}${ctx.aviso.texto}</p>` : ''}
      <dl class="contactos__lista">
        <div><dt>Telefone</dt><dd><a href="${ctx.contactos.telLink}" data-contacto="telefone">${ctx.contactos.telefone}</a></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:${ctx.contactos.email}" data-contacto="email">${ctx.contactos.email}</a></dd></div>
        ${ctx.contactos.morada ? html`<div><dt>Morada</dt><dd>${ctx.contactos.morada}${ctx.contactos.mapa ? html`<br><a href="${ctx.contactos.mapa}" rel="noopener">Ver no mapa</a>` : ''}</dd></div>` : ''}
      </dl>
      <div class="botoes">${ctx.botoes.contactos.map((opcao, i) => botao(i === 0 ? 'botao--acento' : 'botao--simples', opcao))}</div>
      ${ctx.urgencias ? urgenciasHtml() : ''}
    </section>`,
  );
  return html`${partes}`;
}

export default {
  nome: 'lado',
  preload: ['familjen-v1.woff2'],
  letras: ['familjen-v1.woff2', 'familjen-v1-ext.woff2'],
  licencas: ['LICENCA-familjengrotesk.txt'],
  ritmo: ['claro'],
  cabecalho,
  barra,
  renderizar,
};
