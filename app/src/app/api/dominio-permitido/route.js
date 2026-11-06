import { listarClientes } from '@/lib/base/bd';

// O Caddy pergunta aqui antes de pedir o certificado HTTPS de um domínio que chega pela primeira vez (ver producao/Caddyfile).
// Só têm certificado os domínios dos sites publicados, com e sem www.: assim ninguém põe o servidor a pedir certificados
// para domínios quaisquer.
export function GET(pedido) {
  const dominio = (new URL(pedido.url).searchParams.get('domain') ?? '').toLowerCase().replace(/^www\./, '');
  const conhecido = Boolean(dominio) && listarClientes().some((cliente) => cliente.estado === 'publicado' && cliente.dados.dominio === dominio);
  return new Response(null, { status: conhecido ? 200 : 404 });
}
