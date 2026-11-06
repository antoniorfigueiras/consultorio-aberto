import { cookies } from 'next/headers';
import { apagarPasskey, passkeysDoCliente } from '@/lib/base/bd';
import { COOKIE_DESAFIO, confirmarRegisto, tirarDesafio } from '@/lib/acesso/passkeys';
import { clienteDaSessao, naoAutorizado } from '@/lib/acesso/sessao';

// As chaves do cliente, para a app: sem a chave pública nem o identificador (não lhe servem)
const paraAApp = (clienteId) => passkeysDoCliente(clienteId).map(({ id, descricao, criadaEm, usadaEm }) => ({ id, descricao, criadaEm, usadaEm }));

// Guarda a chave que o telemóvel criou (depois das opções de /api/meu/passkeys/opcoes)
export async function POST(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const desafio = tirarDesafio((await cookies()).get(COOKIE_DESAFIO)?.value);
  if (!desafio || desafio.clienteId !== cliente.id) return Response.json({ ok: false, erro: 'Demorou demasiado. Tenta outra vez.' }, { status: 400 });
  const corpo = await pedido.json().catch(() => null);
  const { erro } = await confirmarRegisto(cliente, corpo?.resposta, desafio.desafio, pedido.headers.get('user-agent'));
  if (erro) return Response.json({ ok: false, erro }, { status: 400 });
  return Response.json({ ok: true, passkeys: paraAApp(cliente.id) });
}

// Apaga uma chave (a app deixa de entrar com ela; a cópia no telemóvel apaga-se nas definições dele)
export async function DELETE(pedido) {
  const cliente = await clienteDaSessao();
  if (!cliente) return naoAutorizado();
  const corpo = await pedido.json().catch(() => null);
  apagarPasskey(cliente.id, Number(corpo?.id));
  return Response.json({ ok: true, passkeys: paraAApp(cliente.id) });
}
