import { faltaLegal, listaDoQueFalta } from '@/lib/aprovacao';
import { marcarPublicado, obterCliente } from '@/lib/bd';
import { publicarCliente } from '@/lib/publicar';
import { eAdmin, naoAutorizado } from '@/lib/sessao';

// Gera o site estático do cliente em publicar/clientes/<slug>
export async function POST(_pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 });

  try {
    await publicarCliente(cliente);
  } catch (erro) {
    return Response.json({ ok: false, erro: `Não foi possível publicar: ${erro.message}` }, { status: 500 });
  }

  const publicado = marcarPublicado(cliente.id);
  return Response.json({ ok: true, cliente: publicado, endereco: `/${publicado.slug}/`, aviso: avisoLegal(publicado.dados) });
}

// A lei obriga a mostrar no site o registo na ERS, o NIF e a morada onde o profissional está estabelecido
// (ver pesquisa/06-revisao-juridica.md). O site publica-se na mesma, para não bloquear uma correção urgente, mas fica o aviso.
function avisoLegal(dados) {
  const falta = faltaLegal(dados);
  if (!falta.length) return '';
  const pronome = falta.length > 1 ? 'os' : falta[0].artigo;
  return `Falta ${listaDoQueFalta(falta)}: a lei obriga a mostrá-l${pronome} no site. Pede-${pronome} ao cliente e publica outra vez.`;
}
