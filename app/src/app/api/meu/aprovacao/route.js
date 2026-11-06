import { after } from 'next/server';
import { aprovar, pedirAlteracoes } from '@/lib/pagamentos/aprovacao';
import { atualizarCliente } from '@/lib/base/bd';
import { notificarAdmin } from '@/lib/base/notificacoes';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// O cliente responde na página de aprovação (/meu/aprovar): { acao: 'aprovar', versao, confirmo } ou
// { acao: 'alteracoes', seccoes, texto } (lib/pagamentos/aprovacao.js). Recebes uma notificação com a resposta.
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  if (!corpo || typeof corpo !== 'object') return Response.json({ ok: false, erro: 'Pedido inválido.' }, { status: 400 });

  const resultado = corpo.acao === 'aprovar' ? aprovar(cliente, corpo) : corpo.acao === 'alteracoes' ? pedirAlteracoes(cliente, corpo) : { erro: 'Pedido inválido.', estado: 400 };
  if (resultado.erro) return Response.json({ ok: false, erro: resultado.erro, mudou: resultado.mudou ?? false }, { status: resultado.estado });

  atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, aprovacao: resultado.aprovacao } });
  const nome = cliente.dados.nome;
  after(() =>
    notificarAdmin(
      corpo.acao === 'aprovar'
        ? { titulo: 'Site aprovado', texto: `${nome} aprovou o site. Falta o pagamento e publicar.`, url: `/painel/${cliente.id}`, tag: `aprovacao-${cliente.id}` }
        : { titulo: 'Alterações pedidas', texto: `${nome} pediu alterações ao site.`, url: `/painel/${cliente.id}`, tag: `aprovacao-${cliente.id}` },
    ),
  );
  return Response.json({ ok: true, aprovacao: resultado.aprovacao });
}
