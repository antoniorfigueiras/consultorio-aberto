import { linkDeEntrada } from '@/lib/acesso/acesso';
import { excedeLimite } from '@/lib/base/limites';
import { redirecionar } from '@/lib/base/vistas';

// O cliente abre o link que lhe enviámos (/meu/entrar?t=...). Aqui ainda não entra nem se gasta o link: vai para a
// página «Entrar» (/meu/entrar/confirmar), e só o toque em «Entrar» o gasta (lib/acesso/acesso.js). Assim, os programas que
// abrem os links para os pré-visualizar ou verificar (o WhatsApp, o Gmail, o Outlook) não o gastam.
export function GET(pedido) {
  // Os links não se adivinham, mas assim nem vale a pena tentar
  if (excedeLimite('link', pedido, 30, 15 * 60)) return redirecionar('/meu/?erro=limite');
  const parametros = new URL(pedido.url).searchParams;
  const token = parametros.get('t') ?? '';
  if (!linkDeEntrada(token)) return redirecionar('/meu/?erro=link');
  const para = parametros.get('para') === 'aprovar' ? '&para=aprovar' : '';
  return redirecionar(`/meu/entrar/confirmar?t=${encodeURIComponent(token)}${para}`);
}
