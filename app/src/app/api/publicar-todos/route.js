import { publicarTodos } from '@/lib/sites/publicar';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// Volta a gerar todos os sites publicados (botão no painel)
export async function POST() {
  if (!(await eAdmin())) return naoAutorizado();
  return Response.json({ ok: true, ...(await publicarTodos()) });
}
