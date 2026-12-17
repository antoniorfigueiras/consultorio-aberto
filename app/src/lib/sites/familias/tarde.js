// Família Tarde (só na psicologia): a página tem a cor da parede da sala. O fundo leva o tom da fotografia do
// consultório, e a sala aparece a partir dele, sem moldura. Títulos e texto em Brygada 1918, grandes e calmos; as secções
// alternam entre a parede e o tom de luz, e os contactos são um bloco escuro. Não precisa de retrato: com ele, fica na
// secção «Sobre mim». Resulta melhor com uma parede lisa; nas propostas, só aparece a quem tem fotografias do espaço
// (identidade/propostas.js). Maquete: pesquisa/maquetes-familias/psicologia-sobrias/tarde.html (17/12/2026).
import { atributos, html } from '../html.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import { atributosDaHora, carasDaEquipa, escolhaDeQuem, fichaPratica, imagemHtml, inicioPossivel, ligacaoDasHoras, menuHtml, ondeCurto, paraQuemEmTexto, perguntasHtml, semPartir, textoCorrido } from './comuns.js';

function cabecalho(ctx, opcoes = {}) {
  const prefixo = opcoes.interior ? (ctx.ligacoes.linkInicio ?? '') : '';
  const marca = ctx.imagens.logotipo
    ? html`<img class="topo__logotipo" src="${ctx.imagens.logotipo.src}" alt="${ctx.nome}" height="44"${atributos({ 'data-tom': ctx.imagens.logotipo.tom })}>`
    : html`<span class="topo__nome">${ctx.nome}</span>`;
  const lugar = ctx.cidade || (ctx.online ? 'Online' : '');
  return html`<header class="topo">
  <div class="contentor topo__linha">
    <a class="topo__marca" href="${prefixo}#inicio">${marca}</a>
    ${lugar ? html`<span class="topo__lugar">${lugar}</span>` : ''}
    ${menuHtml(ctx, prefixo)}
  </div>
</header>`;
}

const titulo = (id, texto) => html`<h2 class="titulo-seccao" id="t-${id}">${texto}</h2>`;
const formacaoHtml = (ctx, classe = '') =>
  ctx.formacao.length ? html`<div class="formacao${classe}"><h3>${ctx.voz.formacao}</h3><ul class="linhas">${ctx.formacao.map((linha) => html`<li>${linha}</li>`)}</ul></div>` : '';

function renderizar(ctx) {
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);
  // As secções alternam entre o tom de luz e a parede, a começar pelo de luz (a abertura é a parede)
  let luz = false;
  const tom = () => {
    luz = !luz;
    return luz ? 'luz' : 'parede';
  };
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  const vagas = ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : '';

  // ---------- A abertura: o texto na parede e a sala a aparecer dela ----------
  // O retrato e as caras da equipa vêm inteiros, sem o esbatido (que lhes apagava o cabelo)
  const medidas = { tamanhos: '(min-width: 900px) 56vw, 100vw', prioridade: true, largura: 1200, altura: 1400 };
  let fotografia = '';
  if (inicio === 'sala') fotografia = html`<figure class="abertura__foto abertura__foto--sala">${imagemHtml(ctx.imagens.galeria[0], medidas)}</figure>`;
  else if (inicio === 'retrato' && ctx.clinica) {
    const caras = carasDaEquipa(ctx, 3);
    fotografia = html`<div class="abertura__foto abertura__caras abertura__caras--${caras.length}">${caras.map((membro, i) =>
      imagemHtml(membro.imagem, { ...medidas, tamanhos: '(min-width: 900px) 18vw, 33vw', prioridade: i === 0 }),
    )}</div>`;
  } else if (inicio === 'retrato') fotografia = html`<figure class="abertura__foto abertura__foto--retrato">${imagemHtml(ctx.imagens.retrato, medidas)}</figure>`;
  const partes = [
    html`<section class="abertura abertura--${inicio}" id="inicio" aria-labelledby="t-inicio">
  <div class="contentor abertura__texto"><div>
    <p class="abertura__quem">${ctx.titulo}</p>
    <h1 id="t-inicio">${semPartir(ctx.frase)}</h1>
    <p class="abertura__entrada">${ctx.apresentacao}</p>
    ${linguas}
    <div class="botoes">${botao('botao--acento', ctx.botoes.principal)}${botao('botao--simples', ctx.botoes.secundario)}</div>
    <div class="abertura__agora">${vagas}${ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''}</div>
  </div></div>
  ${fotografia}
</section>`,
  ];

  // ---------- As áreas: os nomes em grande; com o texto de cada uma, abrem-se (a primeira já vem aberta) ----------
  if (ctx.areas.length) {
    partes.push(
      seccao(
        'ajuda',
        html`<div class="contentor"><div class="recuo">${titulo('ajuda', voz.ajuda)}${ctx.paraQuem.length ? html`<p class="intro">${paraQuemEmTexto(ctx)}</p>` : ''}<ul class="areas">${ctx.areas.map((area, i) =>
          ctx.textosDasAreas[area]
            ? html`<li><details${atributos({ open: i === 0 })}><summary class="areas__nome">${area}</summary><p class="areas__texto">${ctx.textosDasAreas[area]}</p></details></li>`
            : html`<li><span class="areas__nome">${area}</span></li>`,
        )}</ul></div></div>`,
        { classe: tom() },
      ),
    );
  }

  // As fotografias do espaço que sobram da abertura: com duas ou mais, a primeira acompanha a primeira consulta
  const galeria = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  const daPrimeira = ctx.primeiraConsulta && galeria.length > 1 ? galeria.shift() : null;
  if (ctx.primeiraConsulta) {
    partes.push(
      seccao(
        'primeira-consulta',
        html`${daPrimeira ? html`<figure>${imagemHtml(daPrimeira, { tamanhos: '(min-width: 900px) 50vw, 100vw', largura: 1200, altura: 1200 })}</figure>` : ''}<div class="primeira__texto">${titulo('primeira-consulta', voz.primeira)}<p>${ctx.primeiraConsulta}</p></div>`,
        { classe: `noite${daPrimeira ? ' noite--com-fotografia' : ''}` },
      ),
    );
    luz = true;
  }

  // ---------- Os horários e, ao lado, as consultas com o preço ----------
  const horarios = ctx.horarios.length
    ? seccao(
        'horarios',
        html`${titulo('horarios', 'Horários livres')}<p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="horas">${ctx.horarios.map(
        (horario) =>
          html`<li${atributosDaHora(horario)}><a href="${horario.link}" data-contacto="horario"><span class="horas__quando">${horario.dia}, <span class="junto">às <b>${horario.hora}</b></span></span> <span class="horas__onde">${ondeCurto(horario)}</span></a></li>`,
      )}</ol>`,
        { extra: { 'data-com-horarios': true } },
      )
    : '';
  const consultas = seccao(
    'consultas',
    html`${titulo('consultas', `${voz.sessoes} e preços`)}<ul class="precos">${ctx.servicos.map(
      (servico) => html`<li>${servico.preco ? html`<strong>${servico.preco}</strong>` : ''}<h3>${servico.nome}</h3>${
        servico.duracao || servico.modo || servico.nota ? html`<p>${[servico.duracao, servico.modo, servico.nota].filter(Boolean).join('. ')}</p>` : ''
      }</li>`,
    )}</ul>`,
  );
  partes.push(html`<div class="bloco ${tom()}"><div class="contentor">${horarios ? html`<div class="duas">${horarios}${consultas}</div>` : consultas}${fichaPratica(ctx)}</div></div>`);

  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        html`<div class="contentor">${titulo('equipa', 'A equipa')}<ul class="equipa">${ctx.equipa.map(
          (membro) => html`<li class="membro">${
            membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '(min-width: 900px) 360px, 92vw', largura: 720, altura: 900 }) : html`<div class="membro__iniciais" aria-hidden="true">${membro.iniciais}</div>`
          }<h3>${membro.nome}</h3><p>${membro.titulo}</p><p class="membro__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
            membro.sobre ? html`<p class="membro__sobre">${membro.sobre}</p>` : ''
          }${membro.areas?.length ? html`<p class="membro__cedula">${membro.areas.join(' · ')}</p>` : ''}${ligacaoDasHoras(ctx, membro)}</li>`,
        )}</ul></div>`,
        { classe: tom() },
      ),
    );
  }

  if (ctx.comoTrabalho.length) {
    partes.push(
      seccao('como-trabalho', html`<div class="contentor"><div class="recuo">${titulo('como-trabalho', voz.comoTrabalho)}<div class="texto">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div></div></div>`, {
        classe: tom(),
      }),
    );
  }

  // ---------- O consultório: a fotografia e, ao lado, como chegar ----------
  if (galeria.length || ctx.comoChegar.length) {
    const [grande, ...outras] = galeria;
    partes.push(
      seccao(
        'caminho',
        html`<div class="contentor"><div class="${grande ? 'sala' : 'recuo'}">${
          grande ? html`<figure>${imagemHtml(grande, { tamanhos: '(min-width: 900px) 45vw, 92vw', largura: 1000, altura: 1000 })}</figure>` : ''
        }<div>${titulo('caminho', voz.espaco)}${textoCorrido(ctx.comoChegar)}</div></div>${
          outras.length
            ? html`<div class="fotografias fotografias--${outras.length}">${outras.map((foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 45vw, 92vw', largura: 1000, altura: 750 })}</figure>`)}</div>`
            : ''
        }</div>`,
        { classe: tom() },
      ),
    );
  }

  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        html`<div class="contentor"><div class="recuo">${titulo('online', voz.online)}${
          ctx.comoOnline.length
            ? textoCorrido(ctx.comoOnline)
            : html`<p class="intro">${voz.introOnline}</p><ol class="passos">${ctx.passosOnline.map((passo) => html`<li><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`)}</ol>`
        }</div></div>`,
        { classe: tom() },
      ),
    );
  }

  // ---------- Sobre mim: com o retrato ao lado, se não abriu a página ----------
  if (ctx.sobre.length) {
    const retrato = inicio === 'retrato' ? null : ctx.imagens.retrato;
    partes.push(
      seccao(
        'sobre',
        html`<div class="contentor duas"><div>${titulo('sobre', voz.sobre)}<div class="texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${retrato ? formacaoHtml(ctx) : ''}</div>${
          retrato ? html`<figure class="retrato">${imagemHtml(retrato, { tamanhos: '(min-width: 900px) 480px, 92vw', largura: 960, altura: 1200 })}</figure>` : formacaoHtml(ctx, ' formacao--ao-lado')
        }</div>`,
        { classe: tom() },
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(
      seccao('quando-nao', html`<div class="contentor"><div class="recuo">${titulo('quando-nao', voz.quandoNao)}<ul class="linhas">${ctx.quandoNao.map((linha) => html`<li>${linha}</li>`)}</ul></div></div>`, { classe: tom() }),
    );
  }

  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        html`<div class="contentor"><div class="recuo">${titulo('textos', 'Textos')}<ul class="artigos">${ctx.textos.slice(0, 3).map(
          (texto) => html`<li><a href="${texto.link}"><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="artigos__data">${texto.data}</span></a></li>`,
        )}</ul>${ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''}</div></div>`,
        { classe: tom() },
      ),
    );
  }

  if (ctx.perguntas.length) {
    partes.push(seccao('perguntas', html`<div class="contentor"><div class="recuo">${titulo('perguntas', 'Perguntas frequentes')}${perguntasHtml(ctx.perguntas)}</div></div>`, { classe: tom() }));
  }

  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos"><div class="contentor duas">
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
  nome: 'tarde',
  preload: ['brygada-v1.woff2'],
  letras: ['brygada-v1.woff2', 'brygada-v1-ext.woff2'],
  licencas: ['LICENCA-brygada1918.txt'],
  // O tom de cada secção vem da classe (parede, luz ou noite), porque a primeira consulta e os horários saem do ritmo
  ritmo: ['claro'],
  cabecalho,
  renderizar,
};
