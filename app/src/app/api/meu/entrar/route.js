import { cookies } from 'next/headers';
import { after } from 'next/server';
import { COOKIE_APARELHO, DURACAO_APARELHO, avisarAparelhoNovo, gastarLink, linkDeEntrada, registarAparelho } from '@/lib/acesso';
import { excedeLimite } from '@/lib/limites';
import { COOKIE_CLIENTE, DURACAO_CLIENTE, criarTokenCliente } from '@/lib/sessao';
import { redirecionar } from '@/lib/vistas';

// O toque em «Entrar» (a página /meu/entrar/confirmar, ou o link colado na app): gasta o link (o do painel e o do
// email servem uma vez; lib/acesso.js), abre a sessão neste aparelho e, se for um aparelho novo, avisa o profissional.
export async function POST(pedido) {
  if (excedeLimite('link', pedido, 30, 15 * 60)) return redirecionar('/meu/?erro=limite');
  const formulario = await pedido.formData().catch(() => null);
  const token = String(formulario?.get('t') ?? '');
  const destino = formulario?.get('para') === 'aprovar' ? '/meu/aprovar' : '/meu/';
  const link = linkDeEntrada(token);
  if (!link) return redirecionar('/meu/?erro=link');

  gastarLink(link);
  const guardados = await cookies();
  const aparelho = registarAparelho(link.cliente.id, guardados.get(COOKIE_APARELHO)?.value, pedido.headers.get('user-agent'));
  if (aparelho.avisar) after(() => avisarAparelhoNovo(link.cliente, aparelho.descricao));

  const seguro = process.env.NODE_ENV === 'production';
  const resposta = redirecionar(destino);
  resposta.cookies.set(COOKIE_CLIENTE, criarTokenCliente(link.cliente.id), { httpOnly: true, sameSite: 'lax', secure: seguro, path: '/', maxAge: DURACAO_CLIENTE });
  resposta.cookies.set(COOKIE_APARELHO, aparelho.chave, { httpOnly: true, sameSite: 'lax', secure: seguro, path: '/', maxAge: DURACAO_APARELHO });
  return resposta;
}
