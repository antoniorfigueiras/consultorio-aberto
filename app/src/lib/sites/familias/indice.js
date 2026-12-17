// Família Índice (só na psicologia): primeiro escolhe-se a consulta. Um bloco escuro com o nome, a frase e o retrato no
// canto e, logo a seguir, a lista das consultas, cada uma com o preço, a duração e o seu pedido. Tudo o resto são tabelas
// com uma linha fina, com o título à esquerda. Uma só letra (Libre Franklin). Serve melhor quem tem mais de um tipo de
// consulta. Maquete: pesquisa/maquetes-familias/psicologia-sobrias/indice.html (17/12/2026).
import { atributos, html } from '../html.js';
import { CALENDARIO, atributosDoAviso, botao, seccao, urgenciasHtml } from '../pagina.js';
import { atributosDaHora, carasDaEquipa, escolhaDeQuem, fichaPratica, imagemHtml, inicioPossivel, ligacaoDasHoras, menuHtml, ondeCurto, paraQuemEmTexto, perguntasHtml, semPartir, textoCorrido } from './comuns.js';

function cabecalho(ctx, opcoes = {}) {
  const prefixo = opcoes.interior ? (ctx.ligacoes.linkInicio ?? '') : '';
  const marca = ctx.imagens.logotipo
    ? html`<img class="topo__logotipo" src="${ctx.imagens.logotipo.src}" alt="${ctx.nome}" height="44"${atributos({ 'data-tom': ctx.imagens.logotipo.tom })}>`
    : html`<span class="topo__nome">${ctx.nome}</span>`;
  const quem = html`<div class="topo__linha"><div><a class="topo__marca" href="${prefixo}#inicio">${marca}</a><p class="topo__titulo">${ctx.titulo}</p></div>${menuHtml(ctx, prefixo)}</div>`;
  if (opcoes.interior) return html`<header class="topo topo--interior">${quem}</header>`;

  // ---------- O bloco do topo: quem é, a frase e a fotografia no canto ----------
  // Faz parte do cabeçalho, para a fotografia começar no cimo do ecrã, ao lado do nome
  const inicio = inicioPossivel(ctx);
  const medidas = { tamanhos: '(min-width: 900px) 36vw, 42vw', prioridade: true, largura: 1000, altura: 1200 };
  let fotografia = '';
  if (inicio === 'retrato' && ctx.clinica) {
    const caras = carasDaEquipa(ctx, 4);
    fotografia = html`<div class="topo__fotografia topo__caras topo__caras--${caras.length}">${caras.map((membro, i) => imagemHtml(membro.imagem, { ...medidas, tamanhos: '(min-width: 900px) 18vw, 21vw', prioridade: i === 0 }))}</div>`;
  } else if (inicio === 'retrato') fotografia = html`<div class="topo__fotografia">${imagemHtml(ctx.imagens.retrato, medidas)}</div>`;
  else if (inicio === 'sala') fotografia = html`<div class="topo__fotografia">${imagemHtml(ctx.imagens.galeria[0], medidas)}</div>`;
  const linguas = ctx.linguas.frases.length ? html`<p class="linguas">${ctx.linguas.frases.map(({ codigo, frase }) => html`<span lang="${codigo}">${frase}</span> `)}</p>` : '';
  return html`<header class="topo topo--${inicio}">
  ${quem}
  ${fotografia}
  <section class="topo__texto" id="inicio" aria-labelledby="t-inicio">
    <h1 id="t-inicio">${semPartir(ctx.frase)}</h1>
    <p class="topo__entrada">${ctx.apresentacao}</p>
    ${linguas}
    <div class="topo__acoes">${ctx.vagas.texto ? html`<p class="vagas vagas--${ctx.vagas.estado}"><span class="vagas__ponto" aria-hidden="true"></span>${ctx.vagas.texto}</p>` : ''}${
      ctx.horarios.length ? html`<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>` : ''
    }${botao('botao--simples-claro', ctx.botoes.secundario)}</div>
  </section>
</header>`;
}

// A barra do telemóvel fica sempre: o topo não repete o botão
const barra = (ctx) => html`<div class="barra-movel" data-sempre>${botao('botao--acento', ctx.botoes.principal)}</div>`;

// Cada secção: o título à esquerda e o conteúdo à direita
const linha = (id, texto, conteudo) => html`<div class="contentor linha"><h2 id="t-${id}">${texto}</h2><div class="linha__corpo">${conteudo}</div></div>`;

function renderizar(ctx) {
  const { voz } = ctx;
  const inicio = inicioPossivel(ctx);
  const n = ctx.servicos.length;
  const partes = [
    // ---------- A escolha: cada consulta com o seu pedido ----------
    seccao(
      'consultas',
      html`<div class="contentor"><h2 class="so-leitor" id="t-consultas">${voz.sessoes} e preços</h2><ul class="escolha escolha--${n > 3 ? 'muitas' : n}">${ctx.servicos.map(
        (servico) => html`<li><a class="opcao" href="${servico.marcar.link}"${atributos({ 'data-contacto': servico.marcar.contacto, 'data-servico': servico.marcar.contacto === 'whatsapp' ? servico.nome : false })}><span class="opcao__nome">${servico.nome}</span>${
          servico.preco ? html` <span class="opcao__preco">${servico.preco}</span>` : ''
        }${servico.duracao || servico.modo || servico.nota ? html` <span class="opcao__nota">${[servico.duracao, servico.modo, servico.nota].filter(Boolean).join('. ')}</span>` : ''} <span class="opcao__pedir">${servico.marcar.texto}</span></a></li>`,
      )}</ul></div>`,
    ),
  ];

  // ---------- As áreas: uma tabela, o nome e o texto ----------
  if (ctx.areas.length) {
    const comTexto = Object.keys(ctx.textosDasAreas).length > 0;
    partes.push(
      seccao(
        'ajuda',
        linha(
          'ajuda',
          voz.ajuda,
          html`${ctx.paraQuem.length ? html`<p class="intro">${paraQuemEmTexto(ctx)}</p>` : ''}<ul class="areas${comTexto ? ' areas--com-texto' : ''}">${ctx.areas.map(
            (area) => html`<li><span class="areas__nome">${area}</span>${ctx.textosDasAreas[area] ? html`<span class="areas__texto">${ctx.textosDasAreas[area]}</span>` : ''}</li>`,
          )}</ul>`,
        ),
      ),
    );
  }

  if (ctx.equipa.length) {
    partes.push(
      seccao(
        'equipa',
        linha(
          'equipa',
          'A equipa',
          html`<ul class="equipa">${ctx.equipa.map(
            (membro) => html`<li class="membro"><div class="membro__foto">${
              membro.imagem ? imagemHtml(membro.imagem, { tamanhos: '160px', largura: 320, altura: 400 }) : html`<span aria-hidden="true">${membro.iniciais}</span>`
            }</div><div><h3>${membro.nome}</h3><p>${membro.titulo}</p><p class="membro__cedula">Cédula profissional n.º ${membro.cedula}, ${membro.ordem}</p>${
              membro.sobre ? html`<p class="membro__sobre">${membro.sobre}</p>` : ''
            }${membro.areas?.length ? html`<p class="membro__cedula">${membro.areas.join(' · ')}</p>` : ''}${ligacaoDasHoras(ctx, membro)}</div></li>`,
          )}</ul>`,
        ),
      ),
    );
  }

  if (ctx.comoTrabalho.length) {
    partes.push(
      seccao('como-trabalho', linha('como-trabalho', voz.comoTrabalho, html`<div class="texto${ctx.comoTrabalho.length === 2 ? ' texto--pares' : ''}">${ctx.comoTrabalho.map((p) => html`<p>${p}</p>`)}</div>`)),
    );
  }

  // ---------- Os horários livres: o dia, a hora, onde e «Pedir» ----------
  if (ctx.horarios.length) {
    partes.push(
      seccao(
        'horarios',
        linha(
          'horarios',
          'Horários livres',
          html`<p class="intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
      ${escolhaDeQuem(ctx)}
      <ol class="horas">${ctx.horarios.map(
        (horario) =>
          html`<li${atributosDaHora(horario)}><a href="${horario.link}" data-contacto="horario"><span class="horas__dia">${horario.dia}</span> <span class="horas__hora">${horario.hora}</span> <span class="horas__onde">${ondeCurto(horario)}</span> <span class="horas__pedir">Pedir</span></a></li>`,
      )}</ol>`,
        ),
        { extra: { 'data-com-horarios': true } },
      ),
    );
  }

  if (ctx.primeiraConsulta) partes.push(seccao('primeira-consulta', linha('primeira-consulta', voz.primeira, html`<p class="texto-grande">${ctx.primeiraConsulta}</p>`)));

  // ---------- O consultório: a fotografia à largura do ecrã e, por baixo, como chegar e os dados práticos ----------
  const [larga, ...outras] = ctx.imagens.galeria.slice(inicio === 'sala' ? 1 : 0);
  partes.push(
    seccao(
      'caminho',
      html`${larga ? html`<figure class="foto-larga">${imagemHtml(larga, { tamanhos: '100vw', largura: 1600, altura: 700 })}</figure>` : ''}${linha(
        'caminho',
        ctx.contactos.morada || larga ? voz.espaco : 'Informações práticas',
        html`${textoCorrido(ctx.comoChegar)}${fichaPratica(ctx)}`,
      )}${
        outras.length
          ? html`<div class="contentor fotografias fotografias--${outras.length}">${outras.map((foto) => html`<figure>${imagemHtml(foto, { tamanhos: '(min-width: 900px) 45vw, 92vw', largura: 1000, altura: 750 })}</figure>`)}</div>`
          : ''
      }`,
      { classe: larga ? 'com-foto-larga' : '' },
    ),
  );

  if (ctx.passosOnline.length) {
    partes.push(
      seccao(
        'online',
        linha(
          'online',
          voz.online,
          ctx.comoOnline.length
            ? textoCorrido(ctx.comoOnline)
            : html`<p class="intro">${voz.introOnline}</p><ol class="passos">${ctx.passosOnline.map((passo) => html`<li><h3>${passo.titulo}</h3><p>${passo.texto}</p></li>`)}</ol>`,
        ),
      ),
    );
  }

  if (ctx.sobre.length) {
    partes.push(
      seccao(
        'sobre',
        linha(
          'sobre',
          voz.sobre,
          html`<div class="texto">${ctx.sobre.map((p) => html`<p>${p}</p>`)}</div>${
            ctx.formacao.length ? html`<div class="formacao"><h3>${voz.formacao}</h3><ul class="linhas">${ctx.formacao.map((texto) => html`<li>${texto}</li>`)}</ul></div>` : ''
          }`,
        ),
      ),
    );
  }

  if (ctx.quandoNao.length) {
    partes.push(seccao('quando-nao', linha('quando-nao', voz.quandoNao, html`<ul class="linhas">${ctx.quandoNao.map((texto) => html`<li>${texto}</li>`)}</ul>`)));
  }

  if (ctx.textos.length) {
    partes.push(
      seccao(
        'textos',
        linha(
          'textos',
          'Textos',
          html`<ul class="artigos">${ctx.textos.slice(0, 3).map(
            (texto) => html`<li><a href="${texto.link}"><h3>${texto.titulo}</h3><p>${texto.resumo}</p><span class="artigos__data">${texto.data}</span></a></li>`,
          )}</ul>${ctx.textos.length > 3 ? html`<ul class="textos-lista">${ctx.textos.slice(3).map((texto) => html`<li><a href="${texto.link}">${texto.titulo}</a></li>`)}</ul>` : ''}`,
        ),
      ),
    );
  }

  if (ctx.perguntas.length) partes.push(seccao('perguntas', linha('perguntas', 'Perguntas frequentes', perguntasHtml(ctx.perguntas))));

  partes.push(
    html`<section class="contactos" id="contactos" aria-labelledby="t-contactos"><div class="contentor linha">
      <h2 id="t-contactos">${ctx.botoes.tituloContactos}</h2>
      <div class="linha__corpo">
        ${ctx.botoes.notaContactos ? html`<p class="contactos__nota">${ctx.botoes.notaContactos}</p>` : ''}
        ${ctx.aviso ? html`<p class="contactos__aviso"${atributosDoAviso(ctx.aviso)}>${CALENDARIO}${ctx.aviso.texto}</p>` : ''}
        <dl class="contactos__lista">
          <div><dt>Telefone</dt><dd><a href="${ctx.contactos.telLink}" data-contacto="telefone">${ctx.contactos.telefone}</a></dd></div>
          <div><dt>Email</dt><dd><a href="mailto:${ctx.contactos.email}" data-contacto="email">${ctx.contactos.email}</a></dd></div>
          ${ctx.contactos.morada ? html`<div><dt>Morada</dt><dd>${ctx.contactos.morada}${ctx.contactos.mapa ? html`<br><a href="${ctx.contactos.mapa}" rel="noopener">Ver no mapa</a>` : ''}</dd></div>` : ''}
        </dl>
        <div class="botoes">${ctx.botoes.contactos.map((opcao, i) => botao(i === 0 ? 'botao--claro' : 'botao--simples-claro', opcao))}</div>
        ${ctx.urgencias ? urgenciasHtml() : ''}
      </div>
    </div></section>`,
  );
  return html`${partes}`;
}

export default {
  nome: 'indice',
  preload: ['franklin-v1.woff2'],
  letras: ['franklin-v1.woff2', 'franklin-v1-ext.woff2'],
  licencas: ['LICENCA-librefranklin.txt'],
  // A lista das consultas no tom de água e, depois, um tom sim, outro não
  ritmo: ['papel', 'claro'],
  cabecalho,
  barra,
  renderizar,
};
