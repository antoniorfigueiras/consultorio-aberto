import { after } from 'next/server';
import { desistirDoDominio, pedirDominio } from '@/lib/presenca/dominiosPedidos';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { notificarAdmin } from '@/lib/base/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// Na app: o cliente pede o domínio tratado por nós (lib/presenca/dominiosPedidos.js), ou desiste enquanto não está registado
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const espera = excedeLimite('pedir-dominio', pedido, 20, 60 * 60);
  if (espera) return demasiadosPedidos(espera);

  const corpo = await pedido.json().catch(() => ({}));
  const { dados, erro } = await pedirDominio(cliente, corpo?.dominio);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  after(() =>
    notificarAdmin({
      titulo: 'Domínio por registar',
      texto: `${dados.nome} pediu ${dados.dominioPorNos.dominio}`,
      url: `/painel/${cliente.id}`,
      tag: `dominio-${cliente.id}`,
    }),
  );
  return Response.json({ ok: true, dominioPorNos: dados.dominioPorNos });
}

export async function DELETE() {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const { erro } = desistirDoDominio(cliente);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  return Response.json({ ok: true, dominioPorNos: null });
}
