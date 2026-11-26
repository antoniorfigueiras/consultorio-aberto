import { timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_APARELHO, abrirSessao, resumoDoCodigo } from '@/lib/acesso/acesso';
import { apagarCodigoDeEntrada, apagarLinksDeEmailDoCliente, clientePorEmail, codigoDeEntrada, codigoErrado } from '@/lib/base/bd';
import { excedeLimite } from '@/lib/base/limites';

const MAXIMO_DE_TENTATIVAS = 5;
// A mesma resposta para tudo o que falha: não diz se o email é de um cliente
const ERRADO = 'O código não está certo, ou já não serve. Confirma-o, ou pede outro.';
const iguais = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

// Entrar com o código de 6 algarismos do email (componentes/entrar/PedirLinkPorEmail.js): vale meia hora, serve uma vez e,
// depois de 5 tentativas erradas, deixa de servir. Abre a sessão como o link (lib/acesso/acesso.js).
export async function POST(pedido) {
  if (excedeLimite('codigo', pedido, 10, 15 * 60)) return NextResponse.json({ ok: false, erro: 'Muitas tentativas seguidas. Espera um bocado.' }, { status: 429 });
  const corpo = await pedido.json().catch(() => null);
  const email = String(corpo?.email ?? '').trim().toLowerCase();
  const codigo = String(corpo?.codigo ?? '').replace(/\D/g, '');
  if (codigo.length !== 6) return NextResponse.json({ ok: false, erro: 'Escreve os 6 algarismos do código.' }, { status: 400 });

  const cliente = email ? clientePorEmail(email) : null;
  const guardado = cliente ? codigoDeEntrada(cliente.id) : null;
  if (!guardado || guardado.expira < Date.now() || guardado.tentativas >= MAXIMO_DE_TENTATIVAS) {
    return NextResponse.json({ ok: false, erro: ERRADO }, { status: 400 });
  }
  if (!iguais(resumoDoCodigo(cliente.id, codigo), guardado.hash)) {
    codigoErrado(cliente.id);
    return NextResponse.json({ ok: false, erro: ERRADO }, { status: 400 });
  }
  apagarCodigoDeEntrada(cliente.id);
  apagarLinksDeEmailDoCliente(cliente.id);
  const chaveAparelho = (await cookies()).get(COOKIE_APARELHO)?.value;
  return abrirSessao(NextResponse.json({ ok: true }), cliente, { chaveAparelho, userAgent: pedido.headers.get('user-agent') });
}
