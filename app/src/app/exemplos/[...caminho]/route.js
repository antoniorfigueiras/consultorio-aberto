import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { TIPOS } from '@/lib/base/caminhos';
import { clienteDeExemploNovo, imagemDeExemplo } from '@/lib/sites/exemplos';
import { comFaixaDeExemplo } from '@/lib/sites/exemplo';
import { paginaTexto, paginasCliente, respostaHtml } from '@/lib/sites/modelo';
import { ligacoesServidor, naoEncontrado } from '@/lib/base/vistas';
import { ePagina, paginaNaoEncontrada } from '@/lib/publico/naoEncontrada';

export const dynamic = 'force-dynamic';

// Os sites de exemplo do novo desenho (lib/sites/exemplos.js): /exemplos/<nome>, a privacidade, os textos e as imagens
export async function GET(_pedido, { params }) {
  const [nome, ...resto] = (await params).caminho;
  const cliente = clienteDeExemploNovo(nome);
  if (!cliente) return ePagina(resto) ? paginaNaoEncontrada() : naoEncontrado();
  const base = `/exemplos/${nome}`;
  const ligacoes = { ...ligacoesServidor(base), raizFotografia: `${base}/imagens/` };

  if (!resto.length) return respostaHtml(comFaixaDeExemplo(paginasCliente(cliente, ligacoes).index));
  if (resto.length === 1 && resto[0] === 'privacidade') return respostaHtml(comFaixaDeExemplo(paginasCliente(cliente, ligacoes).privacidade));
  if (resto.length === 2 && resto[0] === 'textos') {
    const html = paginaTexto(cliente, resto[1].replace(/\.html$/, ''), { ...ligacoes, raizTextos: `${base}/textos/` });
    return html ? respostaHtml(comFaixaDeExemplo(html)) : naoEncontrado();
  }
  if (resto.length === 2 && resto[0] === 'imagens') {
    const ficheiro = imagemDeExemplo(cliente, resto[1]);
    if (!ficheiro) return naoEncontrado();
    try {
      return new Response(await readFile(ficheiro), {
        // As fotografias dos exemplos (de modelos) também não entram nas imagens do Google
        headers: { 'content-type': TIPOS[path.extname(ficheiro).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'public, max-age=3600', 'x-robots-tag': 'noindex' },
      });
    } catch {
      return naoEncontrado();
    }
  }
  return naoEncontrado();
}
