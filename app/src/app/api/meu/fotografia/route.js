import { after } from 'next/server';
import { atualizarCliente } from '@/lib/base/bd';
import { guardarFotografia, lerFotografia, temFicheiro } from '@/lib/imagens/fotografias';
import { avisarAlteracao } from '@/lib/base/notificacoes';
import { republicarSePublicado } from '@/lib/sites/publicar';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// O cliente troca a fotografia na app "O meu consultório"
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  // Numa clínica não há retrato: as fotografias são as de cada pessoa da equipa e as do espaço (lib/sites/familias/comuns.js)
  if (cliente.dados.tipo === 'clinica') return Response.json({ ok: false, erro: 'Numa clínica, as fotografias são as de cada pessoa da equipa e as da clínica.' }, { status: 400 });

  const formulario = await pedido.formData().catch(() => null);
  const ficheiro = formulario?.get('fotografia');
  if (!temFicheiro(ficheiro)) return Response.json({ ok: false, erro: 'Escolhe uma fotografia.' }, { status: 400 });

  const fotografia = await lerFotografia(ficheiro);
  if (fotografia.erro) return Response.json({ ok: false, erro: fotografia.erro }, { status: 400 });

  const nome = await guardarFotografia(cliente.slug, fotografia);
  let atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, fotografia: nome } });
  after(() => avisarAlteracao(atualizado, 'Trocou a fotografia.'));

  try {
    atualizado = await republicarSePublicado(atualizado);
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardada, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }
  return Response.json({ ok: true, fotografia: nome });
}
