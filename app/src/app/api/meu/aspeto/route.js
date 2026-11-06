import { after } from 'next/server';
import { guardarIdentidade, previaComIdentidade } from '@/lib/sites/aspetoDoSite';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { respostaHtml } from '@/lib/sites/modelo';
import { avisarAlteracao } from '@/lib/base/notificacoes';
import { republicarSePublicado } from '@/lib/sites/publicar';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// Na app, o aspeto do site (lib/sites/aspetoDoSite.js): POST { identidade } devolve a pré-visualização, sem guardar; PUT
// { identidade } guarda-a, publica o site e avisa-te
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  // Cada mudança pede uma (com uma pausa): 300 em 10 minutos dão para experimentar à vontade
  const espera = excedeLimite('previa-aspeto', pedido, 300, 10 * 60);
  if (espera) return demasiadosPedidos(espera);
  const corpo = await pedido.json().catch(() => null);
  const html = previaComIdentidade(cliente, corpo?.identidade);
  return html ? respostaHtml(html) : new Response('Aspeto inválido', { status: 400 });
}

export async function PUT(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  const { dados, erro } = guardarIdentidade(cliente, corpo?.identidade);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  await republicarSePublicado({ ...cliente, dados });
  after(() => avisarAlteracao({ ...cliente, dados }, 'O aspeto do site'));
  return Response.json({ ok: true, identidade: dados.identidade, anteriores: dados.identidadesAnteriores });
}
