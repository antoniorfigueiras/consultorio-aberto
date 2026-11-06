import { after } from 'next/server';
import { avisarAlteracao } from '@/lib/base/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';
import { normalizarTexto } from '@/lib/textos/textos';
import { guardarTextos } from '@/lib/textos/textosDoCliente';

const naoExiste = () => Response.json({ ok: false, erro: 'Este texto já não existe.' }, { status: 404 });
const naoAtualizado = () => Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });

// Mudar um texto. O endereço da página (slug) não muda, para os links já partilhados continuarem a funcionar.
export async function PUT(pedido, { params }) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const { id } = await params;
  const textos = cliente.dados.textos ?? [];
  const atual = textos.find((texto) => texto.id === id);
  if (!atual) return naoExiste();

  const { titulo, corpo, erros } = normalizarTexto(await pedido.json().catch(() => null));
  if (Object.keys(erros).length) return Response.json({ ok: false, erro: 'Há campos por corrigir.', erros }, { status: 400 });
  if (titulo === atual.titulo && corpo === atual.corpo) return Response.json({ ok: true, texto: atual });

  const texto = { ...atual, titulo, corpo, atualizadoEm: new Date().toISOString() };
  let atualizado;
  try {
    atualizado = await guardarTextos(cliente, textos.map((outro) => (outro.id === id ? texto : outro)));
  } catch {
    return naoAtualizado();
  }
  after(() => avisarAlteracao(atualizado, `Mudou o texto «${titulo}».`));
  return Response.json({ ok: true, texto });
}

export async function DELETE(_pedido, { params }) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const { id } = await params;
  const textos = cliente.dados.textos ?? [];
  if (!textos.some((texto) => texto.id === id)) return naoExiste();

  try {
    await guardarTextos(cliente, textos.filter((texto) => texto.id !== id));
  } catch {
    return naoAtualizado();
  }
  return Response.json({ ok: true });
}
