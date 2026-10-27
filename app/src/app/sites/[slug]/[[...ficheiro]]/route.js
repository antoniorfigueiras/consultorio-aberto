import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { obterClientePorSlug } from '@/lib/bd';
import { PUBLICAR, TIPOS, dentroDe, urlPublico } from '@/lib/caminhos';
import { naoEncontrado, redirecionar } from '@/lib/vistas';

// Mostra os sites publicados (os ficheiros em publicar/clientes), tal como vão ficar no alojamento
export async function GET(pedido, { params }) {
  const { slug, ficheiro = [] } = await params;
  const url = new URL(pedido.url);

  // Em produção, um site com domínio próprio vive lá. Os cartões e cartazes impressos antes, com o QR para /sites/,
  // continuam a funcionar: levam ao domínio. O redirecionamento é temporário, para o caso de o domínio mudar.
  const cliente = urlPublico() ? obterClientePorSlug(slug) : null;
  if (cliente?.estado === 'publicado' && cliente.dados.dominio) {
    return redirecionar(`https://${cliente.dados.dominio}/${ficheiro.map(encodeURIComponent).join('/')}`, 302);
  }

  // Os sites usam caminhos relativos: sem a barra no fim, o CSS não carrega
  if (!ficheiro.length && !url.pathname.endsWith('/')) {
    return redirecionar(`${url.pathname}/`, 308);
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
