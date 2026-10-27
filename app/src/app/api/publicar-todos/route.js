import { publicarTodos } from '@/lib/publicar';
import { eAdmin, naoAutorizado } from '@/lib/sessao';

// Volta a gerar todos os sites publicados (botão no painel)
export async function POST() {
  if (!(await eAdmin())) return naoAutorizado();
  return Response.json({ ok: true, ...(await publicarTodos()) });
}
