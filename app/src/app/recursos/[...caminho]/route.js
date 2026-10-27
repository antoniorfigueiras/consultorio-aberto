import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { MODELOS, TIPOS, dentroDe } from '@/lib/caminhos';
import { naoEncontrado } from '@/lib/vistas';

// Ficheiros dos modelos que o browser pode pedir: tudo em partilhado/ e só o CSS de site/, principal/ e imprimir/
const PERMITIDOS = {
  partilhado: null,
  site: ['estilos.css'],
  principal: ['estilos.css'],
  imprimir: ['imprimir.css'],
};

export async function GET(_pedido, { params }) {
  const { caminho } = await params;
  const [pasta, ...resto] = caminho;
  if (!Object.hasOwn(PERMITIDOS, pasta)) return naoEncontrado();
  if (PERMITIDOS[pasta] && !PERMITIDOS[pasta].includes(resto.join('/'))) return naoEncontrado();

  const ficheiro = dentroDe(path.join(MODELOS, pasta), ...resto);
  const tipo = ficheiro && TIPOS[path.extname(ficheiro).toLowerCase()];
  if (!tipo || tipo.startsWith('text/html')) return naoEncontrado();

  try {
    return new Response(await readFile(ficheiro), {
      headers: { 'content-type': tipo, 'cache-control': 'public, max-age=300' },
    });
  } catch {
    return naoEncontrado();
  }
}
