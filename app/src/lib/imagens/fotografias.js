import { existsSync, readFileSync, statSync } from 'node:fs';
import { copyFile, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { tomDoLogotipo } from '../sites/aspeto';
import { DERIVADAS, FOTOGRAFIAS, MODELOS } from '../base/caminhos';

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

// O tamanho máximo de cada tipo de fotografia: o retrato até 1600 × 2000; as do espaço, as maiores no site (a sala a
// toda a largura num ecrã grande), até 2400; as da equipa, pequenas no site, até 1200 × 1500
const TAMANHOS = { retrato: { width: 1600, height: 2000 }, espaco: { width: 2400, height: 2400 }, equipa: { width: 1200, height: 1500 } };

/**
 * Devolve { erro } ou { bytes, extensao, info }. tipo: 'retrato', 'espaco' ou 'equipa' (o tamanho máximo).
 * A fotografia é endireitada, reduzida e gravada em JPG sem metadados: as fotografias de telemóvel trazem muitas vezes
 * as coordenadas GPS de onde foram tiradas, e o site é público. Fundos transparentes (PNG, WEBP) ficam brancos.
 * info: a largura, a altura e o ponto de foco (infoDe).
 */
export async function lerFotografia(ficheiro, tipo = 'retrato') {
  if (ficheiro.size > MAXIMO) return { erro: 'A fotografia pode ter até 10 MB.' };
  const bytes = new Uint8Array(await ficheiro.arrayBuffer());
  if (!extensaoReal(bytes)) return { erro: 'Usa uma fotografia em JPG, PNG ou WEBP.' };
  try {
    const reduzida = await sharp(bytes)
      .autoOrient()
      .resize({ ...(TAMANHOS[tipo] ?? TAMANHOS.retrato), fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();
    return { bytes: reduzida, extensao: 'jpg', info: await infoDe(reduzida, { espaco: tipo === 'espaco' }) };
  } catch {
    return { erro: 'Não foi possível abrir esta fotografia. Experimenta outra.' };
  }
}

/**
 * A largura, a altura e o ponto de foco de uma fotografia: o que o recorte "por atenção" do sharp acha mais importante
 * (a cara, num retrato: procura os tons de pele, a cor e o pormenor), em percentagem. Os cortes de cada família (o
 * arco, o círculo, o quadrado) e a imagem das vagas centram-se nele, em vez de cortarem pelo meio.
 * espaco: numa fotografia do espaço não há uma cara, e o mais importante é incerto (numa sala vazia, ia para um canto
 * do teto): o foco fica a meio caminho do centro.
 */
export async function infoDe(bytes, { espaco = false } = {}) {
  const { width, height } = await sharp(bytes).metadata();
  // Numa cópia pequena em PNG, de medidas conhecidas: com um JPG, o sharp devolve o foco nas coordenadas de uma versão
  // intermédia (a que reduz ao abrir), e não dava para o converter com certeza
  const { data: pequena, info: medidas } = await sharp(bytes).resize(512, 512, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true });
  const lado = 256;
  const escala = Math.max(lado / medidas.width, lado / medidas.height);
  const { info } = await sharp(pequena).resize(lado, lado, { fit: 'cover', position: sharp.strategy.attention }).toBuffer({ resolveWithObject: true });
  const percentagem = (valor, total) => Math.round(Math.min(100, Math.max(0, (valor / (total * escala)) * 100)));
  // Numa fotografia quase lisa não há nada que se destaque, e o sharp devolvia o canto de cima: fica ao centro
  const { channels } = await sharp(pequena).stats();
  if (channels.slice(0, 3).every((canal) => canal.stdev < 6)) return { largura: width, altura: height, foco: [50, 50] };
  const foco = [percentagem(info.attentionX, medidas.width), percentagem(info.attentionY, medidas.height)];
  return { largura: width, altura: height, foco: espaco ? foco.map((valor) => Math.round(50 + (valor - 50) / 2)) : foco };
}

// A informação de cada fotografia fica num ficheiro ao lado dela ("joana-silva-123.jpg.json"). A leitura fica em memória
// enquanto o ficheiro não mudar (o foco pode ser marcado à mão no painel: definirFoco).
const ficheiroDaInfo = (nome, pasta = FOTOGRAFIAS) => path.join(pasta, `${nome}.json`);
const lidas = new Map();

/**
 * A informação guardada de uma fotografia ({ largura, altura, foco }), ou null (as anteriores a 4/11/2026, até
 * publicar). pastaDoExemplo: a pasta das imagens de um site de exemplo, dentro de modelos/ (lib/sites/exemplos.js); a
 * informação delas faz-se com scripts/exemplos.cjs.
 */
export function infoDaFotografia(nome, pastaDoExemplo = '') {
  if (!nome) return null;
  const pasta = pastaDoExemplo ? path.join(MODELOS, pastaDoExemplo) : FOTOGRAFIAS;
  const ficheiro = ficheiroDaInfo(nome, pasta);
  try {
    const versao = statSync(ficheiro).mtimeMs;
    const guardada = lidas.get(ficheiro);
    if (guardada?.versao === versao) return guardada.info;
    const info = JSON.parse(readFileSync(ficheiro, 'utf8'));
    lidas.set(ficheiro, { versao, info });
    return info;
  } catch {
    return null;
  }
}

/**
 * Marca à mão o ponto de foco de uma fotografia (no painel, quando o automático falha: numa sala, o mais importante é
 * incerto), ou volta ao automático (foco null). espaco: se é uma fotografia do espaço. Devolve a informação nova.
 */
export async function definirFoco(nome, foco, { espaco = false } = {}) {
  const automatica = await infoDe(readFileSync(path.join(FOTOGRAFIAS, nome)), { espaco });
  const info = foco ? { ...automatica, foco, manual: true } : automatica;
  await writeFile(ficheiroDaInfo(nome), JSON.stringify(info));
  return info;
}

/** Calcula e guarda a informação das fotografias que ainda não a têm (ao publicar). espacos: as que são do espaço */
export async function garantirInfo(nomes, espacos = []) {
  for (const nome of nomes) {
    if (infoDaFotografia(nome) || !existsSync(path.join(FOTOGRAFIAS, nome))) continue;
    try {
      await writeFile(ficheiroDaInfo(nome), JSON.stringify(await infoDe(readFileSync(path.join(FOTOGRAFIAS, nome)), { espaco: espacos.includes(nome) })));
    } catch {}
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
    // O tom, para o site o pôr numa placa quando o fundo do estilo é do mesmo tom (lib/sites/aspeto.js)
    const { data } = await sharp(reduzido).resize({ width: 160, height: 160, fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return { bytes: reduzido, extensao: 'png', tom: tomDoLogotipo(data) };
  } catch {
    return { erro: 'Não foi possível abrir este logótipo. Experimenta outro.' };
  }
}

// Até 4 fotografias do consultório, e as da equipa de uma clínica (lib/pedido/equipa.js)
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
    const pequena = await sharp(path.join(FOTOGRAFIAS, nome)).resize(240, 240, { fit: 'cover', position: sharp.strategy.attention }).jpeg({ quality: 72 }).toBuffer();
    return pequena.toString('base64');
  } catch {
    return '';
  }
}

// As larguras das versões WebP do site publicado. O browser escolhe a que precisa (srcset, em sites/contexto.js): um
// telemóvel a de 480 ou 860; um ecrã grande, com a sala a toda a largura, a de 1920.
export const LARGURAS_WEBP = [480, 860, 1280, 1920];

// "joana-silva-123.jpg" com 480 de largura passa a "joana-silva-123-480.webp"
export const nomeWebp = (nome, largura) => `${nome.replace(/\.\w+$/, '')}-${largura}.webp`;

/**
 * As versões WebP de uma fotografia, [{ largura, real }]: as larguras mais pequenas do que ela e, a fechar, uma com a
 * largura dela (com o nome da largura seguinte: nunca se amplia). Sem a informação da fotografia, as duas primeiras.
 */
export function versoesWebp(nome) {
  const info = infoDaFotografia(nome);
  if (!info) return LARGURAS_WEBP.slice(0, 2).map((largura) => ({ largura, real: largura }));
  const menores = LARGURAS_WEBP.filter((largura) => largura < info.largura).map((largura) => ({ largura, real: largura }));
  const seguinte = LARGURAS_WEBP.find((largura) => largura >= info.largura);
  return seguinte ? [...menores, { largura: seguinte, real: info.largura }] : menores;
}

// Grava as versões WebP da fotografia numa pasta (a do site publicado). Cada uma faz-se uma vez, em DERIVADAS, e depois
// só se copia: publicar outra vez não volta a converter todas as fotografias.
export async function gravarVersoesWebp(nome, pasta) {
  await mkdir(DERIVADAS, { recursive: true });
  for (const { largura } of versoesWebp(nome)) {
    const derivada = path.join(DERIVADAS, nomeWebp(nome, largura));
    if (!existsSync(derivada)) {
      await sharp(path.join(FOTOGRAFIAS, nome)).resize({ width: largura, withoutEnlargement: true }).webp({ quality: 78 }).toFile(derivada);
    }
    await copyFile(derivada, path.join(pasta, nomeWebp(nome, largura)));
  }
}

// Apaga as fotografias de um cliente: a atual e as antigas, guardadas com o endereço dele no nome (joana-silva-<data>.jpg),
// com a informação de cada uma e as versões WebP. As de "joana-silva-2-<data>.jpg" são de outro cliente e ficam.
export async function apagarFotografias(cliente) {
  const doCliente = new RegExp(`^${cliente.slug}-\\d+\\.(jpg|png|webp)(\\.json)?$`);
  const atuais = imagensDoCliente(cliente.dados);
  for (const nome of await readdir(FOTOGRAFIAS).catch(() => [])) {
    if (atuais.includes(nome.replace(/\.json$/, '')) || doCliente.test(nome)) await rm(path.join(FOTOGRAFIAS, nome), { force: true });
  }
  const versoesDoCliente = new RegExp(`^${cliente.slug}-\\d+-\\d+\\.webp$`);
  const dasAtuais = atuais.flatMap((nome) => LARGURAS_WEBP.map((largura) => nomeWebp(nome, largura)));
  for (const nome of await readdir(DERIVADAS).catch(() => [])) {
    if (dasAtuais.includes(nome) || versoesDoCliente.test(nome)) await rm(path.join(DERIVADAS, nome), { force: true });
  }
}

// O número no nome é o instante em que foi guardada. Várias de seguida (as fotografias do consultório num pedido)
// ficam com instantes diferentes, para os nomes nunca se repetirem.
let ultimoInstante = 0;

export async function guardarFotografia(slug, { bytes, extensao, info }) {
  await mkdir(FOTOGRAFIAS, { recursive: true });
  ultimoInstante = Math.max(Date.now(), ultimoInstante + 1);
  const nome = `${slug}-${ultimoInstante}.${extensao}`;
  await writeFile(path.join(FOTOGRAFIAS, nome), bytes);
  // O foco e as medidas (só das fotografias: o logótipo não precisa)
  if (info) await writeFile(ficheiroDaInfo(nome), JSON.stringify(info));
  return nome;
}
