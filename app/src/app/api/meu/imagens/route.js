import { after } from 'next/server';
import { juntarImagem, porEmPrimeiro, tirarImagem, TIPOS_DE_IMAGEM } from '@/lib/imagens/imagens';
import { avisarAlteracao } from '@/lib/base/notificacoes';
import { republicarSePublicado } from '@/lib/sites/publicar';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// O cliente muda o logótipo e as fotografias do consultório na app "O meu consultório". O site atualiza-se logo.

const NOMES = { logotipo: 'o logótipo', galeria: 'as fotografias do consultório', equipa: 'uma fotografia da equipa' };

async function terminar(atualizado, oQueMudou) {
  after(() => avisarAlteracao(atualizado, oQueMudou));
  try {
    return Response.json({ ok: true, cliente: await republicarSePublicado(atualizado) });
  } catch {
    return Response.json({ ok: false, erro: 'Ficou guardado, mas o site não foi atualizado. Avisa-nos.' }, { status: 500 });
  }
}

// Juntar: formulário com tipo (logotipo ou galeria) e ficheiro
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const formulario = await pedido.formData().catch(() => null);
  const tipo = String(formulario?.get('tipo') ?? '');
  const resultado = await juntarImagem(cliente, tipo, formulario?.get('ficheiro'), String(formulario?.get('membro') ?? ''));
  if (resultado.erro) return Response.json({ ok: false, erro: resultado.erro }, { status: 400 });
  return terminar(resultado.cliente, `Mudou ${NOMES[tipo]}.`);
}

// Tirar: { tipo, nome }
export async function DELETE(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const { tipo, nome } = await pedido.json().catch(() => ({}));
  if (!TIPOS_DE_IMAGEM.includes(tipo)) return Response.json({ ok: false, erro: 'Tipo de imagem desconhecido.' }, { status: 400 });
  return terminar(tirarImagem(cliente, tipo, String(nome ?? '')), `Mudou ${NOMES[tipo]}.`);
}

// Pôr uma fotografia do consultório em primeiro: { nome }
export async function PATCH(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const { nome } = await pedido.json().catch(() => ({}));
  return terminar(porEmPrimeiro(cliente, String(nome ?? '')), 'Mudou a ordem das fotografias do consultório.');
}
