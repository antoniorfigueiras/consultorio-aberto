// Reduz uma fotografia no browser, antes de ela sair do telemóvel: no máximo 2400 px no lado maior, em JPG. As
// fotografias de telemóvel têm muitas vezes 3 a 8 MB, e um pedido com várias passava o limite do servidor (12 MB por
// pedido, producao/Caddyfile) ou demorava a subir com rede fraca. Desenhar de novo também tira os metadados, com a
// localização GPS de onde a fotografia foi tirada (o servidor volta a tirá-los: lib/imagens/fotografias.js). Só no browser.

const LADO_MAXIMO = 2400;

/**
 * A fotografia reduzida, como um File em JPG (com o nome original e a extensão .jpg). Se o browser não a conseguir
 * abrir (um formato que não conhece), devolve-a como veio: o servidor diz se não serve.
 */
export async function reduzirFotografia(ficheiro) {
  if (!ficheiro || typeof document === 'undefined') return ficheiro;
  const url = URL.createObjectURL(ficheiro);
  try {
    const imagem = new Image();
    imagem.src = url;
    await imagem.decode();
    // As dimensões já vêm endireitadas (a orientação da câmara, nos metadados, conta)
    const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.naturalWidth, imagem.naturalHeight));
    const tela = document.createElement('canvas');
    tela.width = Math.round(imagem.naturalWidth * escala);
    tela.height = Math.round(imagem.naturalHeight * escala);
    const c = tela.getContext('2d');
    // Os fundos transparentes (PNG) ficam brancos, como no servidor
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, tela.width, tela.height);
    c.drawImage(imagem, 0, 0, tela.width, tela.height);
    const blob = await new Promise((resolver) => tela.toBlob(resolver, 'image/jpeg', 0.88));
    if (!blob) return ficheiro;
    // Sempre a desenhada de novo, mesmo que a original já fosse pequena: assim a localização nunca sai do telemóvel
    return new File([blob], `${ficheiro.name.replace(/\.[^.]+$/, '') || 'fotografia'}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
  } catch {
    return ficheiro;
  } finally {
    URL.revokeObjectURL(url);
  }
}
