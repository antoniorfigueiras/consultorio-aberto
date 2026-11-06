import { apagarDocumentoEditado, guardarDocumentoEditado } from '@/lib/base/bd';
import { TAMANHO_MAXIMO, limparDocumento } from '@/lib/documentos/documentos';
import { membroDosDocumentos, pecaEditavel } from '@/lib/documentos/imprimir';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// O cliente muda um documento na app (a barra de formatação, modelos/imprimir/editor.js): a versão dele fica guardada,
// limpa de tudo o que um documento não pode ter (lib/documentos/documentos.js). Numa clínica, uma por psicólogo da equipa.
// PUT guarda (POST também, para o que o browser manda ao sair da página); DELETE apaga e volta ao modelo.

export async function PUT(pedido, { params }) {
  const { peca } = await params;
  if (!pecaEditavel(peca)) return Response.json({ ok: false, erro: 'Documento desconhecido.' }, { status: 404 });
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const corpo = await pedido.json().catch(() => null);
  const html = limparDocumento(String(corpo?.html ?? ''));
  if (!html.trim() || html.length > TAMANHO_MAXIMO) return Response.json({ ok: false, erro: 'O documento está vazio ou é grande demais.' }, { status: 400 });
  guardarDocumentoEditado(cliente.id, peca, membroDosDocumentos(cliente, corpo?.membro), html);
  return Response.json({ ok: true });
}

export const POST = PUT;

export async function DELETE(pedido, { params }) {
  const { peca } = await params;
  if (!pecaEditavel(peca)) return Response.json({ ok: false, erro: 'Documento desconhecido.' }, { status: 404 });
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  apagarDocumentoEditado(cliente.id, peca, membroDosDocumentos(cliente, corpo?.membro));
  return Response.json({ ok: true });
}
