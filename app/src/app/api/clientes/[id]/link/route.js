import { randomBytes } from 'node:crypto';
import { definirToken, novaVersaoDasSessoes, obterCliente } from '@/lib/base/bd';
import { urlPublico } from '@/lib/base/caminhos';
import { eAdmin, hashToken, naoAutorizado } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

// Cria o link de acesso do cliente à app "O meu consultório". Vale 7 dias e uma vez (lib/acesso/acesso.js). Um link novo
// desativa o anterior e termina as sessões abertas.
export async function POST(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

  const token = randomBytes(24).toString('base64url');
  definirToken(cliente.id, hashToken(token));
  novaVersaoDasSessoes(cliente.id);

  const origem = urlPublico() || (await origemDoPedido());
  return Response.json({ ok: true, link: `${origem}/meu/entrar?t=${token}` });
}
