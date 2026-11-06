import { guardarMetasDoMes } from '@/lib/base/bd';
import { normalizarMetas } from '@/lib/numeros/metas';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// As metas de um mês, marcadas no painel (/painel/metas): { mes: 'AAAA-MM', alvos: { indicador: '12' } }.
// Em branco, a meta volta a ser a sugerida pelo plano; 0, o mês fica sem essa meta.
export async function PUT(pedido) {
  if (!(await eAdmin())) return naoAutorizado();
  const resultado = normalizarMetas(await pedido.json().catch(() => null));
  if (resultado.erros) return Response.json({ ok: false, erro: 'Há metas por corrigir.', erros: resultado.erros }, { status: 400 });
  guardarMetasDoMes(resultado.mes, resultado.alvos);
  return Response.json({ ok: true });
}
