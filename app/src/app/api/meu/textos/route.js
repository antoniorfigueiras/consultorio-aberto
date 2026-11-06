import { randomBytes } from 'node:crypto';
import { after } from 'next/server';
import { avisarAlteracao } from '@/lib/base/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';
import { MAXIMO_TEXTOS, normalizarTexto, slugDoTitulo } from '@/lib/textos/textos';
import { guardarTextos } from '@/lib/textos/textosDoCliente';

// O cliente escreve um texto novo na app. Fica logo no site, se estiver publicado, e tu recebes um aviso para o leres.
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();

  const { titulo, corpo, erros } = normalizarTexto(await pedido.json().catch(() => null));
  if (Object.keys(erros).length) return Response.json({ ok: false, erro: 'Há campos por corrigir.', erros }, { status: 400 });

  const textos = cliente.dados.textos ?? [];
  if (textos.length >= MAXIMO_TEXTOS) return Response.json({ ok: false, erro: `Já tens ${MAXIMO_TEXTOS} textos. Apaga um antes de escrever outro.` }, { status: 400 });

  const agora = new Date().toISOString();
  const texto = { id: randomBytes(5).toString('hex'), slug: slugDoTitulo(titulo, textos.map((outro) => outro.slug)), titulo, corpo, criadoEm: agora, atualizadoEm: agora };

  let atualizado;
  try {
    atualizado = await guardarTextos(cliente, [...textos, texto]);
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }
  after(() => avisarAlteracao(atualizado, `Escreveu um texto: «${titulo}».`));
  return Response.json({ ok: true, texto });
}
