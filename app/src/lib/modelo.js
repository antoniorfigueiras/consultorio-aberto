import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MODELOS } from './caminhos';
import { PREDEFINICOES } from './campos';
import { ONDE, avisoVisivel, comMaiuscula, diaPorExtenso, horariosFuturos, mensagemHorario } from './disponibilidade';
import { LARGURAS_WEBP, nomeWebp } from './fotografias';
import { blocos, resumo, textosOrdenados } from './textos';
import { aspetoDe } from './aspeto';
import { daProfissao } from './profissao';
import { cabecalhoDoSite } from './cabecalho';
import { paginaTextoNova, paginasClienteNovo, usaNovoDesenho } from './sites/index.js';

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

// Para mandarem mensagem ao Consultório Aberto: o WhatsApp do config.json ou, sem número (antes de haver um só do
// projeto, para não usar o pessoal), o email, com a mesma mensagem
export const linkDeMensagem = (config, mensagem) =>
  config.whatsapp
    ? linkWhatsapp(config.whatsapp, mensagem)
    : `mailto:${config.email}?subject=${encodeURIComponent('Consultório Aberto')}&body=${encodeURIComponent(mensagem)}`;

export const profissoes = () => JSON.parse(ler('site/profissoes.json'));
// As que se podem escolher: uma com "oculta": true fica escondida (desde 3 de novembro de 2026, as quatro estão abertas)
export const profissoesVisiveis = () => Object.fromEntries(Object.entries(profissoes()).filter(([, profissao]) => !profissao.oculta));

// ---------- As profissões de um site, para os dois desenhos (este e o de lib/sites) ----------

// As profissões que o site mostra: a de quem trabalha sozinho ou, numa clínica, as da equipa (cada pessoa pode ter a
// sua; sem profissão, a da clínica). A principal vem primeiro.
export function profissoesDoSite(dados) {
  const daEquipa = dados.tipo === 'clinica' ? (dados.equipa ?? []).map((membro) => membro.profissao || dados.profissao) : [];
  const chaves = daEquipa.length ? daEquipa : [dados.profissao];
  return [...new Set([dados.profissao, ...chaves].filter((chave) => chaves.includes(chave) && profissoes()[chave]))];
}

// O selo de uma clínica: "Um psicólogo", "Equipa de 3 nutricionistas" ou, com várias profissões, "Equipa de 3 profissionais"
export function seloDaEquipa(dados) {
  const quantos = (dados.equipa ?? []).length;
  const nomes = nomesDaEquipa(dados);
  return quantos === 1 ? `Um ${nomes.masculino}` : `Equipa de ${quantos} ${nomes.plural}`;
}

// "psicólogo" e "psicólogos" numa equipa de uma profissão; "profissional" e "profissionais" numa de várias
export function nomesDaEquipa(dados) {
  const chaves = profissoesDoSite(dados);
  return chaves.length === 1 ? daProfissao(chaves[0]).profissional : { masculino: 'profissional', plural: 'profissionais' };
}

// Quanto tempo se guardam os registos das consultas, no aviso de privacidade do site: o prazo da profissão ou, numa
// clínica com profissões de prazos diferentes, o de cada uma ("na psicologia, durante 5 anos ...; na nutrição, ...")
export function conservacaoDoSite(dados) {
  const porTexto = new Map();
  for (const chave of profissoesDoSite(dados)) {
    const texto = profissoes()[chave].conservacao ?? 'pelo prazo exigido pela lei e pelas regras da profissão';
    porTexto.set(texto, [...(porTexto.get(texto) ?? []), `na ${daProfissao(chave).nome.toLowerCase()}`]);
  }
  if (porTexto.size <= 1) return [...porTexto.keys()][0] ?? 'pelo prazo exigido pela lei e pelas regras da profissão';
  return [...porTexto].map(([texto, onde]) => `${porExtenso(onde)}, ${texto}`).join('; ');
}

// Quem emite as cédulas da equipa de uma clínica, numa frase: "Na equipa, os psicólogos são membros da Ordem dos
// Psicólogos Portugueses e os terapeutas da fala têm cédula profissional emitida pela ACSS (Portugal)."
export function cedulasDaEquipa(dados) {
  const partes = profissoesDoSite(dados).map((chave) => {
    const { ordem, regulador } = profissoes()[chave];
    const { plural } = daProfissao(chave).profissional;
    return regulador === 'acss' ? `os ${plural} têm cédula profissional emitida pela ${ordem}` : `os ${plural} são membros da ${ordem}`;
  });
  return `Na equipa, ${porExtenso(partes)} (Portugal). A cédula de cada um está em «A equipa».`;
}

// As regras de cada profissão do site, em HTML, para o rodapé legal: o estatuto da ordem e o código ou, sem ordem (a
// terapia da fala), a lei que a regula (codigoNome). Com várias profissões, cada uma leva o nome à frente.
export function regrasDoSite(dados) {
  const chaves = profissoesDoSite(dados).filter((chave) => profissoes()[chave].codigo);
  return chaves.map((chave) => {
    const profissao = profissoes()[chave];
    const ligacao = `<a href="${escapar(profissao.codigo)}" rel="noopener">${escapar(profissao.codigoNome ?? 'Código Deontológico')}</a>`;
    const regras = [profissao.estatuto && escapar(profissao.estatuto), ligacao].filter(Boolean).join(' e ');
    return chaves.length > 1 ? `${escapar(profissao.nome)}: ${regras}` : regras;
  });
}

// O tipo no JSON-LD (schema.org) da profissão principal: ProfessionalService, Physiotherapy ou MedicalBusiness, com a
// especialidade (lib/profissao.js)
export function tipoDoJsonLd(dados) {
  const { tipo, especialidade } = daProfissao(dados.profissao).jsonLd;
  return { '@type': tipo, ...(especialidade ? { medicalSpecialty: `https://schema.org/${especialidade}` } : {}) };
}

// A ordem (ou a ACSS) de uma pessoa da equipa, para a linha da cédula
export const ordemDoMembro = (membro, dados) => (profissoes()[membro.profissao] ?? profissoes()[dados.profissao])?.ordem ?? '';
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

export const TEXTO_VAGAS = { sim: 'Aceito novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

const PASSOS_ONLINE =`<p class="seccao__intro">As consultas online são feitas por videochamada, no computador ou no telemóvel.</p>
        <ol class="passos-online">
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">1</span><h3>Marque por mensagem</h3><p>Combinamos o dia e a hora.</p></li>
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">2</span><h3>Receba o link</h3><p>Antes da consulta, envio-lhe o link da videochamada.</p></li>
          <li class="passo-online"><span class="passo-online__numero" aria-hidden="true">3</span><h3>Escolha um sítio calmo</h3><p>Com boa ligação à internet e, se possível, auriculares.</p></li>
        </ol>`;

// Uma frase em cada língua, para quem procura consultas nessa língua. O código vai para o lang do HTML e para o Google.
export const LINGUAS = {
  Português: { codigo: 'pt' },
  Inglês: { codigo: 'en', frase: 'Sessions also available in English.' },
  Espanhol: { codigo: 'es', frase: 'Consultas también en español.' },
  Francês: { codigo: 'fr', frase: 'Consultations également en français.' },
  Alemão: { codigo: 'de', frase: 'Sitzungen auch auf Deutsch.' },
  Italiano: { codigo: 'it', frase: 'Sedute disponibili anche in italiano.' },
  'Língua Gestual Portuguesa': { codigo: 'psr' },
};

export const porExtenso = (itens) => new Intl.ListFormat('pt-PT', { type: 'conjunction' }).format(itens);
export const nomeDaLingua = (nome) => (nome === 'Língua Gestual Portuguesa' ? nome : nome.toLowerCase());

// Sem nenhuma escolhida, as consultas são em português
export const linguasDe = (dados) => (dados.linguas?.length ? dados.linguas : ['Português']);

// O texto de um artigo, em HTML: parágrafos, subtítulos e listas, tudo escapado
export const corpoHtml = (corpo) =>
  blocos(corpo)
    .map((bloco) => {
      if (bloco.tipo === 'subtitulo') return `<h2>${escapar(bloco.texto)}</h2>`;
      if (bloco.tipo === 'lista') return `<ul>${bloco.itens.map((item) => `<li>${escapar(item)}</li>`).join('')}</ul>`;
      return `<p>${escapar(bloco.texto)}</p>`;
    })
    .join('\n        ');

// O pedido de marcação em 3 toques (pedidoGuiado, em campos.js): antes de abrir o WhatsApp, o site pergunta a quem marca
// se é a primeira consulta, com quem (numa clínica), para quem é, onde e a que horas dá jeito, e escreve a mensagem.
// As escolhas e as frases vão no HTML; o site.js junta-as no telemóvel de quem marca, e nada passa pelo site.
const PARA_QUEM_DO_PEDIDO = {
  Adultos: ['Para mim', 'para mim'],
  Crianças: ['Para uma criança', 'para uma criança'],
  Adolescentes: ['Para um adolescente', 'para um adolescente'],
  Casais: ['Para o casal', 'para o casal'],
  Famílias: ['Para a família', 'para a família'],
  Idosos: ['Para uma pessoa mais velha', 'para uma pessoa mais velha'],
  // Os grupos das outras profissões (lib/profissao.js): a grávida e o desportista marcam para si
  Bebés: ['Para um bebé', 'para um bebé'],
  Grávidas: ['Para mim', 'para mim'],
  Desportistas: ['Para mim', 'para mim'],
};

const HORAS_DO_PEDIDO = [
  ['De manhã', 'Dá-me mais jeito de manhã.'],
  ['À tarde', 'Dá-me mais jeito à tarde.'],
  ['Ao fim do dia', 'Dá-me mais jeito ao fim do dia.'],
  ['Tanto faz', 'Qualquer hora me dá jeito.'],
];

const FECHAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

// Uma pergunta com uma resposta por toque; com menos de duas respostas, não se pergunta
const perguntaDoPedido = (nome, legenda, opcoes) =>
  opcoes.length < 2
    ? ''
    : `
    <fieldset class="pedido__pergunta">
      <legend>${legenda}</legend>
      <div class="pedido__opcoes">${opcoes
        .map(([texto, frase]) => `<label class="pedido__opcao"><input type="radio" name="${nome}" data-frase="${escapar(frase)}"><span>${escapar(texto)}</span></label>`)
        .join('')}</div>
    </fieldset>`;

export function pedidoDeMarcacaoHtml({ dados, clinica, equipa, online, whatsapp, linkGenerico }) {
  const presencial = !online || Boolean(dados.morada?.trim() || dados.cidade?.trim());
  const perguntas = [
    perguntaDoPedido('primeira', 'É a primeira consulta?', [
      ['Sim, é a primeira', 'uma primeira consulta'],
      ['Já tive consultas', `uma nova consulta (já tive consultas ${clinica ? 'convosco' : 'consigo'})`],
    ]),
    clinica && equipa.length > 1 ? perguntaDoPedido('com', 'Com quem?', [...equipa.map((membro) => [membro.nome, `com ${membro.nome}`]), ['Tanto faz', '']]) : '',
    perguntaDoPedido('para', 'Para quem é?', [...new Map((dados.paraQuem ?? []).filter((grupo) => PARA_QUEM_DO_PEDIDO[grupo]).map((grupo) => [PARA_QUEM_DO_PEDIDO[grupo][0], PARA_QUEM_DO_PEDIDO[grupo]])).values()]),
    presencial && online ? perguntaDoPedido('onde', 'Onde?', [['No consultório', 'no consultório'], ['Online', 'online']]) : '',
    perguntaDoPedido('horas', 'Que horas lhe dão mais jeito?', HORAS_DO_PEDIDO),
  ].join('');
  return `<dialog class="pedido" id="pedido" aria-labelledby="t-pedido">
  <form class="pedido__caixa" data-whatsapp="${numeroInternacional(whatsapp)}" data-ola="Olá! Gostava de marcar">
    <div class="pedido__topo">
      <h2 id="t-pedido">Marcar consulta</h2>
      <button class="pedido__fechar" type="button" data-fechar aria-label="Fechar">${FECHAR}</button>
    </div>
    <p class="pedido__intro">Escolha com uns toques e o WhatsApp abre com a mensagem pronta a enviar.</p>${perguntas}
    <button class="botao botao--acento pedido__enviar" type="submit">Abrir o WhatsApp com a mensagem</button>
    <a class="pedido__escrever" href="${escapar(linkGenerico)}" data-contacto="whatsapp">Prefiro escrever a mensagem</a>
  </form>
</dialog>`;
}

// O script de cada página (modelos/site/site.js), com a configuração dentro.
// Só vai quando faz falta: com estatísticas, com um aviso ou horários para esconder quando passarem, ou com o pedido
// de marcação. Na pré-visualização do /comecar (semScripts), não vai: o quadro nem deixa correr scripts.
export function scriptHtml({ urlEstatisticas = '', site = '', texto = '', comDatas = false, comPedido = false, semScripts = false }) {
  if (semScripts || (!urlEstatisticas && !comDatas && !comPedido)) return '';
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

  // No site publicado (comWebp), as fotografias vão também em WebP, em duas larguras: o browser escolhe a mais leve que chegue.
  // A JPG fica para os browsers antigos e para a pré-visualização dos links partilhados.
  const imagem = (nome, img, tamanhos) => {
    if (!ligacoes.comWebp) return img;
    const srcset = LARGURAS_WEBP.map((largura) => `${escapar(ligacoes.raizFotografia + nomeWebp(nome, largura))} ${largura}w`).join(', ');
    return `<picture><source type="image/webp" srcset="${srcset}" sizes="${tamanhos}">${img}</picture>`;
  };
  const fotografia = (img, tamanhos) => imagem(dados.fotografia, img, tamanhos);
  const srcDe = (nome) => escapar(ligacoes.raizFotografia + nome);

  // O aspeto escolhido (lib/aspeto.js) e, numa clínica, a voz no plural
  const aspeto = aspetoDe(dados, profissao);
  const clinica = dados.tipo === 'clinica';
  // As frases que mudam numa clínica, que fala no plural
  const voz = clinica
    ? {
        semVagas: 'Neste momento não temos vagas. Deixe o seu contacto e avisamos quando abrir uma vaga.',
        confirmo: 'Confirmamos assim que pudermos.',
        ajuda: 'Como podemos ajudar',
        sobre: 'Sobre nós',
        vagasSim: 'Aceitamos novos pacientes',
        envio: 'enviamos-lhe',
      }
    : {
        semVagas: 'Neste momento não tenho vagas. Deixe o seu contacto e aviso quando abrir uma vaga.',
        confirmo: 'Confirmo assim que puder.',
        ajuda: 'Como posso ajudar',
        sobre: 'Sobre mim',
        vagasSim: TEXTO_VAGAS.sim,
        envio: 'envio-lhe',
      };

  // O logótipo, se houver, fica no lugar do nome no cabeçalho. Com o tom dele, o CSS põe-no numa placa quando o fundo do
  // estilo é do mesmo tom (lib/aspeto.js, tomDoLogotipo).
  const atributoDoTom = ['escuro', 'claro'].includes(dados.logotipoTom) ? ` data-tom="${dados.logotipoTom}"` : '';
  const marcaHtml = dados.logotipo
    ? `<img class="topo__logotipo" src="${srcDe(dados.logotipo)}" alt="${escapar(dados.nome)}" height="48"${atributoDoTom}>`
    : `<span class="topo__nome-principal">${escapar(dados.nome)}</span>\n      <span class="topo__titulo">${escapar(dados.titulo)}</span>`;

  // As fotografias do consultório (até 4). No estilo "Fotografia", a primeira fica em grande por trás da abertura.
  const galeria = (dados.galeria ?? []).slice(0, 4);
  const nomeDoEspaco = clinica ? 'A clínica' : 'O consultório';
  const galeriaHtml = galeria.length
    ? seccao(
        'espaco',
        nomeDoEspaco,
        `<ul class="galeria">${galeria
          .map(
            (nome, i) =>
              `<li>${imagem(nome, `<img src="${srcDe(nome)}" alt="${escapar(`${nomeDoEspaco}, fotografia ${i + 1} de ${galeria.length}`)}" width="1200" height="900" loading="lazy">`, '(min-width: 860px) 280px, 50vw')}</li>`,
          )
          .join('')}</ul>`,
      )
    : '';
  const fundo = aspeto.estilo === 'fotografia' ? galeria[0] : '';
  const heroiClasse = fundo ? 'heroi heroi--fotografia' : 'heroi';
  const heroiFundoHtml = fundo
    ? `<div class="heroi__fundo" aria-hidden="true">${imagem(fundo, `<img src="${srcDe(fundo)}" alt="" width="1200" height="900" fetchpriority="high">`, '100vw')}</div>`
    : '';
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
  // No estilo "Fotografia" sem retrato, o arco das iniciais sai: o texto fica sozinho sobre a fotografia
  const semArco = Boolean(fundo) && !dados.fotografia;
  const heroiFotoHtml = semArco ? '' : `<div class="heroi__foto">${fotografiaHtml}</div>`;
  const heroiGrelhaClasse = semArco ? 'contentor heroi__grelha heroi__grelha--texto' : 'contentor heroi__grelha';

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
  const notaContactos = semVagas
    ? voz.semVagas
    : clinica && !cliente.dados.notaContacto
      ? 'Respondemos às mensagens no próprio dia útil.'
      : dados.notaContacto;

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
        `<p class="seccao__intro">Toque num horário para o pedir por mensagem. ${voz.confirmo}</p>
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

  const equipa = clinica ? dados.equipa ?? [] : [];
  const { sessoes } = daProfissao(dados.profissao);
  const selos = [
    clinica ? seloDaEquipa(dados) : `Cédula profissional n.º ${dados.cedula}`,
    online ? `${sessoes} online` : null,
    `${sessoes} de ${dados.duracao}`,
    outrasLinguas.length ? `${sessoes} em ${porExtenso(linguas.map(nomeDaLingua))}` : null,
  ].filter(Boolean);
  const selosHtml = `<ul class="selos">${selos.map((selo) => `<li>${CERTO}${escapar(selo)}</li>`).join('')}</ul>`;

  // A identificação que a lei pede num site de saúde: a ordem que emite a cédula e as regras da profissão (Decreto-Lei
  // n.º 7/2004, artigo 10.º), o registo na ERS e o NIF (Regulamento da ERS n.º 1058/2016). Ver pesquisa/06-revisao-juridica.md.
  // Sem ordem (a terapia da fala), as regras são a lei que regula a profissão (codigoNome, em profissoes.json).
  // Numa clínica: a empresa (denominação e NIF), o registo na ERS e a licença, se houver; as cédulas estão na equipa, cada
  // uma com a sua ordem (ou a ACSS), e as regras são as de cada profissão da equipa (regrasDoSite).
  const listaDeRegras = regrasDoSite(dados);
  const regras = listaDeRegras.length ? `Regras ${listaDeRegras.length > 1 ? 'das profissões' : 'da profissão'}: ${listaDeRegras.join('; ')}.` : '';
  const identificacao = [
    clinica
      ? `${escapar(dados.entidade || dados.nome)}${dados.entidade && dados.entidade !== dados.nome ? ` (${escapar(dados.nome)})` : ''}, ${escapar(dados.titulo)}. ${escapar(cedulasDaEquipa(dados))}`
      : `${escapar(dados.nome)}, ${escapar(dados.titulo)}. Cédula profissional n.º ${escapar(dados.cedula)}, emitida pela ${escapar(profissao.ordem)} (Portugal).`,
    regras,
    dados.ers ? `Registo na Entidade Reguladora da Saúde n.º ${escapar(dados.ers)}.` : '',
    // A licença das clínicas e, na fisioterapia e na terapia da fala, de quem tem espaço próprio (Portaria 88/2024/1)
    dados.licenca ? `Licença de funcionamento n.º ${escapar(dados.licenca)}.` : '',
    dados.nif ? `NIF ${escapar(dados.nif)}.` : '',
    // A morada onde está estabelecido: a do consultório ou, só com consultas online, a morada profissional
    dados.morada || dados.moradaProfissional ? `Morada: ${escapar(dados.morada || dados.moradaProfissional)}.` : '',
  ];
  const identificacaoHtml = `<p class="contentor rodape__identificacao">${identificacao.filter(Boolean).join(' ')}</p>`;

  // A equipa de uma clínica: cada um com a fotografia (ou as iniciais), o título, a cédula e quem a emite (a ERS pede-a
  // para cada profissional que aparece na publicidade), as áreas e uma frase
  const equipaHtml = equipa.length
    ? seccao(
        'equipa',
        'A equipa',
        `<ul class="equipa">${equipa
          .map((membro) => {
            const partes = membro.nome.trim().split(/\s+/);
            const iniciaisDoMembro = (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
            const foto = membro.fotografia
              ? imagem(membro.fotografia, `<img src="${srcDe(membro.fotografia)}" alt="Fotografia de ${escapar(membro.nome)}" width="600" height="600" loading="lazy">`, '(min-width: 860px) 300px, 100vw')
              : `<div class="iniciais" aria-hidden="true">${escapar(iniciaisDoMembro)}</div>`;
            const areas = membro.areas?.length ? `<ul class="membro__areas">${membro.areas.map((area) => `<li>${escapar(area)}</li>`).join('')}</ul>` : '';
            return `
          <li class="membro">${foto}<h3>${escapar(membro.nome)}</h3><p class="membro__titulo">${escapar(membro.titulo)}</p><p class="membro__cedula">Cédula profissional n.º ${escapar(membro.cedula)}, ${escapar(ordemDoMembro(membro, dados))}</p>${membro.sobre ? `<p class="membro__sobre">${escapar(membro.sobre)}</p>` : ''}${areas}</li>`;
          })
          .join('')}
        </ul>`,
      )
    : '';
  const contactoPrivacidade = `Contacto: <a href="mailto:${escapar(dados.email)}">${escapar(dados.email)}</a>.`;
  const responsavelHtml = clinica
    ? `${escapar(dados.entidade || dados.nome)}${dados.nif ? `, NIF ${escapar(dados.nif)}` : ''}. ${contactoPrivacidade}`
    : `${escapar(dados.nome)}, ${escapar(dados.titulo)}, com cédula profissional n.º ${escapar(dados.cedula)} (${escapar(profissao.ordem)}). ${contactoPrivacidade}`;

  const cartoesHtml = [
    cartao('Onde', `<p>${escapar(dados.consultasOnde)}</p>`),
    dados.horario?.length ? cartao('Horário', dados.horario.map((linha) => `<p>${escapar(linha)}</p>`).join('')) : '',
    cartao('Duração e preço', `<p>${escapar(dados.duracao)} · ${escapar(dados.preco)}</p>`),
    outrasLinguas.length ? cartao('Línguas', `<p>${escapar(comMaiuscula(porExtenso(linguas.map(nomeDaLingua))))}</p>`) : '',
    clinica
      ? dados.ers
        ? cartao('Registo na ERS', `<p>N.º ${escapar(dados.ers)}</p>`)
        : ''
      : cartao('Cédula profissional', `<p>${escapar(profissao.ordem)} n.º ${escapar(dados.cedula)}</p>`),
  ]
    .filter(Boolean)
    .join('\n          ');

  const paraQuemHtml = dados.paraQuem?.length
    ? seccao('para-quem', 'Para quem', `<ul class="para-quem">${dados.paraQuem.map((grupo) => `<li>${CERTO}<span>${escapar(grupo)}</span></li>`).join('')}</ul>`)
    : '';

  const comoTrabalhoHtml = dados.comoTrabalho?.length
    ? seccao('como-trabalho', 'Como trabalho', dados.comoTrabalho.map((paragrafo) => `<p>${escapar(paragrafo)}</p>`).join('\n        '), 'estreito texto-corrido')
    : '';

  const onlineHtml = online ? seccao('online', 'Consultas online', PASSOS_ONLINE.replace('envio-lhe', voz.envio)) : '';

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
        // Sem retrato, a pré-visualização mostra a primeira fotografia do consultório
        dados.fotografia || galeria[0] ? `<meta property="og:image" content="${escapar(ligacoes.urlSite + (dados.fotografia || galeria[0]))}">` : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    ...tipoDoJsonLd(dados),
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

  // O pedido de marcação em 3 toques: só quando o botão principal abre o WhatsApp (com vagas e sem agenda online), e se
  // o profissional não o desligou
  const pedidoHtml =
    principal.contacto === 'whatsapp' && dados.pedidoGuiado !== 'nao' && numeroInternacional(whatsapp)
      ? pedidoDeMarcacaoHtml({ dados, clinica, equipa, online, whatsapp, linkGenerico: whatsappLink })
      : '';

  const valores = {
    ...dados,
    ...ligacoes,
    pedidoHtml,
    ordem: profissao.ordem,
    // O aspeto (lib/aspeto.js): a cor escolhida, ou a da profissão
    estilo: aspeto.estilo,
    letra: aspeto.letra,
    marcaHtml,
    heroiClasse,
    heroiFundoHtml,
    heroiFotoHtml,
    heroiGrelhaClasse,
    galeriaHtml,
    // Quanto tempo ficam os registos das consultas: cada profissão tem a sua regra (o aviso de privacidade do site)
    conservacaoRegistos: conservacaoDoSite(dados),
    cor: aspeto.cor,
    corClara: aspeto.corClara,
    corTexto: aspeto.corTexto,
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
    vagasHtml: `<p class="vagas vagas--${vagas}"><span class="vagas__ponto" aria-hidden="true"></span>${vagas === 'sim' ? voz.vagasSim : TEXTO_VAGAS[vagas]}</p>`,
    tituloAjuda: voz.ajuda,
    tituloSobre: voz.sobre,
    equipaHtml,
    navEquipaHtml: equipaHtml ? '<a href="#equipa">A equipa</a>' : '',
    responsavelHtml,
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
  return { dados, valores, textos, comDatas: Boolean(aviso) || horarios.length > 0, comPedido: Boolean(pedidoHtml) };
}

// Numa clínica, o aviso de privacidade do site fala no plural
const PLURAL_DA_PRIVACIDADE = [
  ['Os dados que me envia', 'Os dados que nos envia'],
  ['o meu interesse legítimo em saber como me encontram', 'o nosso interesse legítimo em saber como nos encontram'],
  ['Para eu saber', 'Para sabermos'],
  ['só por minha conta', 'só por nossa conta'],
];

// As páginas principais do site de um cliente: a inicial e o aviso de privacidade
export function paginasCliente(cliente, ligacoes) {
  // Os sites com uma identidade do novo desenho (src/lib/sites/) desenham-se com a família escolhida
  if (usaNovoDesenho(cliente.dados)) return paginasClienteNovo(cliente, ligacoes);
  const { valores, comDatas, comPedido } = valoresDoSite(cliente, ligacoes);
  let privacidade = preencher(ler('site/privacidade.html'), valores, 'modelos/site/privacidade.html');
  if (cliente.dados.tipo === 'clinica') for (const [singular, plural] of PLURAL_DA_PRIVACIDADE) privacidade = privacidade.replace(singular, plural);
  const script = scriptHtml({ urlEstatisticas: ligacoes.urlEstatisticas, site: cliente.slug, comDatas, comPedido, semScripts: ligacoes.semScripts });
  return {
    index: preencher(ler('site/index.html'), { ...valores, scriptHtml: script }, 'modelos/site/index.html'),
    privacidade,
  };
}

// A página de um texto (artigo), ou null se não existir. As ligacoes são as de uma página dentro da pasta textos/.
export function paginaTexto(cliente, slug, ligacoes) {
  if (usaNovoDesenho(cliente.dados)) return paginaTextoNova(cliente, slug, ligacoes);
  const { dados, valores, textos, comDatas, comPedido } = valoresDoSite(cliente, ligacoes);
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
      scriptHtml: scriptHtml({ urlEstatisticas: ligacoes.urlEstatisticas, site: cliente.slug, texto: texto.slug, comDatas, comPedido, semScripts: ligacoes.semScripts }),
    },
    'modelos/site/texto.html',
  );
}

// Em pré-lançamento (preLancamento em config.json), está fechado tudo o que pressupõe o serviço aberto: o /comecar
// (e os pedidos), os diretórios de cada profissão e os botões que levavam lá. A página principal mostra a lista.
// CONSULTORIO_PRE_LANCAMENTO (sim ou nao) sobrepõe-se ao config.json: serve para experimentar os dois modos.
// Fica aqui, e não em lib/lancamento.js (que a reexporta), porque o cabeçalho das páginas abaixo também a usa.
export function preLancamento() {
  const ambiente = process.env.CONSULTORIO_PRE_LANCAMENTO;
  return ambiente ? ambiente === 'sim' : Boolean(configPrincipal().preLancamento);
}

// As páginas dos modelos e o que mostram no cabeçalho (lib/cabecalho.js): a página principal tem as suas ligações, e os
// guias ficam marcados no menu
const CABECALHOS = { index: 'inicio', guias: 'guias', guia: 'guias' };

// extra: valores que só uma página usa (por exemplo, os fundadores na página inicial)
export function paginaPrincipal(pagina, extra = {}) {
  const config = configPrincipal();
  const valores = {
    ...config,
    ...extra,
    // O cabeçalho comum: na página principal, os botões são os dela (a lista antes de abrir, o /comecar depois)
    cabecalhoHtml: cabecalhoDoSite({
      pagina: CABECALHOS[pagina] ?? 'texto',
      antesDeAbrir: preLancamento(),
      topo: extra.topoLigacao ? { ligacao: extra.topoLigacao, texto: extra.topoBotao } : undefined,
      chamada: extra.principalLigacao ? { ligacao: extra.principalLigacao, texto: extra.principalBotao } : undefined,
    }),
    mensagemLink: linkDeMensagem(config, 'Olá, tenho uma pergunta sobre o site para o meu consultório.'),
    // O WhatsApp no rodapé, só se houver número (o email está sempre lá)
    whatsappRodapeHtml: config.whatsapp
      ? `<a href="${escapar(linkWhatsapp(config.whatsapp, 'Olá, tenho uma pergunta sobre o site para o meu consultório.'))}">WhatsApp</a>`
      : '',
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
