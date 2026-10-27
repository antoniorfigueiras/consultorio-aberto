import { after } from 'next/server';
import { atualizarCliente } from '@/lib/bd';
import { CAMPOS, NOMES_CLIENTE, normalizar } from '@/lib/campos';
import { avisarAlteracao } from '@/lib/notificacoes';
import { republicarSePublicado } from '@/lib/publicar';
import { clienteDaSessao, naoAutorizado } from '@/lib/sessao';

// Um campo nunca preenchido (undefined) e um campo vazio ('' ou []) contam como iguais
const valorComparavel = (valor) => JSON.stringify(valor == null || (Array.isArray(valor) && !valor.length) ? '' : valor);

// O cliente muda os textos do site na app "O meu consultório". Só os campos de NOMES_CLIENTE: o nome, o título e a cédula passam por ti.
export async function PUT(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const corpo = await pedido.json().catch(() => null);
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return Response.json({ ok: false, erro: 'Pedido inválido.' }, { status: 400 });

  const { dados, erros } = normalizar(corpo, NOMES_CLIENTE);
  if (Object.keys(erros).length) return Response.json({ ok: false, erro: 'Há campos por corrigir.', erros }, { status: 400 });

  const mudados = NOMES_CLIENTE.filter((nome) => valorComparavel(dados[nome]) !== valorComparavel(cliente.dados[nome]));
  if (!mudados.length) return Response.json({ ok: true, dados });

  let atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, ...dados } });
  after(() => avisarAlteracao(atualizado, `Mudou: ${mudados.map((nome) => CAMPOS[nome].rotulo).join(', ')}.`));

  try {
    atualizado = await republicarSePublicado(atualizado);
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }
  return Response.json({ ok: true, dados });
}
