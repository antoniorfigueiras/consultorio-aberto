import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { tomDoLogotipo } from './aspeto';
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

/**
 * O logótipo: devolve { erro } ou { bytes, extensao }. Fica em PNG, com o fundo transparente, reduzido para caber
 * em 600 × 240 (no site aparece com 48 px de altura), e sem metadados.
 */
export async function lerLogotipo(ficheiro) {
  if (ficheiro.size > 5 * 1024 * 1024) return { erro: 'O logótipo pode ter até 5 MB.' };
  const bytes = new Uint8Array(await ficheiro.arrayBuffer());
  if (!extensaoReal(bytes)) return { erro: 'Usa um logótipo em PNG, JPG ou WEBP.' };
  try {
    // Sem as margens vazias à volta (transparentes, ou da cor do fundo): o desenho fica do tamanho certo no cabeçalho, e a
    // placa (em baixo) com margens iguais. Se o logótipo for todo da mesma cor, não há nada a cortar.
    const recortado = await sharp(bytes).autoOrient().trim().png().toBuffer().catch(() => bytes);
    const reduzido = await sharp(recortado).autoOrient().resize({ width: 600, height: 240, fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 9 }).toBuffer();
    // O tom, para o site o pôr numa placa quando o fundo do estilo é do mesmo tom (lib/aspeto.js)
    const { data } = await sharp(reduzido).resize({ width: 160, height: 160, fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return { bytes: reduzido, extensao: 'png', tom: tomDoLogotipo(data) };
  } catch {
    return { erro: 'Não foi possível abrir este logótipo. Experimenta outro.' };
  }
}

// Até 4 fotografias do consultório, e as da equipa de uma clínica (lib/equipa.js)
export const MAXIMO_GALERIA = 4;

// Todas as imagens de um cliente: o retrato, o logótipo, as fotografias do consultório e as da equipa
export const imagensDoCliente = (dados = {}) =>
  [dados.fotografia, dados.logotipo, ...(dados.galeria ?? []), ...(dados.equipa ?? []).map((membro) => membro.fotografia)].filter(Boolean);

// As que também vão em WebP no site publicado (o logótipo fica só em PNG, por causa da transparência)
export const fotografiasDoCliente = (dados = {}) =>
  [dados.fotografia, ...(dados.galeria ?? []), ...(dados.equipa ?? []).map((membro) => membro.fotografia)].filter(Boolean);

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

// As larguras das versões WebP do site publicado. O browser escolhe a que precisa (srcset, em modelo.js).
export const LARGURAS_WEBP = [480, 860];

// "joana-silva-123.jpg" com 480 de largura passa a "joana-silva-123-480.webp"
export const nomeWebp = (nome, largura) => `${nome.replace(/\.\w+$/, '')}-${largura}.webp`;

// Grava as versões WebP da fotografia numa pasta (a do site publicado)
export async function gravarVersoesWebp(nome, pasta) {
  for (const largura of LARGURAS_WEBP) {
    await sharp(path.join(FOTOGRAFIAS, nome)).resize({ width: largura, withoutEnlargement: true }).webp({ quality: 78 }).toFile(path.join(pasta, nomeWebp(nome, largura)));
  }
}

// Apaga as fotografias de um cliente: a atual e as antigas, guardadas com o endereço dele no nome (joana-silva-<data>.jpg).
// As de "joana-silva-2-<data>.jpg" são de outro cliente e ficam.
export async function apagarFotografias(cliente) {
  const doCliente = new RegExp(`^${cliente.slug}-\\d+\\.(jpg|png|webp)$`);
  const atuais = imagensDoCliente(cliente.dados);
  for (const nome of await readdir(FOTOGRAFIAS).catch(() => [])) {
    if (atuais.includes(nome) || doCliente.test(nome)) await rm(path.join(FOTOGRAFIAS, nome), { force: true });
  }
}

// O número no nome é o instante em que foi guardada. Várias de seguida (as fotografias do consultório num pedido)
// ficam com instantes diferentes, para os nomes nunca se repetirem.
let ultimoInstante = 0;

export async function guardarFotografia(slug, { bytes, extensao }) {
  await mkdir(FOTOGRAFIAS, { recursive: true });
  ultimoInstante = Math.max(Date.now(), ultimoInstante + 1);
  const nome = `${slug}-${ultimoInstante}.${extensao}`;
  await writeFile(path.join(FOTOGRAFIAS, nome), bytes);
  return nome;
}
