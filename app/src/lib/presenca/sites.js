import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { obterClientePorSlug } from '../base/bd';
import { PUBLICAR, TIPOS, dentroDe, urlPublico } from '../base/caminhos';
import { naoEncontrado, redirecionar } from '../base/vistas';

// Em produção, um site com domínio próprio vive lá: os endereços daqui levam ao domínio, com o mesmo caminho.
// O redirecionamento é temporário, para o caso de o domínio mudar. Devolve null se o cliente não tiver domínio.
export function paraODominio(slug, ficheiro, pesquisa = '') {
  const cliente = urlPublico() ? obterClientePorSlug(slug) : null;
  if (cliente?.estado !== 'publicado' || !cliente.dados.dominio) return null;
  return redirecionar(`https://${cliente.dados.dominio}/${ficheiro.map(encodeURIComponent).join('/')}${pesquisa}`, 302);
}

/**
 * Mostra um site publicado (os ficheiros em publicar/clientes/<endereço>), tal como vai ficar no alojamento.
 * ficheiro: o caminho dentro do site, em partes ([] para a página inicial).
 */
export async function servirSite(pedido, slug, ficheiro = []) {
  const url = new URL(pedido.url);
  const dominio = paraODominio(slug, ficheiro, url.search);
  if (dominio) return dominio;

  // Os sites usam caminhos relativos: sem a barra no fim, o CSS não carrega
  if (!ficheiro.length && !url.pathname.endsWith('/')) {
    return redirecionar(`${url.pathname}/${url.search}`, 308);
  }

  const pasta = dentroDe(PUBLICAR, slug);
  const alvo = pasta && dentroDe(pasta, ...(ficheiro.length ? ficheiro : ['index.html']));
  const tipo = alvo && TIPOS[path.extname(alvo).toLowerCase()];
  if (!tipo) return naoEncontrado();

  try {
    return new Response(await readFile(alvo), { headers: { 'content-type': tipo, 'cache-control': 'no-cache' } });
  } catch {
    return naoEncontrado();
  }
}
