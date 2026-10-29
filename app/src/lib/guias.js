import { urlPublico } from './caminhos';
import { preLancamento } from './lancamento';
import { dataPorExtenso, escapar, ler, paginaPrincipal } from './modelo';
import { scriptOrigem } from './origens';

// Os guias para psicólogos (/guias): textos para quem pesquisa no Google, com o que publicamos no Instagram.
// A lista, os títulos e as descrições estão em modelos/guias/guias.json; o texto de cada guia, em modelos/guias/<endereço>.html.

export const listaDeGuias = () => JSON.parse(ler('guias/guias.json'));
export const guiaPorEndereco = (endereco) => listaDeGuias().find((guia) => guia.slug === endereco) ?? null;

const itemDaLista = (guia) =>
  `<li><a href="/guias/${escapar(guia.slug)}"><strong>${escapar(guia.titulo)}</strong><span>${escapar(guia.descricao)}</span></a></li>`;

const script = (de) => `<script>\n${scriptOrigem({ pagina: 'guias', de })}</script>`;

/** A lista dos guias. origem: o endereço da app, para o endereço canónico; de: a origem da visita (lib/origens.js). */
export const paginaDosGuias = ({ origem, de }) =>
  paginaPrincipal('guias', { canonico: `${urlPublico() || origem}/guias`, listaHtml: listaDeGuias().map(itemDaLista).join(''), scriptOrigem: script(de) });

/** Um guia, com o pedido do fim (a lista de lançamento antes de abrir, o /comecar depois) e os outros guias. */
export function paginaDoGuia(guia, { origem, de }) {
  const canonico = `${urlPublico() || origem}/guias/${guia.slug}`;
  const antesDeAbrir = preLancamento();
  return paginaPrincipal('guia', {
    titulo: guia.titulo,
    descricao: guia.descricao,
    canonico,
    atualizado: dataPorExtenso(`${guia.atualizado}T12:00:00Z`),
    corpo: ler(`guias/${guia.slug}.html`),
    chamadaTitulo: antesDeAbrir ? 'Abrimos em breve' : 'O teu site em 48 horas',
    chamadaTexto: antesDeAbrir
      ? 'Sites para psicólogos, com as vagas sempre certas e feitos para as regras da profissão. Deixa o teu email e avisamos-te no dia em que abrirmos.'
      : 'Sites para psicólogos, com as vagas sempre certas e feitos para as regras da profissão. Só pagas se aprovares o site.',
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
