import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MODELOS } from '../base/caminhos';
import { PREDEFINICOES } from '../pedido/campos';
import { blocos } from '../textos/textos';
import { daProfissao } from '../pedido/profissao';
import { cabecalhoDoSite } from '../publico/cabecalho';
import { identidadeDoAspetoAntigo } from './identidade/migracao.js';
import { paginaTextoNova, paginasClienteNovo, usaNovoDesenho } from './index.js';

// Os modelos são lidos a cada pedido, para que uma mudança num .html apareça logo
export const ler = (relativo) => readFileSync(path.join(MODELOS, relativo), 'utf8');

// Campos deixados em branco ficam com o texto predefinido
export function comPredefinicoes(dadosCliente) {
  const dados = { ...PREDEFINICOES };
  // O texto da primeira consulta (ou sessão) de cada profissão (profissoes.json), quando o site não tem o seu
  const primeiraDaProfissao = profissoes()[dadosCliente.profissao ?? PREDEFINICOES.profissao]?.primeiraConsulta;
  if (primeiraDaProfissao) dados.primeiraConsulta = primeiraDaProfissao;
  for (const [chave, valor] of Object.entries(dadosCliente)) {
    if (valor !== '' && valor != null) dados[chave] = valor;
  }
  return dados;
}

/**
 * As perguntas de sempre de um site: as da profissão (profissoes.json) e, no início, os textos de sempre que já não têm
 * secção própria, por serem iguais em todos os sites: a primeira consulta (sem um texto da pessoa e se não a tirou do
 * site) e as consultas online (de quem também dá consultas no consultório e não escreveu como são). O site
 * (contexto.js) e os editores (app/meu/site/dadosDoEditor.js) usam a mesma lista.
 */
export function perguntasDeSempre(dados = {}) {
  const profissao = profissoes()[dados.profissao || PREDEFINICOES.profissao];
  const daProfissaoDoSite = (profissao?.perguntas ?? []).map(({ pergunta, resposta, respostaClinica }) => ({ pergunta, resposta, ...(respostaClinica ? { respostaClinica } : {}) }));
  const { sessao, sessoes } = daProfissao(dados.profissao);
  const primeira = !String(dados.primeiraConsulta ?? '').trim() && !(dados.textosOcultos ?? []).includes('primeiraConsulta') && profissao?.primeiraConsulta;
  const online = !soOnline(dados) && dados.online !== 'nao' && !(dados.comoOnline ?? []).length && !daProfissaoDoSite.some(({ pergunta }) => /online/i.test(pergunta));
  return [
    ...(primeira ? [{ pergunta: `Como é a primeira ${sessao}?`, resposta: primeira }] : []),
    ...(online
      ? [
          {
            pergunta: `Como são as ${sessoes.toLowerCase()} online?`,
            resposta: `Por videochamada, no computador ou no telemóvel. Combinamos o dia e a hora por mensagem e, antes da ${sessao}, envio-lhe o link.`,
            respostaClinica: `Por videochamada, no computador ou no telemóvel. Combinamos o dia e a hora por mensagem e, antes da ${sessao}, enviamos-lhe o link.`,
          },
        ]
      : []),
    ...daProfissaoDoSite,
  ];
}

/** Só dá consultas online: sem morada nem cidade do consultório */
export const soOnline = (dados = {}) => dados.online !== 'nao' && !String(dados.morada ?? '').trim() && !String(dados.cidade ?? '').trim();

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
// As que se podem escolher agora nas páginas abertas (o /comecar, a calculadora, o consentimento grátis, a lista): antes
// de abrir, só a psicologia (pesquisa/17: até ao lançamento, tudo só para psicólogos); depois, as visíveis
export const profissoesAbertas = () => Object.fromEntries(Object.entries(profissoesVisiveis()).filter(([valor]) => !preLancamento() || valor === 'psicologia'));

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
// especialidade (lib/pedido/profissao.js)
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

export const TEXTO_VAGAS = { sim: 'Aceito novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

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
  // Os grupos das outras profissões (lib/pedido/profissao.js): a grávida e o desportista marcam para si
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
  // «Consulta» ou «sessão», como a profissão diz (na fisioterapia e na terapia da fala, sessões)
  const { sessao, sessoes } = daProfissao(dados.profissao);
  const varias = sessoes.toLowerCase();
  const perguntas = [
    perguntaDoPedido('primeira', `É a primeira ${sessao}?`, [
      ['Sim, é a primeira', `uma primeira ${sessao}`],
      [`Já tive ${varias}`, `uma nova ${sessao} (já tive ${varias} ${clinica ? 'convosco' : 'consigo'})`],
    ]),
    clinica && equipa.length > 1 ? perguntaDoPedido('com', 'Com quem?', [...equipa.map((membro) => [membro.nome, `com ${membro.nome}`]), ['Tanto faz', '']]) : '',
    perguntaDoPedido('para', 'Para quem é?', [...new Map((dados.paraQuem ?? []).filter((grupo) => PARA_QUEM_DO_PEDIDO[grupo]).map((grupo) => [PARA_QUEM_DO_PEDIDO[grupo][0], PARA_QUEM_DO_PEDIDO[grupo]])).values()]),
    presencial && online ? perguntaDoPedido('onde', 'Onde?', [clinica ? ['Na clínica', 'na clínica'] : ['No consultório', 'no consultório'], ['Online', 'online']]) : '',
    perguntaDoPedido('horas', 'Que horas lhe dão mais jeito?', HORAS_DO_PEDIDO),
  ].join('');
  return `<dialog class="pedido" id="pedido" aria-labelledby="t-pedido">
  <form class="pedido__caixa" data-whatsapp="${numeroInternacional(whatsapp)}" data-ola="Olá! Gostava de marcar" data-uma="uma ${sessao}">
    <div class="pedido__topo">
      <h2 id="t-pedido">Marcar ${sessao}</h2>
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

// Os sites desenham-se com o novo desenho (src/lib/sites/), na família da identidade de cada um. O desenho antigo foi
// apagado a 3/11/2026; um site sem identidade válida (uma identidade estragada, ou que ainda não passou pela migração de
// lib/base/bd.js) desenha-se com o aspeto mais parecido com o que tinha (sites/identidade/migracao.js).
export const clienteComIdentidade = (cliente) =>
  usaNovoDesenho(cliente.dados)
    ? cliente
    : { ...cliente, dados: { ...cliente.dados, identidade: identidadeDoAspetoAntigo(cliente.dados, { semente: cliente.slug, corDaProfissao: profissoes()[cliente.dados.profissao]?.cor }) } };

// As páginas principais do site de um cliente: a inicial e o aviso de privacidade
export const paginasCliente = (cliente, ligacoes) => paginasClienteNovo(clienteComIdentidade(cliente), ligacoes);

// A página de um texto (artigo), ou null se não existir. As ligacoes são as de uma página dentro da pasta textos/.
export const paginaTexto = (cliente, slug, ligacoes) => paginaTextoNova(clienteComIdentidade(cliente), slug, ligacoes);

// Em pré-lançamento (preLancamento em config.json), está fechado tudo o que pressupõe o serviço aberto: o /comecar
// (e os pedidos), os diretórios de cada profissão e os botões que levavam lá. A página principal mostra a lista.
// CONSULTORIO_PRE_LANCAMENTO (sim ou nao) sobrepõe-se ao config.json: serve para experimentar os dois modos.
// Fica aqui, e não em lib/publico/lancamento.js (que a reexporta), porque o cabeçalho das páginas abaixo também a usa.
export function preLancamento() {
  const ambiente = process.env.CONSULTORIO_PRE_LANCAMENTO;
  return ambiente ? ambiente === 'sim' : Boolean(configPrincipal().preLancamento);
}

// As páginas dos modelos e o que mostram no cabeçalho (lib/publico/cabecalho.js): a página principal tem as suas ligações, e os
// guias ficam marcados no menu
const CABECALHOS = { index: 'inicio', 'pre-lancamento': 'pre', guias: 'guias', guia: 'guias', clinicas: 'clinicas' };

// extra: valores que só uma página usa (por exemplo, os fundadores na página inicial)
export function paginaPrincipal(pagina, extra = {}) {
  const config = configPrincipal();
  const valores = {
    ...config,
    // Antes de abrir, só para psicólogos (pesquisa/17): para quem são os guias e a imagem de quando se partilha o link
    paraQuem: preLancamento() ? 'psicólogos' : 'profissionais de saúde',
    partilhaImagem: preLancamento() ? 'partilha-psicologos.png' : 'partilha.png',
    partilhaAlt: preLancamento()
      ? 'Consultório Aberto: tu dás as consultas. Do site tratamos nós. Para psicólogos, abrimos em breve.'
      : 'Consultório Aberto: sites para profissionais de saúde, prontos em 3 dias úteis',
    ...extra,
    // O cabeçalho comum: na página principal, os botões são os dela (a lista antes de abrir, o /comecar depois)
    cabecalhoHtml: cabecalhoDoSite({
      pagina: CABECALHOS[pagina] ?? 'texto',
      antesDeAbrir: preLancamento(),
      topo: extra.topoLigacao ? { ligacao: extra.topoLigacao, texto: extra.topoBotao } : undefined,
      chamada: extra.principalLigacao ? { ligacao: extra.principalLigacao, texto: extra.principalBotao } : undefined,
    }),
    mensagemLink: linkDeMensagem(config, 'Olá, tenho uma pergunta sobre o site para o meu consultório.'),
    // O WhatsApp no rodapé e nos termos, só se houver número (o email está sempre lá)
    whatsappRodapeHtml: config.whatsapp
      ? `<a href="${escapar(linkWhatsapp(config.whatsapp, 'Olá, tenho uma pergunta sobre o site para o meu consultório.'))}">WhatsApp</a>`
      : '',
    whatsappTermosHtml: config.whatsapp ? ` ou WhatsApp ${escapar(config.whatsapp)}` : '',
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
