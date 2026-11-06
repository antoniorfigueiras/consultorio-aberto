import { atualizarCliente } from '@/lib/base/bd';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';
import { colegaParaAApp, indicadosDe, procurarColegas, validarIndicados } from '@/lib/publico/rede';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// Na app, os colegas que o cliente indica quando está sem vagas (lib/publico/rede.js): GET ?q=<nome> procura colegas da rede, da
// mesma profissão; PUT { colegasIndicados: [ids] } guarda a escolha. A página da rede é calculada a cada visita, por
// isso não há nada a publicar.
export async function GET(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  // Cada letra pergunta (com uma pausa): 120 em 10 minutos chegam para procurar com calma
  const espera = excedeLimite('procurar-colegas', pedido, 120, 10 * 60);
  if (espera) return demasiadosPedidos(espera);
  const busca = new URL(pedido.url).searchParams.get('q') ?? '';
  return Response.json({ colegas: procurarColegas(cliente, busca).map((colega) => colegaParaAApp(colega)) });
}

export async function PUT(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  if (cliente.dados.rede !== 'sim') return Response.json({ ok: false, erro: 'Para indicar colegas, entra primeiro na rede.' }, { status: 400 });
  const corpo = await pedido.json().catch(() => null);
  const { ids, erro } = validarIndicados(cliente, corpo?.colegasIndicados);
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  const atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, colegasIndicados: ids } });
  return Response.json({ ok: true, indicados: indicadosDe(atualizado).map(({ cliente: colega, estado }) => colegaParaAApp(colega, estado)) });
}
