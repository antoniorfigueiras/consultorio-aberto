// Um MP4 normal (não fragmentado) com uma faixa de vídeo H.264, a partir dos pedaços do VideoEncoder (formato "avc").
// O índice (moov) vai antes dos dados, para o vídeo começar a tocar antes de chegar todo.

const ascii = (texto) => Uint8Array.from(texto, (letra) => letra.charCodeAt(0));
const u8 = (n) => Uint8Array.of(n & 255);
const u16 = (n) => Uint8Array.of((n >> 8) & 255, n & 255);
const u24 = (n) => Uint8Array.of((n >> 16) & 255, (n >> 8) & 255, n & 255);
const u32 = (n) => Uint8Array.of((n >>> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255);
const zeros = (n) => new Uint8Array(n);

function juntar(partes) {
  const saida = new Uint8Array(partes.reduce((soma, parte) => soma + parte.length, 0));
  let posicao = 0;
  for (const parte of partes) {
    saida.set(parte, posicao);
    posicao += parte.length;
  }
  return saida;
}

const caixa = (tipo, ...partes) => {
  const corpo = juntar(partes);
  return juntar([u32(corpo.length + 8), ascii(tipo), corpo]);
};
const caixaCompleta = (tipo, versao, flags, ...partes) => caixa(tipo, u8(versao), u24(flags), ...partes);

const MATRIZ = juntar([u32(0x00010000), u32(0), u32(0), u32(0), u32(0x00010000), u32(0), u32(0), u32(0), u32(0x40000000)]);

/**
 * largura e altura em px, fps imagens por segundo, avcC a configuração do descodificador (decoderConfig.description)
 * e amostras [{ dados: Uint8Array, chave: boolean }] pela ordem em que saíram do codificador (sem imagens B).
 */
export function mp4({ largura, altura, fps, avcC, amostras }) {
  const escalaDaFaixa = fps * 1000;
  const duracaoMs = Math.round((amostras.length / fps) * 1000);
  const chaves = amostras.flatMap((amostra, i) => (amostra.chave ? [i + 1] : []));

  const moov = (inicioDosDados) =>
    caixa(
      'moov',
      caixaCompleta('mvhd', 0, 0, u32(0), u32(0), u32(1000), u32(duracaoMs), u32(0x00010000), u16(0x0100), zeros(10), MATRIZ, zeros(24), u32(2)),
      caixa(
        'trak',
        caixaCompleta('tkhd', 0, 3, u32(0), u32(0), u32(1), u32(0), u32(duracaoMs), zeros(8), u16(0), u16(0), u16(0), u16(0), MATRIZ, u32(largura * 65536), u32(altura * 65536)),
        caixa(
          'mdia',
          caixaCompleta('mdhd', 0, 0, u32(0), u32(0), u32(escalaDaFaixa), u32(amostras.length * 1000), u16(0x55c4), u16(0)),
          caixaCompleta('hdlr', 0, 0, u32(0), ascii('vide'), zeros(12), ascii('VideoHandler\0')),
          caixa(
            'minf',
            caixaCompleta('vmhd', 0, 1, zeros(8)),
            caixa('dinf', caixaCompleta('dref', 0, 0, u32(1), caixaCompleta('url ', 0, 1))),
            caixa(
              'stbl',
              caixaCompleta(
                'stsd', 0, 0, u32(1),
                caixa('avc1', zeros(6), u16(1), zeros(16), u16(largura), u16(altura), u32(0x00480000), u32(0x00480000), u32(0), u16(1), zeros(32), u16(0x0018), u16(0xffff), caixa('avcC', avcC)),
              ),
              caixaCompleta('stts', 0, 0, u32(1), u32(amostras.length), u32(1000)),
              caixaCompleta('stss', 0, 0, u32(chaves.length), ...chaves.map(u32)),
              caixaCompleta('stsc', 0, 0, u32(1), u32(1), u32(amostras.length), u32(1)),
              caixaCompleta('stsz', 0, 0, u32(0), u32(amostras.length), ...amostras.map((amostra) => u32(amostra.dados.length))),
              caixaCompleta('stco', 0, 0, u32(1), u32(inicioDosDados)),
            ),
          ),
        ),
      ),
    );

  const ftyp = caixa('ftyp', ascii('isom'), u32(0x200), ascii('isom'), ascii('iso2'), ascii('avc1'), ascii('mp41'));
  const tamanhoDoMoov = moov(0).length;
  const dados = juntar(amostras.map((amostra) => amostra.dados));
  return juntar([ftyp, moov(ftyp.length + tamanhoDoMoov + 8), u32(dados.length + 8), ascii('mdat'), dados]);
}
