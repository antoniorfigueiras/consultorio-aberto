import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MODELOS } from './caminhos';
import { PREDEFINICOES } from './campos';
import { ONDE, avisoVisivel, comMaiuscula, diaPorExtenso, horariosFuturos, mensagemHorario } from './disponibilidade';
import { LARGURAS_WEBP, nomeWebp } from './fotografias';
import { blocos, resumo, textosOrdenados } from './textos';

// Os modelos são lidos a cada pedido, para que uma mudança num .html apareça logo
export const ler = (relativo) => readFileSync(path.join(MODELOS, relativo), 'utf8');

// Campos deixados em branco ficam com o texto predefinido
export function comPredefinicoes(dadosCliente) {
  const dados = { ...PREDEFINICOES };
  for (const [chave, valor] of Object.entries(dadosCliente)) {
    if (valor !== '' && valor != null) dados[chave] = valor;
  }
  return dados;
}

export const escapar = (valor) =>
  String(valor).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// {{campo}} leva o valor escapado; {{{campo}}} leva HTML já preparado aqui
export function preencher(modelo, valores, origem) {
  return modelo.replace(/\{\{\{\s*(\w+)\s*\}\}\}|\{\{\s*(\w+)\s*\}\}/g, (_, cru, normal) => {
    const chave = cru ?? normal;
    if (!(chave in valores)) throw new Error(`Falta o campo "${chave}" em ${origem}`);
    return cru ? String(valores[chave]) : escapar(valores[chave]);
  });
}

// Aceita "912 345 678" ou "+351 912 345 678" e devolve só os algarismos, com o indicativo
export function numeroInternacional(numero) {
  const algarismos = String(numero).replace(/\D/g, '');
  return algarismos.length === 9 ? `351${algarismos}` : algarismos;
}

export const linkWhatsapp = (numero, mensagem) => `https://wa.me/${numeroInternacional(numero)}?text=${encodeURIComponent(mensagem)}`;

export const profissoes = () => JSON.parse(ler('site/profissoes.json'));
// As que se podem escolher: as "oculta" (nutrição, fisioterapia e terapia da fala) ficam escondidas até abrirmos para elas
export const profissoesVisiveis = () => Object.fromEntries(Object.entries(profissoes()).filter(([, profissao]) => !profissao.oculta));
export const configPrincipal = () => JSON.parse(ler('principal/config.json'));
export const dadosFiscais = () => JSON.parse(ler('fiscal.json'));

export const dataPorExtenso = (iso) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

// O símbolo vai ao lado de um texto: fica escondido dos leitores de ecrã e o tamanho vem do CSS
export const simboloDecorativo = () =>
  ler('partilhado/marca/simbolo.svg').replace(/<svg([^>]*)>/, (_, atributos) =>
    `<svg${atributos.replace(/\s(width|height|role|aria-label)="[^"]*"/g, '')} aria-hidden="true" focusable="false">`);

const CERTO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>';

const CALENDARIO =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect><path d="M3.5 10h17M8 3v4M16 3v4"></path></svg>';

const cartao = (titulo, conteudo) => `<article class="cartao">\n            <h3>${titulo}</h3>\n            ${conteudo}\n          </article>`;

const seccao = (id, titulo, conteudo, classeContentor = '', atributos = '') => `<section class="seccao" id="${id}" aria-labelledby="t-${id}"${atributos}>
      <div class="contentor ${classeContentor}">
        <h2 id="t-${id}">${titulo}</h2>
        ${conteudo}
      </div>
    </section>`;

// Uma ligação de contacto: data-contacto diz às estatísticas em que botão tocaram
const ligacao = (classe, link, texto, contacto) =>
  `<a class="${classe}" href="${escapar(link)}"${contacto ? ` data-contacto="${contacto}"` : ''}>${texto}</a>`;

const TEXTO_VAGAS = { sim: 'Aceito novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

const PASSOS_ONLINE =`<p class="seccao__intro">As consultas online são feitas por videochamada, no computador ou no telemóvel.</p>
        <ol class="passos-online">
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">1</span><h3>Marque por mensagem</h3><p>Combinamos o dia e a hora.</p></li>
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">2</span><h3>Receba o link</h3><p>Antes da consulta, envio-lhe o link da videochamada.</p></li>
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">3</span><h3>Escolha um sítio calmo</h3><p>Com boa ligação à internet e, se possível, auriculares.</p></li>
        </ol>`;

// Uma frase em cada língua, para quem procura consultas nessa língua. O código vai para o lang do HTML e para o Google.
const LINGUAS = {
  Português: { codigo: 'pt' },
  Inglês: { codigo: 'en', frase: 'Sessions also available in English.' },
  Espanhol: { codigo: 'es', frase: 'Consultas también en español.' },
  Francês: { codigo: 'fr', frase: 'Consultations également en français.' },
  Alemão: { codigo: 'de', frase: 'Sitzungen auch auf Deutsch.' },
  Italiano: { codigo: 'it', frase: 'Sedute disponibili anche in italiano.' },
  'Língua Gestual Portuguesa': { codigo: 'psr' },
};

const porExtenso = (itens) => new Intl.ListFormat('pt-PT', { type: 'conjunction' }).format(itens);
const nomeDaLingua = (nome) => (nome === 'Língua Gestual Portuguesa' ? nome : nome.toLowerCase());

// Sem nenhuma escolhida, as consultas são em português
export const linguasDe = (dados) => (dados.linguas?.length ? dados.linguas : ['Português']);

// O texto de um artigo, em HTML: parágrafos, subtítulos e listas, tudo escapado
const corpoHtml = (corpo) =>
  blocos(corpo)
    .map((bloco) => {
      if (bloco.tipo === 'subtitulo') return `<h2>${escapar(bloco.texto)}</h2>`;
      if (bloco.tipo === 'lista') return `<ul>${bloco.itens.map((item) => `<li>${escapar(item)}</li>`).join('')}</ul>`;
      return `<p>${escapar(bloco.texto)}</p>`;
    })
    .join('\n        ');

// O script de cada página (modelos/site/site.js), com a configuração dentro.
// Só vai quando faz falta: com estatísticas, ou com um aviso ou horários para esconder quando passarem.
// (Na pré-visualização do assistente, o quadro nem deixa correr scripts.)
function scriptHtml({ urlEstatisticas = '', site = '', texto = '', comDatas = false }) {
  if (!urlEstatisticas && !comDatas) return '';
  const config = JSON.stringify({ estatisticas: urlEstatisticas, site, texto }).replace(/</g, '\\u003c');
  return `<script>\n${ler('site/site.js').replace('/*CONFIG*/ null', config)}</script>`;
}

/**
 * Os valores comuns a todas as páginas do site de um cliente.
 * ligacoes muda conforme o destino: ficheiros estáticos (caminhos relativos) ou pré-visualização no servidor.
 *   { raizPartilhado, raizModelo, raizFotografia, linkInicio, linkPrivacidade, urlRede,
 *     linkContacto, raizTextos, urlSite, urlEstatisticas }
 * As quatro últimas são opcionais: sem urlEstatisticas, as visitas não contam.
 */
function valoresDoSite(cliente, ligacoes) {
  const dados = comPredefinicoes(cliente.dados);
  const profissao = profissoes()[dados.profissao];
  if (!profissao) throw new Error(`Profissão desconhecida: "${dados.profissao}"`);
  const { linkContacto = '#', raizTextos = '' } = ligacoes;

  const partes = dados.nome.trim().split(/\s+/);
  const iniciais = (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  const whatsapp = dados.whatsapp || dados.telefone;

  // No site publicado (comWebp), a fotografia vai também em WebP, em duas larguras: o browser escolhe a mais leve que chegue.
  // A JPG fica para os browsers antigos e para a pré-visualização dos links partilhados.
  const fotografia = (img, tamanhos) => {
    if (!ligacoes.comWebp) return img;
    const srcset = LARGURAS_WEBP.map((largura) => `${escapar(ligacoes.raizFotografia + nomeWebp(dados.fotografia, largura))} ${largura}w`).join(', ');
    return `<picture><source type="image/webp" srcset="${srcset}" sizes="${tamanhos}">${img}</picture>`;
  };
  const iniciaisHtml = `<div class="iniciais" aria-hidden="true">${escapar(iniciais)}</div>`;
  const fotografiaHtml = dados.fotografia
    ? fotografia(
        `<img src="${escapar(ligacoes.raizFotografia + dados.fotografia)}" alt="Fotografia de ${escapar(dados.nome)}" width="800" height="1000" fetchpriority="high">`,
        '(min-width: 860px) 430px, calc(100vw - 40px)',
      )
    : iniciaisHtml;
  const fotografiaPequenaHtml = dados.fotografia
    ? fotografia(`<img src="${escapar(ligacoes.raizFotografia + dados.fotografia)}" alt="" width="160" height="200" loading="lazy">`, '120px')
    : iniciaisHtml;

  const mapaHtml = dados.mapa ? `<br><a class="ligacao-mapa" href="${escapar(dados.mapa)}" rel="noopener">Ver no mapa</a>` : '';
  const moradaHtml = dados.morada ? `<div>\n          <dt>Morada</dt>\n          <dd>${escapar(dados.morada)}${mapaHtml}</dd>\n        </div>` : '';

  const online = dados.online !== 'nao';

  // Vagas: sem vagas, o botão principal passa a "Lista de espera" e, na rede, aparece "Colegas com vagas".
  // Com marcação online (e vagas), o botão principal leva à agenda do profissional.
  const vagas = TEXTO_VAGAS[dados.vagas] ? dados.vagas : 'sim';
  const semVagas = vagas === 'nao';
  const naRede = dados.rede === 'sim';
  const marcacao = semVagas ? '' : dados.marcacaoOnline || '';
  const whatsappLink = linkWhatsapp(whatsapp, 'Olá, gostaria de marcar uma consulta.');
  const listaEsperaLink = linkWhatsapp(whatsapp, 'Olá, gostava de ficar na sua lista de espera.');
  const telLink = `tel:+${numeroInternacional(dados.telefone)}`;
  const redeLink = `${ligacoes.urlRede}${encodeURIComponent(cliente.slug ?? '')}`;

  const principal = semVagas
    ? { texto: 'Lista de espera', link: listaEsperaLink, contacto: 'lista' }
    : marcacao
      ? { texto: 'Marcar online', link: marcacao, contacto: 'marcacao' }
      : { texto: 'Marcar consulta', link: whatsappLink, contacto: 'whatsapp' };
  const mensagem = { texto: 'Enviar mensagem', link: whatsappLink, contacto: 'whatsapp' };
  const ligar = { texto: 'Ligar', link: telLink, contacto: 'telefone' };
  const colegas = { texto: 'Colegas com vagas', link: redeLink, contacto: 'rede' };
  const botao = (classe, { texto, link, contacto }) => ligacao(`botao ${classe}`, link, texto, contacto);

  const secundario = semVagas && naRede ? colegas : marcacao ? mensagem : ligar;
  const botoesContactos = semVagas
    ? [principal, naRede ? colegas : ligar]
    : marcacao
      ? [principal, mensagem]
      : [mensagem, ligar];
  const tituloContactos = semVagas ? 'Lista de espera' : 'Marque a sua primeira consulta';
  const notaContactos = semVagas ? 'Neste momento não tenho vagas. Deixe o seu contacto e aviso quando abrir uma vaga.' : dados.notaContacto;

  // Aviso com datas (férias, ausências). Aparece já como deve ser no dia em que o site é gerado; o script acerta o resto.
  const aviso = dados.aviso;
  const atributosAviso = aviso ? ` data-de="${escapar(aviso.de)}" data-ate="${escapar(aviso.ate)}"${avisoVisivel(aviso) ? '' : ' hidden'}` : '';
  const avisoHtml = aviso
    ? `<div class="aviso-site"${atributosAviso}>\n    <div class="contentor aviso-site__linha">${CALENDARIO}<p>${escapar(aviso.texto)}</p></div>\n  </div>`
    : '';
  const avisoContactosHtml = aviso ? `<p class="contactos__aviso"${atributosAviso}>${escapar(aviso.texto)}</p>` : '';

  // Horários livres: cada um abre o WhatsApp com o pedido já escrito. Sem vagas, não aparecem.
  const horarios = semVagas ? [] : horariosFuturos(dados.horariosLivres).slice(0, 12);
  const horariosHtml = horarios.length
    ? seccao(
        'horarios',
        'Horários livres',
        `<p class="seccao__intro">Toque num horário para o pedir por mensagem. Confirmo assim que puder.</p>
        <ul class="horarios">${horarios
          .map(
            (horario) => `
          <li data-quando="${horario.dia}T${horario.hora}">${ligacao(
            'horario',
            linkWhatsapp(whatsapp, mensagemHorario(horario)),
            `<span class="horario__dia">${escapar(comMaiuscula(diaPorExtenso(horario.dia)))}</span><span class="horario__hora">${horario.hora}</span><span class="horario__onde">${ONDE[horario.onde]}</span>`,
            'horario',
          )}</li>`,
          )
          .join('')}
        </ul>`,
        '',
        ' data-com-horarios',
      )
    : '';
  const verHorariosHtml = horarios.length ? '<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>' : '';

  // Línguas: além do português, um selo, um cartão e uma frase em cada língua
  const linguas = linguasDe(dados);
  const outrasLinguas = linguas.filter((nome) => nome !== 'Português');
  const frases = outrasLinguas.filter((nome) => LINGUAS[nome]?.frase);
  const linguasHtml = frases.length
    ? `<p class="linguas">${frases.map((nome) => `<span lang="${LINGUAS[nome].codigo}">${LINGUAS[nome].frase}</span>`).join(' ')}</p>`
    : '';

  const selos = [
    `Cédula profissional n.º ${dados.cedula}`,
    online ? 'Consultas online' : null,
    `Consultas de ${dados.duracao}`,
    outrasLinguas.length ? `Consultas em ${porExtenso(linguas.map(nomeDaLingua))}` : null,
  ].filter(Boolean);
  const selosHtml = `<ul class="selos">${selos.map((selo) => `<li>${CERTO}${escapar(selo)}</li>`).join('')}</ul>`;

  // A identificação que a lei pede num site de saúde: a ordem que emite a cédula e as regras da profissão (Decreto-Lei
  // n.º 7/2004, artigo 10.º), o registo na ERS e o NIF (Regulamento da ERS n.º 1058/2016). Ver pesquisa/06-revisao-juridica.md.
  // (As outras profissões de profissoes.json ainda não têm o estatuto e o código: falta juntá-los antes de as usar.)
  const identificacao = [
    `${escapar(dados.nome)}, ${escapar(dados.titulo)}. Cédula profissional n.º ${escapar(dados.cedula)}, emitida pela ${escapar(profissao.ordem)} (Portugal).`,
    profissao.codigo ? `Regras da profissão: ${escapar(profissao.estatuto)} e <a href="${escapar(profissao.codigo)}" rel="noopener">Código Deontológico</a>.` : '',
    dados.ers ? `Registo na Entidade Reguladora da Saúde n.º ${escapar(dados.ers)}.` : '',
    dados.nif ? `NIF ${escapar(dados.nif)}.` : '',
    // A morada onde está estabelecido: a do consultório ou, só com consultas online, a morada profissional
    dados.morada || dados.moradaProfissional ? `Morada: ${escapar(dados.morada || dados.moradaProfissional)}.` : '',
  ];
  const identificacaoHtml = `<p class="contentor rodape__identificacao">${identificacao.filter(Boolean).join(' ')}</p>`;

  const cartoesHtml = [
    cartao('Onde', `<p>${escapar(dados.consultasOnde)}</p>`),
    dados.horario?.length ? cartao('Horário', dados.horario.map((linha) => `<p>${escapar(linha)}</p>`).join('')) : '',
    cartao('Duração e preço', `<p>${escapar(dados.duracao)} · ${escapar(dados.preco)}</p>`),
    outrasLinguas.length ? cartao('Línguas', `<p>${escapar(comMaiuscula(porExtenso(linguas.map(nomeDaLingua))))}</p>`) : '',
    cartao('Cédula profissional', `<p>${escapar(profissao.ordem)} n.º ${escapar(dados.cedula)}</p>`),
  ]
    .filter(Boolean)
    .join('\n          ');

  const paraQuemHtml = dados.paraQuem?.length
    ? seccao('para-quem', 'Para quem', `<ul class="para-quem">${dados.paraQuem.map((grupo) => `<li>${CERTO}<span>${escapar(grupo)}</span></li>`).join('')}</ul>`)
    : '';

  const comoTrabalhoHtml = dados.comoTrabalho?.length
    ? seccao('como-trabalho', 'Como trabalho', dados.comoTrabalho.map((paragrafo) => `<p>${escapar(paragrafo)}</p>`).join('\n        '), 'estreito texto-corrido')
    : '';

  const onlineHtml = online ? seccao('online', 'Consultas online', PASSOS_ONLINE) : '';

  // Textos: os três mais recentes com o início, os outros só com o título
  const textos = textosOrdenados(dados.textos);
  const linkTexto = (texto) => `${raizTextos}${texto.slug}.html`;
  const textosHtml = textos.length
    ? seccao(
        'textos',
        'Textos',
        `<ul class="textos">${textos
          .slice(0, 3)
          .map(
            (texto) => `
          <li><a class="texto-cartao" href="${escapar(linkTexto(texto))}">
            <span class="texto-cartao__data">${escapar(dataPorExtenso(texto.criadoEm))}</span>
            <h3>${escapar(texto.titulo)}</h3>
            <p>${escapar(resumo(texto.corpo))}</p>
            <span class="texto-cartao__ler">Ler</span>
          </a></li>`,
          )
          .join('')}
        </ul>${
          textos.length > 3
            ? `\n        <ul class="textos-lista">${textos
                .slice(3)
                .map((texto) => `<li><a href="${escapar(linkTexto(texto))}">${escapar(texto.titulo)}</a></li>`)
                .join('')}</ul>`
            : ''
        }`,
      )
    : '';
  const navTextosHtml = textos.length ? '<a href="#textos">Textos</a>' : '';

  // Perguntas da profissão (profissoes.json) e, no fim, a regra para desmarcar deste profissional
  const perguntas = profissao.perguntas?.length
    ? [...profissao.perguntas, { pergunta: 'E se precisar de desmarcar?', resposta: dados.desmarcacao }]
    : [];
  const perguntasHtml = perguntas.length
    ? seccao(
        'perguntas',
        'Perguntas frequentes',
        `<div class="perguntas">${perguntas
          .map(({ pergunta, resposta }) => `\n          <details>\n            <summary>${escapar(pergunta)}</summary>\n            <p>${escapar(resposta)}</p>\n          </details>`)
          .join('')}\n        </div>`,
        'estreito',
      )
    : '';

  // Pré-visualização quando alguém partilha o link (WhatsApp, Instagram, Facebook): com a fotografia, se houver.
  // Só existe no site publicado, que é o único com endereço completo.
  const partilhaHtml = ligacoes.urlSite
    ? [
        `<meta property="og:url" content="${escapar(ligacoes.urlSite)}">`,
        `<link rel="canonical" href="${escapar(ligacoes.urlSite)}">`,
        dados.fotografia ? `<meta property="og:image" content="${escapar(ligacoes.urlSite + dados.fotografia)}">` : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: `${dados.nome} · ${dados.titulo}`,
    description: dados.apresentacao,
    telephone: `+${numeroInternacional(dados.telefone)}`,
    email: dados.email,
    ...(ligacoes.urlSite ? { url: ligacoes.urlSite } : {}),
    ...(dados.morada ? { address: { '@type': 'PostalAddress', streetAddress: dados.morada, addressCountry: 'PT' } } : {}),
    ...(outrasLinguas.length
      ? { contactPoint: { '@type': 'ContactPoint', telephone: `+${numeroInternacional(dados.telefone)}`, availableLanguage: linguas.map((nome) => LINGUAS[nome].codigo) } }
      : {}),
  }).replace(/</g, '\\u003c');

  const valores = {
    ...dados,
    ...ligacoes,
    ordem: profissao.ordem,
    // Quanto tempo ficam os registos das consultas: cada ordem tem a sua regra (o aviso de privacidade do site)
    conservacaoRegistos: profissao.conservacao ?? 'pelo prazo exigido pela lei e pelas regras da profissão',
    cor: profissao.cor,
    corClara: profissao.corClara,
    corTexto: profissao.corTexto,
    descricao: `${dados.titulo}. ${dados.apresentacao}`,
    areasHtml: dados.areas.map((area) => `<li>${escapar(area)}</li>`).join(''),
    sobreHtml: dados.sobre.map((paragrafo) => `<p>${escapar(paragrafo)}</p>`).join('\n      '),
    fotografiaHtml,
    fotografiaPequenaHtml,
    moradaHtml,
    selosHtml,
    identificacaoHtml,
    cartoesHtml,
    paraQuemHtml,
    comoTrabalhoHtml,
    onlineHtml,
    perguntasHtml,
    horariosHtml,
    verHorariosHtml,
    linguasHtml,
    avisoHtml,
    avisoContactosHtml,
    textosHtml,
    navTextosHtml,
    telLink,
    vagasHtml: `<p class="vagas vagas--${vagas}"><span class="vagas__ponto" aria-hidden="true"></span>${TEXTO_VAGAS[vagas]}</p>`,
    botaoPrincipalTexto: principal.texto,
    botaoPrincipalLink: principal.link,
    botaoPrincipalContacto: principal.contacto,
    botaoSecundarioHtml: botao('botao--contorno', secundario),
    tituloContactos,
    notaContactos,
    botoesContactosHtml: botoesContactos.map((opcao, i) => botao(i === 0 ? 'botao--acento' : 'botao--claro', opcao)).join('\n          '),
    linkContacto,
    atualizado: dataPorExtenso(cliente.atualizadoEm),
    ano: new Date().getFullYear(),
    simboloSvg: simboloDecorativo(),
    jsonLd,
    partilhaHtml,
  };
  return { dados, valores, textos, comDatas: Boolean(aviso) || horarios.length > 0 };
}

// As páginas principais do site de um cliente: a inicial e o aviso de privacidade
export function paginasCliente(cliente, ligacoes) {
  const { valores, comDatas } = valoresDoSite(cliente, ligacoes);
  return {
    index: preencher(ler('site/index.html'), { ...valores, scriptHtml: scriptHtml({ urlEstatisticas: ligacoes.urlEstatisticas, site: cliente.slug, comDatas }) }, 'modelos/site/index.html'),
    privacidade: preencher(ler('site/privacidade.html'), valores, 'modelos/site/privacidade.html'),
  };
}

// A página de um texto (artigo), ou null se não existir. As ligacoes são as de uma página dentro da pasta textos/.
export function paginaTexto(cliente, slug, ligacoes) {
  const { dados, valores, textos, comDatas } = valoresDoSite(cliente, ligacoes);
  const texto = textos.find((candidato) => candidato.slug === slug);
  if (!texto) return null;

  const url = ligacoes.urlSite ? `${ligacoes.urlSite}textos/${texto.slug}.html` : '';
  const descricao = resumo(texto.corpo, 160);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: texto.titulo,
    description: descricao,
    datePublished: texto.criadoEm,
    dateModified: texto.atualizadoEm,
    author: { '@type': 'Person', name: dados.nome, jobTitle: dados.titulo },
    ...(url ? { url } : {}),
  }).replace(/</g, '\\u003c');

  return preencher(
    ler('site/texto.html'),
    {
      ...valores,
      textoTitulo: texto.titulo,
      textoDescricao: descricao,
      textoData: dataPorExtenso(texto.criadoEm),
      textoCorpoHtml: corpoHtml(texto.corpo),
      textoPartilhaHtml: url ? `<meta property="og:url" content="${escapar(url)}">\n<link rel="canonical" href="${escapar(url)}">` : '',
      textoJsonLd: jsonLd,
      scriptHtml: scriptHtml({ urlEstatisticas: ligacoes.urlEstatisticas, site: cliente.slug, texto: texto.slug, comDatas }),
    },
    'modelos/site/texto.html',
  );
}

// extra: valores que só uma página usa (por exemplo, os fundadores na página inicial)
export function paginaPrincipal(pagina, extra = {}) {
  const config = configPrincipal();
  const valores = {
    ...config,
    ...extra,
    // "99" passa a "8,25": o valor anual dividido pelos meses, para comparar com uma mensalidade
    anuidadePorMes: new Intl.NumberFormat('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(config.anuidade) / 12),
    whatsappLink: linkWhatsapp(config.whatsapp, 'Olá, tenho uma pergunta sobre o site para o meu consultório.'),
    ano: new Date().getFullYear(),
    // Os termos e o acordo de dados são rascunhos até à revisão final, antes de abrir (termosRevistos em config.json)
    avisoRascunho: config.termosRevistos
      ? ''
      : '<p class="aviso-rascunho"><strong>Rascunho.</strong> Este texto ainda vai ter uma última revisão e pode mudar.</p>',
  };
  return preencher(ler(`principal/${pagina}.html`), valores, `modelos/principal/${pagina}.html`);
}

export const respostaHtml = (html, estado = 200) =>
  new Response(html, { status: estado, headers: { 'content-type': 'text/html; charset=utf-8' } });
