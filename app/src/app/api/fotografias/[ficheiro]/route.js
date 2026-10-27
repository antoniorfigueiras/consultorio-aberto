import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { obterClientePorSlug } from '@/lib/bd';
import { FOTOGRAFIAS, TIPOS, dentroDe } from '@/lib/caminhos';
import { clienteDaSessao, eAdmin } from '@/lib/sessao';
import { naoEncontrado } from '@/lib/vistas';

// As fotografias de sites publicados (e do exemplo) são públicas. As outras só se veem com sessão no painel,
// ou na app "O meu consultório", pelo próprio cliente.
export async function GET(_pedido, { params }) {
  const { ficheiro } = await params;
  if (!/^[a-z0-9-]+-\d+\.(jpg|png|webp)$/.test(ficheiro)) return naoEncontrado();

  const dono = obterClientePorSlug(ficheiro.replace(/-\d+\.\w+$/, ''));
  const publica = dono && ['publicado', 'exemplo'].includes(dono.estado) && dono.dados.fotografia === ficheiro;
  const daSessao = !publica && (await clienteDaSessao())?.dados.fotografia === ficheiro;
  if (!publica && !daSessao && !(await eAdmin())) return naoEncontrado();

  const caminho = dentroDe(FOTOGRAFIAS, ficheiro);
  try {
    return new Response(await readFile(caminho), {
      headers: { 'content-type': TIPOS[path.extname(ficheiro)], 'cache-control': 'private, max-age=60' },
    });
  } catch {
    return naoEncontrado();
  }
}
