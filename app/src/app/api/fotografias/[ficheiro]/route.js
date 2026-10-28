import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { obterClientePorSlug } from '@/lib/bd';
import { FOTOGRAFIAS, PUBLICAR, TIPOS, dentroDe } from '@/lib/caminhos';
import { LARGURAS_WEBP, nomeWebp } from '@/lib/fotografias';
import { clienteDaSessao, eAdmin } from '@/lib/sessao';
import { naoEncontrado } from '@/lib/vistas';

const resposta = async (caminho, tipo) => {
  try {
    return new Response(await readFile(caminho), { headers: { 'content-type': tipo, 'cache-control': 'private, max-age=60' } });
  } catch {
    return null;
  }
};

// As fotografias de sites publicados (e do exemplo) são públicas. As outras só se veem com sessão no painel,
// ou na app "O meu consultório", pelo próprio cliente.
export async function GET(_pedido, { params }) {
  const { ficheiro } = await params;
  if (!/^[a-z0-9-]+-\d+\.(jpg|png|webp)$/.test(ficheiro)) return naoEncontrado();

  // As versões WebP (joana-silva-123-480.webp) da fotografia de um site publicado, para os fundadores na página principal.
  // Estão na pasta do site; um site publicado antes de haver WebP recebe a fotografia original.
  const versao = ficheiro.match(/^([a-z0-9-]+-\d+)-(\d+)\.webp$/);
  if (versao && LARGURAS_WEBP.includes(Number(versao[2]))) {
    const dono = obterClientePorSlug(versao[1].replace(/-\d+$/, ''));
    const foto = dono?.estado === 'publicado' ? dono.dados.fotografia : '';
    if (foto && nomeWebp(foto, Number(versao[2])) === ficheiro) {
      return (
        (await resposta(dentroDe(PUBLICAR, dono.slug, ficheiro), 'image/webp')) ??
        (await resposta(dentroDe(FOTOGRAFIAS, foto), TIPOS[path.extname(foto)])) ??
        naoEncontrado()
      );
    }
  }

  const dono = obterClientePorSlug(ficheiro.replace(/-\d+\.\w+$/, ''));
  const publica = dono && ['publicado', 'exemplo'].includes(dono.estado) && dono.dados.fotografia === ficheiro;
  const daSessao = !publica && (await clienteDaSessao())?.dados.fotografia === ficheiro;
  if (!publica && !daSessao && !(await eAdmin())) return naoEncontrado();

  return (await resposta(dentroDe(FOTOGRAFIAS, ficheiro), TIPOS[path.extname(ficheiro)])) ?? naoEncontrado();
}
