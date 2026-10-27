import { headers } from 'next/headers';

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
  raizFotografia: '/api/fotografias/',
  linkInicio: base,
  linkPrivacidade: `${base}/privacidade`,
  urlRede: '/rede/',
});

export const naoEncontrado = () => new Response('Não encontrado', { status: 404 });
