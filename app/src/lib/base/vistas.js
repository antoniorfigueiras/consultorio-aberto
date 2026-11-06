import { headers } from 'next/headers';
import { NextResponse } from 'next/server';

// Endereço onde a app está a ser vista (por exemplo, http://localhost:3001). Serve quando não há URL_PUBLICO, em desenvolvimento.
export async function origemDoPedido() {
  const lista = await headers();
  return `${lista.get('x-forwarded-proto') ?? 'http'}://${lista.get('host')}`;
}

// Caminhos usados quando o site de um cliente é mostrado pelo servidor (exemplo e pré-visualização).
// Quando é publicado, os caminhos são relativos (ver publicar.js).
export const ligacoesServidor = (base) => ({
  raizPartilhado: '/recursos/partilhado/',
  raizModelo: '/recursos/site/',
  raizSites: '/recursos/sites/',
  raizFotografia: '/api/fotografias/',
  linkInicio: base,
  linkPrivacidade: `${base}/privacidade`,
  linkContacto: `${base}/contacto.vcf`,
  raizTextos: `${base}/textos/`,
  urlRede: '/rede/',
});

export const naoEncontrado = () => new Response('Não encontrado', { status: 404 });

// Redireciona para um caminho (sem domínio). Atrás do Caddy, o pedido.url que o Next vê começa por https://localhost:3000:
// um endereço completo feito a partir dele mandava o visitante para o localhost.
export const redirecionar = (destino, estado = 303) => new NextResponse(null, { status: estado, headers: { location: destino } });
