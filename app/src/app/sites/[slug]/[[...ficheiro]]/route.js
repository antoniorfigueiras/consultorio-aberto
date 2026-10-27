import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { PUBLICAR, TIPOS, dentroDe } from '@/lib/caminhos';
import { naoEncontrado } from '@/lib/vistas';

// Mostra os sites publicados (os ficheiros em publicar/clientes), tal como vão ficar no alojamento
export async function GET(pedido, { params }) {
  const { slug, ficheiro = [] } = await params;
  const url = new URL(pedido.url);

  // Os sites usam caminhos relativos: sem a barra no fim, o CSS não carrega
  if (!ficheiro.length && !url.pathname.endsWith('/')) {
    return Response.redirect(new URL(`${url.pathname}/`, url), 308);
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
