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
