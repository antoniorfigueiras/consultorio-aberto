// Acaso que se repete: a mesma semente dá sempre o mesmo resultado, para um site não mudar de cada vez que se publica.
// Corre no browser e no servidor.

/** Um resumo de 53 bits de um texto (cyrb53, de bryc), estável entre browsers e servidores */
export function resumo(texto, semente = 0) {
  let h1 = 0xdeadbeef ^ semente;
  let h2 = 0x41c6ce57 ^ semente;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** Um gerador de números entre 0 e 1 (mulberry32), a partir de uma semente (texto ou número) */
export function gerador(semente) {
  let estado = (typeof semente === 'number' ? semente : resumo(String(semente))) >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const entre = (aleatorio, min, max) => min + aleatorio() * (max - min);
export const escolher = (aleatorio, lista) => lista[Math.floor(aleatorio() * lista.length)];
export const inteiro = (aleatorio, min, max) => Math.floor(entre(aleatorio, min, max + 1));

/** Uma semente nova, em texto curto (para o /comecar, ao abrir) */
export const sementeNova = () => Math.floor(Math.random() * 2 ** 32).toString(36);
