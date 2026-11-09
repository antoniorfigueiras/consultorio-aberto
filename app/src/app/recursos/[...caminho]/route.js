import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { MODELOS, TIPOS, dentroDe } from '@/lib/base/caminhos';
import { naoEncontrado } from '@/lib/base/vistas';

// Ficheiros dos modelos que o browser pode pedir: tudo em partilhado/ (dos scripts, só o do menu), de principal/ o CSS (o da página e o do pré-lançamento) e
// as imagens dos exemplos (scripts/exemplos.cjs), de imprimir/ só o CSS, e do novo desenho (sites/) só o CSS e as letras
// (os glifos e as licenças ficam de fora)
const DO_NOVO_DESENHO = /^(base\.css|familias\/[a-z]+\.css|letras\/[a-z0-9-]+\.woff2)$/;
const PERMITIDOS = {
  partilhado: null,
  sites: (caminho) => DO_NOVO_DESENHO.test(caminho),
  principal: (caminho) => ['estilos.css', 'pre-lancamento.css'].includes(caminho) || /^exemplos\/[a-z-]+\.webp$/.test(caminho),
  imprimir: ['imprimir.css'],
};

export async function GET(_pedido, { params }) {
  const { caminho } = await params;
  const [pasta, ...resto] = caminho;
  if (!Object.hasOwn(PERMITIDOS, pasta)) return naoEncontrado();
  const permitido = PERMITIDOS[pasta];
  if (typeof permitido === 'function' ? !permitido(resto.join('/')) : permitido && !permitido.includes(resto.join('/'))) return naoEncontrado();

  const ficheiro = dentroDe(path.join(MODELOS, pasta), ...resto);
  // O único script servido daqui: o do menu do cabeçalho comum (lib/publico/cabecalho.js). TIPOS não tem .js de propósito.
  const doMenu = pasta === 'partilhado' && resto.join('/') === 'cabecalho.js';
  const tipo = ficheiro && (doMenu ? 'text/javascript; charset=utf-8' : TIPOS[path.extname(ficheiro).toLowerCase()]);
  if (!tipo || tipo.startsWith('text/html')) return naoEncontrado();

  try {
    return new Response(await readFile(ficheiro), {
      headers: { 'content-type': tipo, 'cache-control': 'public, max-age=300' },
    });
  } catch {
    return naoEncontrado();
  }
}
