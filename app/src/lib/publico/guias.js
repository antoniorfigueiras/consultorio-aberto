import { urlPublico } from '../base/caminhos';
import { preLancamento } from './lancamento';
import { dataPorExtenso, escapar, ler, paginaPrincipal } from '../sites/modelo';
import { scriptOrigem } from '../numeros/origens';
import { formularioDoCurso } from './cursoEmail';

// Os guias para profissionais de saúde (/guias): textos para quem pesquisa no Google, com o que publicamos no Instagram.
// A lista, os títulos, para quem é cada um e as descrições estão em modelos/guias/guias.json; o texto de cada guia, em modelos/guias/<endereço>.html.

// Antes de abrir, só para psicólogos (pesquisa/17): os guias para «profissionais de saúde» passam a ser para psicólogos,
// e a frase e a secção das outras profissões saem (outrasProfissoes, em guias.json, e o que está entre
// <!-- outras-profissoes --> e <!-- /outras-profissoes --> no texto do guia)
export const listaDeGuias = () =>
  JSON.parse(ler('guias/guias.json')).map(({ outrasProfissoes, ...guia }) =>
    preLancamento() ? { ...guia, para: 'psicólogos' } : { ...guia, descricao: outrasProfissoes ? `${guia.descricao} ${outrasProfissoes}` : guia.descricao },
  );
const semOutrasProfissoes = (html) => (preLancamento() ? html.replace(/<!-- outras-profissoes[\s\S]*?<!-- \/outras-profissoes -->\n?/g, '') : html);
export const guiaPorEndereco = (endereco) => listaDeGuias().find((guia) => guia.slug === endereco) ?? null;

const itemDaLista = (guia) =>
  `<li><a href="/guias/${escapar(guia.slug)}"><strong>${escapar(guia.titulo)}</strong><span>${escapar(guia.descricao)}</span></a></li>`;

const script = (de) => `<script>\n${scriptOrigem({ pagina: 'guias', de })}</script>`;

// Os títulos de cada guia ganham um id e data-seccao: o menu do cabeçalho (lib/publico/cabecalho.js) mostra-os como as secções
// da página, para saltar para a parte que interessa
const enderecoDoTitulo = (titulo) =>
  titulo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const comSeccoes = (html) => html.replace(/<h2>([^<]+)<\/h2>/g, (_, titulo) => `<h2 id="${enderecoDoTitulo(titulo)}" data-seccao="${titulo}">${titulo}</h2>`);

/** A lista dos guias. origem: o endereço da app, para o endereço canónico; de: a origem da visita (lib/numeros/origens.js). */
export const paginaDosGuias = ({ origem, de }) =>
  paginaPrincipal('guias', { canonico: `${urlPublico() || origem}/guias`, listaHtml: listaDeGuias().map(itemDaLista).join(''), scriptOrigem: script(de) });

/** Um guia, com o pedido do fim (a lista de lançamento antes de abrir, o /comecar depois) e os outros guias. */
export function paginaDoGuia(guia, { origem, de }) {
  const canonico = `${urlPublico() || origem}/guias/${guia.slug}`;
  const antesDeAbrir = preLancamento();
  return paginaPrincipal('guia', {
    titulo: guia.titulo,
    para: guia.para,
    descricao: guia.descricao,
    canonico,
    atualizado: dataPorExtenso(`${guia.atualizado}T12:00:00Z`),
    // O formulário do guia por email, no sítio de <!-- curso-por-email --> (só no guia «Abrir consultório»)
    corpo: comSeccoes(semOutrasProfissoes(ler(`guias/${guia.slug}.html`))).replace('<!-- curso-por-email -->', formularioDoCurso(de)),
    chamadaTitulo: antesDeAbrir ? 'Abrimos em breve' : 'O teu site em 3 dias úteis',
    chamadaTexto: antesDeAbrir
      ? 'Sites para psicólogos, com as vagas sempre certas e feitos para as regras da Ordem. Deixa o teu email e avisamos-te no dia em que abrirmos.'
      : 'Sites para psicólogos, nutricionistas, fisioterapeutas e terapeutas da fala, com as vagas sempre certas e feitos para as regras de cada profissão. Vês o site pronto antes de pagar.',
    chamadaLigacao: antesDeAbrir ? '/#lista' : '/comecar',
    chamadaBotao: antesDeAbrir ? 'Avisa-me no lançamento' : 'Vê o teu site em 3 minutos',
    outrosHtml: listaDeGuias()
      .filter((outro) => outro.slug !== guia.slug)
      .map(itemDaLista)
      .join(''),
    // Para o Google saber que é um artigo, de quando, e em que língua
    dadosEstruturados: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guia.titulo,
      description: guia.descricao,
      dateModified: guia.atualizado,
      inLanguage: 'pt-PT',
      mainEntityOfPage: canonico,
      author: { '@type': 'Organization', name: 'Consultório Aberto' },
    }).replace(/</g, '\\u003c'),
    scriptOrigem: script(de),
  });
}
