import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MODELOS } from './caminhos';
import { PREDEFINICOES } from './campos';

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

const cartao = (titulo, conteudo) => `<article class="cartao">\n            <h3>${titulo}</h3>\n            ${conteudo}\n          </article>`;

const seccao = (id, titulo, conteudo, classeContentor = '') => `<section class="seccao" id="${id}" aria-labelledby="t-${id}">
      <div class="contentor ${classeContentor}">
        <h2 id="t-${id}">${titulo}</h2>
        ${conteudo}
      </div>
    </section>`;

const TEXTO_VAGAS = { sim: 'Aceito novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

const PASSOS_ONLINE =`<p class="seccao__intro">As consultas online são feitas por videochamada, no computador ou no telemóvel.</p>
        <ol class="passos-online">
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">1</span><h3>Marque por mensagem</h3><p>Combinamos o dia e a hora.</p></li>
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">2</span><h3>Receba o link</h3><p>Antes da consulta, envio-lhe o link da videochamada.</p></li>
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">3</span><h3>Escolha um sítio calmo</h3><p>Com boa ligação à internet e, se possível, auriculares.</p></li>
        </ol>`;

/**
 * Gera as páginas do site de um cliente.
 * ligacoes muda conforme o destino: ficheiros estáticos (caminhos relativos) ou pré-visualização no servidor.
 *   { raizPartilhado, raizModelo, raizFotografia, linkInicio, linkPrivacidade, urlRede }
 */
export function paginasCliente(cliente, ligacoes) {
  const dados = comPredefinicoes(cliente.dados);
  const profissao = profissoes()[dados.profissao];
  if (!profissao) throw new Error(`Profissão desconhecida: "${dados.profissao}"`);

  const partes = dados.nome.trim().split(/\s+/);
  const iniciais = (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  const whatsapp = dados.whatsapp || dados.telefone;

  const fotografiaHtml = dados.fotografia
    ? `<img src="${escapar(ligacoes.raizFotografia + dados.fotografia)}" alt="Fotografia de ${escapar(dados.nome)}" width="800" height="1000">`
    : `<div class="iniciais" aria-hidden="true">${escapar(iniciais)}</div>`;

  const mapaHtml = dados.mapa ? `<br><a class="ligacao-mapa" href="${escapar(dados.mapa)}" rel="noopener">Ver no mapa</a>` : '';
  const moradaHtml = dados.morada ? `<div>\n          <dt>Morada</dt>\n          <dd>${escapar(dados.morada)}${mapaHtml}</dd>\n        </div>` : '';

  const online = dados.online !== 'nao';

  // Vagas: sem vagas, o botão principal passa a "Lista de espera" e, na rede, aparece "Colegas com vagas"
  const vagas = TEXTO_VAGAS[dados.vagas] ? dados.vagas : 'sim';
  const semVagas = vagas === 'nao';
  const naRede = dados.rede === 'sim';
  const whatsappLink = linkWhatsapp(whatsapp, 'Olá, gostaria de marcar uma consulta.');
  const listaEsperaLink = linkWhatsapp(whatsapp, 'Olá, gostava de ficar na sua lista de espera.');
  const telLink = `tel:+${numeroInternacional(dados.telefone)}`;
  const redeLink = `${ligacoes.urlRede}${encodeURIComponent(cliente.slug ?? '')}`;
  const vagasHtml = `<p class="vagas vagas--${vagas}"><span class="vagas__ponto" aria-hidden="true"></span>${TEXTO_VAGAS[vagas]}</p>`;
  const botao = (classe, link, texto) => `<a class="botao ${classe}" href="${escapar(link)}">${texto}</a>`;
  const botaoPrincipalTexto = semVagas ? 'Lista de espera' : 'Marcar consulta';
  const botaoPrincipalLink = semVagas ? listaEsperaLink : whatsappLink;
  const botaoSecundarioHtml = semVagas && naRede ? botao('botao--contorno', redeLink, 'Colegas com vagas') : botao('botao--contorno', telLink, 'Ligar');
  const tituloContactos = semVagas ? 'Lista de espera' : 'Marque a sua primeira consulta';
  const notaContactos = semVagas ? 'Neste momento não tenho vagas. Deixe o seu contacto e aviso quando abrir uma vaga.' : dados.notaContacto;
  const botoesContactosHtml = semVagas
    ? [botao('botao--acento', listaEsperaLink, 'Lista de espera'), naRede ? botao('botao--claro', redeLink, 'Colegas com vagas') : botao('botao--claro', telLink, 'Ligar')].join('\n          ')
    : [botao('botao--acento', whatsappLink, 'Enviar mensagem'), botao('botao--claro', telLink, 'Ligar')].join('\n          ');

  const selos = [`Cédula profissional n.º ${dados.cedula}`, online ? 'Consultas online' : null, `Consultas de ${dados.duracao}`].filter(Boolean);
  const selosHtml = `<ul class="selos">${selos.map((selo) => `<li>${CERTO}${escapar(selo)}</li>`).join('')}</ul>`;

  const cartoesHtml = [
    cartao('Onde', `<p>${escapar(dados.consultasOnde)}</p>`),
    dados.horario?.length ? cartao('Horário', dados.horario.map((linha) => `<p>${escapar(linha)}</p>`).join('')) : '',
    cartao('Duração e preço', `<p>${escapar(dados.duracao)} · ${escapar(dados.preco)}</p>`),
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
    ...(dados.morada ? { address: { '@type': 'PostalAddress', streetAddress: dados.morada, addressCountry: 'PT' } } : {}),
  }).replace(/</g, '\\u003c');

  const valores = {
    ...dados,
    ...ligacoes,
    ordem: profissao.ordem,
    cor: profissao.cor,
    corClara: profissao.corClara,
    corTexto: profissao.corTexto,
    descricao: `${dados.titulo}. ${dados.apresentacao}`,
    areasHtml: dados.areas.map((area) => `<li>${escapar(area)}</li>`).join(''),
    sobreHtml: dados.sobre.map((paragrafo) => `<p>${escapar(paragrafo)}</p>`).join('\n      '),
    fotografiaHtml,
    moradaHtml,
    selosHtml,
    cartoesHtml,
    paraQuemHtml,
    comoTrabalhoHtml,
    onlineHtml,
    perguntasHtml,
    whatsappLink,
    telLink,
    vagasHtml,
    botaoPrincipalTexto,
    botaoPrincipalLink,
    botaoSecundarioHtml,
    tituloContactos,
    notaContactos,
    botoesContactosHtml,
    atualizado: dataPorExtenso(cliente.atualizadoEm),
    ano: new Date().getFullYear(),
    simboloSvg: simboloDecorativo(),
    jsonLd,
    partilhaHtml,
  };

  return {
    index: preencher(ler('site/index.html'), valores, 'modelos/site/index.html'),
    privacidade: preencher(ler('site/privacidade.html'), valores, 'modelos/site/privacidade.html'),
  };
}

export function paginaPrincipal(pagina) {
  const config = configPrincipal();
  const valores = {
    ...config,
    // "99" passa a "8,25": o valor anual dividido pelos meses, para comparar com uma mensalidade
    anuidadePorMes: new Intl.NumberFormat('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(config.anuidade) / 12),
    whatsappLink: linkWhatsapp(config.whatsapp, 'Olá, tenho uma pergunta sobre o site para o meu consultório.'),
    ano: new Date().getFullYear(),
  };
  return preencher(ler(`principal/${pagina}.html`), valores, `modelos/principal/${pagina}.html`);
}

export const respostaHtml = (html, estado = 200) =>
  new Response(html, { status: estado, headers: { 'content-type': 'text/html; charset=utf-8' } });
