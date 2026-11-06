import { cookies } from 'next/headers';
import { COOKIE_APARELHO, abrirSessao, gastarLink, linkDeEntrada } from '@/lib/acesso/acesso';
import { excedeLimite } from '@/lib/base/limites';
import { redirecionar } from '@/lib/base/vistas';

// O toque em «Entrar» (a página /meu/entrar/confirmar, ou o link colado na app): gasta o link (o do painel e o do
// email servem uma vez; lib/acesso/acesso.js), abre a sessão neste aparelho e, se for um aparelho novo, avisa o profissional.
export async function POST(pedido) {
  if (excedeLimite('link', pedido, 30, 15 * 60)) return redirecionar('/meu/?erro=limite');
  const formulario = await pedido.formData().catch(() => null);
  const token = String(formulario?.get('t') ?? '');
  const destino = formulario?.get('para') === 'aprovar' ? '/meu/aprovar' : '/meu/';
  const link = linkDeEntrada(token);
  if (!link) return redirecionar('/meu/?erro=link');

  gastarLink(link);
  const chaveAparelho = (await cookies()).get(COOKIE_APARELHO)?.value;
  return abrirSessao(redirecionar(destino), link.cliente, { chaveAparelho, userAgent: pedido.headers.get('user-agent') });
}
