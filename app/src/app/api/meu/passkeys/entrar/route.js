import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { COOKIE_APARELHO, abrirSessao } from '@/lib/acesso/acesso';
import { excedeLimite } from '@/lib/base/limites';
import { COOKIE_DESAFIO, confirmarEntrada, tirarDesafio } from '@/lib/acesso/passkeys';

// Entra com a chave do telemóvel (depois do Face ID, da impressão digital ou do PIN): abre a sessão, como o link
export async function POST(pedido) {
  if (excedeLimite('passkey', pedido, 30, 15 * 60)) return NextResponse.json({ ok: false, erro: 'Muitas tentativas seguidas. Espera um bocado.' }, { status: 429 });
  const guardados = await cookies();
  const desafio = tirarDesafio(guardados.get(COOKIE_DESAFIO)?.value);
  if (!desafio) return NextResponse.json({ ok: false, erro: 'Demorou demasiado. Tenta outra vez.' }, { status: 400 });
  const corpo = await pedido.json().catch(() => null);
  const cliente = await confirmarEntrada(corpo?.resposta, desafio.desafio);
  if (!cliente) {
    return NextResponse.json({ ok: false, erro: 'Esta chave não abre nenhuma app. Entra com o link ou o código do email, e ativa-a outra vez.' }, { status: 400 });
  }
  return abrirSessao(NextResponse.json({ ok: true }), cliente, { chaveAparelho: guardados.get(COOKIE_APARELHO)?.value, userAgent: pedido.headers.get('user-agent') });
}
