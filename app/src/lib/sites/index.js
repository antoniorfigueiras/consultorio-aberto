// O novo desenho dos sites dos clientes: famílias de desenho com uma identidade gerada para cada pessoa (ver o plano em
// README, "Sites dos clientes"). Todos os sites o usam: um sem dados.identidade válida recebe a da migração antes de chegar
// aqui (lib/sites/modelo.js, clienteComIdentidade).
import { corpoHtml } from './modelo';
import { contextoDoSite } from './contexto.js';
import { familiaDe } from './familias/index.js';
import { imagemHtml } from './familias/comuns.js';
import { html, cru } from './html.js';
import { normalizarIdentidade } from './identidade/index.js';
import { botao, documento } from './pagina.js';
import { paginaDaConsulta } from './marcado.js';
import { avisoDePrivacidade } from './privacidade.js';

/** Se a identidade guardada deste cliente serve (senão, lib/sites/modelo.js dá-lhe a da migração) */
export const usaNovoDesenho = (dados) => {
  const identidade = normalizarIdentidade(dados?.identidade, dados);
  return Boolean(identidade && familiaDe(identidade.familia));
};

/** As letras e licenças que o site publicado leva (só as da família; a de uma exclusiva de outra profissão é a que a substitui) */
export function ficheirosDoDesenho(dados) {
  const familia = familiaDe(normalizarIdentidade(dados.identidade, dados).familia);
  return { familia: familia.nome, letras: familia.letras, licencas: familia.licencas };
}

/** A página inicial, o aviso de privacidade e «A sua consulta» (marcado.html, para a confirmação da agenda) */
export function paginasClienteNovo(cliente, ligacoes) {
  const ctx = contextoDoSite(cliente, ligacoes);
  const familia = familiaDe(ctx.identidade.familia);
  return {
    index: documento(ctx, familia, familia.renderizar(ctx)),
    privacidade: documento(ctx, familia, avisoDePrivacidade(ctx), {
      titulo: `Aviso de privacidade · ${ctx.nome}`,
      descricao: `Como ${ctx.nome} trata os dados pessoais de quem visita o site e marca consultas.`,
      partilhaHtml: '<meta name="robots" content="noindex">',
      interior: true,
      classe: 'pagina-interior',
    }),
    // Só se faz quando se pede (ao publicar): as pré-visualizações não precisam dela
    get marcado() {
      return documento(ctx, familia, paginaDaConsulta(ctx), {
        titulo: `A sua consulta · ${ctx.nome}`,
        descricao: `A consulta marcada com ${ctx.nome}, para guardar no calendário.`,
        partilhaHtml: '<meta name="robots" content="noindex">',
        interior: true,
        classe: 'pagina-interior',
      });
    },
  };
}

/** A página de um texto (artigo), ou null se não existir */
export function paginaTextoNova(cliente, slug, ligacoes) {
  const ctx = contextoDoSite(cliente, ligacoes);
  const texto = ctx.textos.find((candidato) => candidato.slug === slug);
  if (!texto) return null;
  const familia = familiaDe(ctx.identidade.familia);
  const url = ligacoes.urlSite ? `${ligacoes.urlSite}textos/${texto.slug}.html` : '';
  const descricao = texto.resumo.slice(0, 160);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: texto.titulo,
    description: descricao,
    datePublished: texto.criadoEm,
    dateModified: texto.atualizadoEm,
    author: { '@type': 'Person', name: ctx.nome, jobTitle: ctx.titulo },
    ...(url ? { url } : {}),
  }).replace(/</g, '\\u003c');
  const autor = ctx.imagens.retrato
    ? imagemHtml({ ...ctx.imagens.retrato, alt: '' }, { tamanhos: '96px', largura: 160, altura: 200, classe: 'autor__foto' })
    : html`<span class="autor__monograma">${cru(ctx.identidade.monograma)}</span>`;
  const corpo = html`<article class="artigo-pagina" aria-labelledby="t-artigo"><div class="contentor estreito">
    <p class="artigo-pagina__data">${texto.data}</p>
    <h1 id="t-artigo">${texto.titulo}</h1>
    <div class="artigo-pagina__corpo">${cru(corpoHtml(texto.corpo))}</div>
  </div></article>
  <aside class="autor" aria-label="Quem escreve"><div class="contentor estreito autor__linha">${autor}<div>
    <p class="autor__nome">${ctx.nome}</p>
    <p class="autor__titulo">${ctx.titulo}</p>
    <p>${ctx.apresentacao}</p>
    <div class="botoes">${botao('botao--acento', ctx.botoes.principal)}</div>
  </div></div></aside>`;
  return documento(ctx, familia, corpo, {
    titulo: `${texto.titulo} · ${ctx.nome}`,
    descricao,
    partilhaHtml: url ? `<meta property="og:url" content="${url}">\n<link rel="canonical" href="${url}">` : '',
    jsonLd,
    tipoOg: 'article',
    scriptTexto: texto.slug,
    interior: true,
    classe: 'pagina-interior',
  });
}
