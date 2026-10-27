import { atualizarCliente } from '@/lib/bd';
import { republicarSePublicado } from '@/lib/publicar';
import { clienteDaSessao, naoAutorizado } from '@/lib/sessao';

const VAGAS = ['sim', 'poucas', 'nao'];
const REDE = ['sim', 'nao'];

// O cliente muda as vagas ou a rede na app "O meu consultório"
export async function PATCH(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const corpo = await pedido.json().catch(() => ({}));
  const dados = { ...cliente.dados };

  if (corpo.vagas !== undefined) {
    if (!VAGAS.includes(corpo.vagas)) return Response.json({ ok: false, erro: 'Opção de vagas inválida.' }, { status: 400 });
    if (corpo.vagas !== dados.vagas) {
      dados.vagas = corpo.vagas;
      dados.vagasAtualizadoEm = new Date().toISOString();
    }
  }
  if (corpo.rede !== undefined) {
    if (!REDE.includes(corpo.rede)) return Response.json({ ok: false, erro: 'Opção de rede inválida.' }, { status: 400 });
    dados.rede = corpo.rede;
  }
  if (corpo.diretorio !== undefined) {
    if (!REDE.includes(corpo.diretorio)) return Response.json({ ok: false, erro: 'Opção de diretório inválida.' }, { status: 400 });
    dados.diretorio = corpo.diretorio;
  }

  let atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados });

  try {
    atualizado = await republicarSePublicado(atualizado);
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }

  return Response.json({
    ok: true,
    vagas: atualizado.dados.vagas,
    rede: atualizado.dados.rede,
    diretorio: atualizado.dados.diretorio ?? 'sim',
    vagasAtualizadoEm: atualizado.dados.vagasAtualizadoEm ?? '',
  });
}
