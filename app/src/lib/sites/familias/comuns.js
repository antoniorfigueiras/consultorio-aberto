// Peças que as famílias partilham: as imagens (com WebP no site publicado), a escolha da abertura que os dados
// permitem, a primeira consulta e as próximas horas do primeiro ecrã, o menu, as perguntas frequentes e as listas em
// texto corrido.
import { atributos, html } from '../html.js';

/** As palavras com hífen («mexer-se», «rés-do-chão») ficam inteiras numa linha: nos títulos grandes partiam-se no hífen */
export const semPartir = (texto) => texto.split(/(\s+)/).map((parte) => (/\p{L}-\p{L}/u.test(parte) ? html`<span class="junto">${parte}</span>` : html`${parte}`));

/**
 * Uma imagem: <picture> com WebP (quando há srcset) ou só <img>. imagem: { src, srcset, alt } (de contexto.js).
 * largura e altura evitam saltos ao carregar; prioridade: a imagem principal do primeiro ecrã.
 */
export function imagemHtml(imagem, { tamanhos = '100vw', prioridade = false, largura = 1200, altura = 900, classe = '' } = {}) {
  if (!imagem) return '';
  // O corte (o arco, o círculo, o quadrado) centra-se no foco da fotografia, quando se sabe (lib/imagens/fotografias.js)
  const foco = imagem.foco ? `object-position:${imagem.foco[0]}% ${imagem.foco[1]}%` : false;
  // O alt vai sempre, mesmo vazio (uma fotografia decorativa): sem ele, os leitores de ecrã leem o nome do ficheiro
  const img = html`<img${atributos({ class: classe, src: imagem.src })} alt="${imagem.alt ?? ''}"${atributos({ width: largura, height: altura, style: foco, loading: prioridade ? false : 'lazy', fetchpriority: prioridade ? 'high' : false, decoding: 'async' })}>`;
  return imagem.srcset ? html`<picture><source type="image/webp" srcset="${imagem.srcset}" sizes="${tamanhos}">${img}</picture>` : img;
}

/**
 * Os parágrafos escritos pelo profissional no caminho até à consulta (como chegar, como são as consultas online), igual
 * em todas as famílias (o estilo está em base.css). Sem parágrafos, nada.
 */
export const textoCorrido = (paragrafos) => (paragrafos.length ? html`<div class="caminho-texto">${paragrafos.map((p) => html`<p>${p}</p>`)}</div>` : '');

/** Numa clínica, os profissionais com fotografia, para a abertura "A equipa" (até maximo) */
export const carasDaEquipa = (ctx, maximo = 4) => (ctx.clinica ? ctx.equipa.filter((membro) => membro.imagem).slice(0, maximo) : []);

/**
 * A primeira consulta (ou sessão), para o primeiro ecrã: o serviço com «primeira» no nome ou, sem ele, o principal (o
 * primeiro da lista, com a duração e o preço de sempre)
 */
export const servicoDaPrimeira = (ctx) => ctx.servicos.find((servico) => /primeir/i.test(servico.nome ?? '')) ?? ctx.servicos[0] ?? null;

/**
 * As próximas horas livres no primeiro ecrã (Essencial, Atelier, Mosaico e Lado): atalhos para as horas da secção dos horários.
 * Levam data-atalho (e não data-quando nem data-contacto, que contam as horas e os toques só uma vez, na secção): o
 * site.js tira as que passam e, ao tocar numa, pede a mesma hora da secção. Sem o script, levam à secção.
 */
export const proximasHoras = (ctx, quantas) => ctx.horarios.filter((horario) => !horario.escondida).slice(0, quantas);
export const atalhoDaHora = (horario) => atributos({ href: '#horarios', 'data-atalho': horario.quando, 'data-atalho-quem': horario.quem });
/** O dia curto, para os sítios pequenos: «Terça, 10 nov.» */
const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
export const diaCurto = (horario) => `${horario.dia.split(/[-,]/)[0]}, ${Number(horario.quando.slice(8, 10))} ${MESES[Number(horario.quando.slice(5, 7)) - 1]}`;

/** Onde é uma hora livre, curto, para os sítios pequenos (numa clínica, primeiro com quem): «Ana · Online» */
export const ondeCurto = (horario) => {
  const partes = horario.onde.split(' · ');
  return partes.length > 1 ? `${partes[0].split(' ')[0]} · ${partes.at(-1)}` : partes[0];
};

/**
 * Os dados práticos das consultas (Lado, Tarde e Índice): onde são, o horário, as línguas e a cédula ou, numa clínica, o
 * registo na ERS
 */
export const fichaPratica = (ctx) => html`<dl class="dados-praticos">
        <div><dt>Onde</dt><dd>${ctx.consultasOnde}</dd></div>
        ${ctx.horario.length ? html`<div><dt>Horário</dt><dd>${ctx.horario.map((linha) => html`${linha}<br>`)}</dd></div>` : ''}
        ${ctx.linguas.outras.length ? html`<div><dt>Línguas</dt><dd>${ctx.linguas.texto}</dd></div>` : ''}
        ${ctx.clinica ? (ctx.dados.ers ? html`<div><dt>Registo na ERS</dt><dd>N.º ${ctx.dados.ers}</dd></div>` : '') : html`<div><dt>Cédula profissional</dt><dd>${ctx.profissao.ordem}, <span class="junto">n.º ${ctx.dados.cedula}</span></dd></div>`}
      </dl>`;

/**
 * A abertura que se pode desenhar com o que há: a escolhida (identidade.variantes.inicio), ou a mais parecida.
 * retrato precisa do retrato (numa clínica, "A equipa": de pelo menos uma fotografia na equipa); sala precisa de uma
 * fotografia do consultório; tipografico serve sempre.
 */
export function inicioPossivel(ctx) {
  const pedida = ctx.identidade.variantes.inicio;
  const temRetrato = ctx.clinica ? carasDaEquipa(ctx).length > 0 : Boolean(ctx.imagens.retrato);
  const temSala = ctx.imagens.galeria.length > 0;
  if (pedida === 'retrato') return temRetrato ? 'retrato' : temSala ? 'sala' : 'tipografico';
  if (pedida === 'sala') return temSala ? 'sala' : temRetrato ? 'retrato' : 'tipografico';
  return 'tipografico';
}

// "Adultos a partir dos 18 anos" passa a "adultos a partir dos 18 anos"; siglas como "PHDA" ficam como estão
const minuscula = (texto) => (texto.length > 1 && texto[1] === texto[1].toLowerCase() ? texto[0].toLowerCase() + texto.slice(1) : texto);
/** Para quem são as consultas, numa frase por baixo do título das áreas: «Acompanho adolescentes e adultos.» */
export const paraQuemEmTexto = (ctx) => (ctx.paraQuem.length ? `${ctx.clinica ? 'Acompanhamos' : 'Acompanho'} ${listaEmTexto(ctx.paraQuem)}.` : '');
export const listaEmTexto = (itens) => new Intl.ListFormat('pt-PT', { type: 'conjunction' }).format(itens.map(minuscula));

/** As colunas que fecham uma grelha de n cartões sem um sozinho na última linha (6: 3 e 3; 8: 4 e 4; 7: 4 e 3) */
export const colunasPara = (n) => (n <= 5 ? n : n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n % 5 === 0 ? 5 : 4);
// Com o texto de cada área, os cartões são mais largos: no máximo três colunas (quatro áreas ficam duas a duas)
export const colunasComTexto = (n) => (n <= 3 ? n : n === 4 ? 2 : 3);

/** O menu do cabeçalho: só as secções que existem. prefixo: a página inicial, nas páginas interiores */
export function menuHtml(ctx, prefixo = '') {
  const ligacoes = [
    ctx.areas.length && ['#ajuda', ctx.voz.ajuda],
    ctx.equipa.length && ['#equipa', 'A equipa'],
    ['#consultas', ctx.voz.sessoes],
    ctx.sobre.length && ['#sobre', ctx.voz.sobre],
    ctx.textos.length && ['#textos', 'Textos'],
    ['#contactos', 'Contactos'],
  ].filter(Boolean);
  return html`<nav class="topo__nav" aria-label="Principal">${ligacoes.map(([destino, texto]) => html`<a href="${prefixo}${destino}">${texto}</a>`)}</nav>`;
}

/** As perguntas frequentes, cada uma a abrir e a fechar (sem JavaScript) */
export const perguntasHtml = (perguntas) =>
  html`<div class="perguntas">${perguntas.map(({ pergunta, resposta }) => html`<details><summary>${pergunta}</summary><p>${resposta}</p></details>`)}</div>`;

/**
 * Numa clínica com horas de duas ou mais pessoas, «Com quem?» por cima das horas, igual em todas as famílias (o estilo
 * está em base.css). Vem escondido: o site.js mostra-o e filtra as horas; sem scripts, vêem-se as primeiras de todas.
 */
export const escolhaDeQuem = (ctx) =>
  ctx.escolhasDeQuem.length > 1
    ? html`<div class="com-quem" data-com-quem hidden><p class="com-quem__titulo" id="t-com-quem">Com quem?</p><div class="com-quem__opcoes" role="group" aria-labelledby="t-com-quem"><button type="button" aria-pressed="true" data-quem-escolha="">O mais cedo possível</button>${ctx.escolhasDeQuem.map(
        (pessoa) => html`<button type="button" aria-pressed="false" data-quem-escolha="${pessoa.id}">${pessoa.nome}</button>`,
      )}</div></div>`
    : '';

/**
 * Na equipa de uma clínica, em cada pessoa com horas livres: leva à secção dos horários, já com as horas dela (o site.js
 * escolhe-a no «Com quem?»). Sem scripts, leva à secção. O nome vai para os leitores de ecrã. O estilo está em base.css.
 */
export const ligacaoDasHoras = (ctx, membro) =>
  ctx.horarios.some((horario) => horario.quem === membro.id)
    ? html`<p class="ver-horas"><a href="#horarios" data-ver-horas="${membro.id}">Ver horas livres<span class="so-leitor"> de ${membro.nome}</span></a></p>`
    : '';

/** Os atributos de cada hora livre: quando é, de quem, o resumo para o pedido e, se só aparece ao escolher a pessoa, escondida */
export const atributosDaHora = (horario) =>
  atributos({ 'data-quando': horario.quando, 'data-quem': horario.quem, 'data-resumo': horario.resumo, hidden: horario.escondida });
