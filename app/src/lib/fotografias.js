import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { FOTOGRAFIAS } from './caminhos';

// O original pode ser grande (as fotografias de telemóvel têm muitas vezes 5 a 8 MB): o que fica guardado é a versão reduzida
const MAXIMO = 10 * 1024 * 1024;

// Confirma o formato pelos primeiros bytes do ficheiro, e não só pelo nome
function extensaoReal(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png';
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'webp';
  return null;
}

export const temFicheiro = (ficheiro) => ficheiro && typeof ficheiro === 'object' && ficheiro.size > 0;

/**
 * Devolve { erro } ou { bytes, extensao }.
 * A fotografia é endireitada, reduzida e gravada em JPG sem metadados: as fotografias de telemóvel trazem muitas vezes
 * as coordenadas GPS de onde foram tiradas, e o site é público. Fundos transparentes (PNG, WEBP) ficam brancos.
 */
export async function lerFotografia(ficheiro) {
  if (ficheiro.size > MAXIMO) return { erro: 'A fotografia pode ter até 10 MB.' };
  const bytes = new Uint8Array(await ficheiro.arrayBuffer());
  if (!extensaoReal(bytes)) return { erro: 'Usa uma fotografia em JPG, PNG ou WEBP.' };
  try {
    const reduzida = await sharp(bytes)
      .autoOrient()
      .resize({ width: 1200, height: 1500, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    return { bytes: reduzida, extensao: 'jpg' };
  } catch {
    return { erro: 'Não foi possível abrir esta fotografia. Experimenta outra.' };
  }
}

// A fotografia pequena e quadrada, em base64, para o cartão de contacto (vCard). Sem fotografia, ''.
export async function fotografiaParaContacto(nome) {
  if (!nome) return '';
  try {
    const pequena = await sharp(path.join(FOTOGRAFIAS, nome)).resize(240, 240, { fit: 'cover', position: 'top' }).jpeg({ quality: 72 }).toBuffer();
    return pequena.toString('base64');
  } catch {
    return '';
  }
}

export async function guardarFotografia(slug, { bytes, extensao }) {
  await mkdir(FOTOGRAFIAS, { recursive: true });
  const nome = `${slug}-${Date.now()}.${extensao}`;
  await writeFile(path.join(FOTOGRAFIAS, nome), bytes);
  return nome;
}
