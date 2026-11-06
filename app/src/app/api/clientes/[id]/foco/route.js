import { obterCliente } from '@/lib/base/bd';
import { definirFoco, fotografiasDoCliente, infoDaFotografia } from '@/lib/imagens/fotografias';
import { eAdmin, naoAutorizado } from '@/lib/acesso/sessao';

// O ponto de foco de uma fotografia do cliente, no painel (componentes/editar/AcertarFoco.js): o mais importante dela, que os
// cortes do site seguem (lib/imagens/fotografias.js). Como as outras mudanças das imagens no painel, aparece no site depois de
// publicar.

async function fotografiaDoPedido(params, nome) {
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) return { erro: Response.json({ ok: false, erro: 'Cliente não encontrado.' }, { status: 404 }) };
  // Só as fotografias deste cliente (o retrato, as do espaço e as da equipa)
  if (!fotografiasDoCliente(cliente.dados).includes(nome)) return { erro: Response.json({ ok: false, erro: 'Fotografia não encontrada.' }, { status: 404 }) };
  return { cliente };
}

const resposta = (info) => Response.json({ ok: true, foco: info?.foco ?? [50, 50], manual: Boolean(info?.manual) });

// O foco de agora: ?nome=<ficheiro>
export async function GET(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const nome = new URL(pedido.url).searchParams.get('nome') ?? '';
  const { erro } = await fotografiaDoPedido(params, nome);
  if (erro) return erro;
  return resposta(infoDaFotografia(nome));
}

// Marcar o foco: { nome, foco: [x, y] } em percentagem; foco null volta ao automático
export async function PUT(pedido, { params }) {
  if (!(await eAdmin())) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  const nome = String(corpo?.nome ?? '');
  const { cliente, erro } = await fotografiaDoPedido(params, nome);
  if (erro) return erro;
  let foco = null;
  if (corpo.foco != null) {
    const valores = Array.isArray(corpo.foco) && corpo.foco.length === 2 ? corpo.foco.map(Number) : [];
    if (valores.length !== 2 || valores.some((valor) => !Number.isFinite(valor))) return Response.json({ ok: false, erro: 'Ponto inválido.' }, { status: 400 });
    foco = valores.map((valor) => Math.round(Math.min(100, Math.max(0, valor))));
  }
  try {
    return resposta(await definirFoco(nome, foco, { espaco: (cliente.dados.galeria ?? []).includes(nome) }));
  } catch {
    return Response.json({ ok: false, erro: 'Não foi possível abrir esta fotografia.' }, { status: 500 });
  }
}
