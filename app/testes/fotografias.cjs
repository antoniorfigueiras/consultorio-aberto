// As fotografias enviadas pelo /comecar: orientação, tamanho, metadados (GPS) e erros
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, executar, exigir, fazerPedido, verificar } = require('./ajudas.cjs');

const sharp = exigir('sharp');

// Como sai de um telemóvel: 4000x3000 gravada "deitada", com orientação 6 (rodar 90°) e coordenadas GPS
const fotografiaDeTelemovel = () =>
  sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#C9A27E' } })
    .composite([{ input: Buffer.from('<svg width="4000" height="3000"><rect x="0" y="0" width="400" height="3000" fill="#202020"/></svg>'), top: 0, left: 0 }])
    .jpeg({ quality: 92 })
    .withExif({
      IFD0: { Make: 'TelemovelTeste', Model: 'Modelo X' },
      IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '41/1 33/1 0/1', GPSLongitudeRef: 'W', GPSLongitude: '8/1 25/1 0/1' },
    })
    .withMetadata({ orientation: 6 })
    .toBuffer();

// A etiqueta 0x8825 aponta para os dados de GPS dentro do EXIF
const temGps = (exif) => Boolean(exif) && (exif.includes(Buffer.from([0x88, 0x25])) || exif.includes(Buffer.from([0x25, 0x88])));

const enviar = (foto, tipo, nome) => fazerPedido({ nome, onde: 'online', cidade: '' }, { foto, tipo });

executar(async () => {
  const app = await arrancarApp();
  const guardada = (nome) => {
    const base = abrirBaseDeDados(app);
    const ficheiro = base.cliente(nome)?.dados.fotografia;
    base.fechar();
    return ficheiro ? path.join(app.dados, 'fotografias', ficheiro) : null;
  };
  try {
    // Fotografia de telemóvel
    const original = await fotografiaDeTelemovel();
    const meta = await sharp(original).metadata();
    verificar('o original de teste tem GPS e orientação', temGps(meta.exif) && meta.orientation === 6);

    let r = await enviar(original, 'image/jpeg', 'Ana Telemovel');
    verificar('pedido com fotografia de telemóvel aceite', r.status === 200 && r.corpo.ok, JSON.stringify(r.corpo));
    let ficheiro = guardada('Ana Telemovel');
    verificar('guardada em .jpg', ficheiro?.endsWith('.jpg'), ficheiro && path.basename(ficheiro));
    let bytes = fs.readFileSync(ficheiro);
    let m = await sharp(bytes).metadata();
    verificar('endireitada (vertical) e reduzida para caber em 1200x1500', m.width === 1125 && m.height === 1500, `${m.width}x${m.height}`);
    verificar('sem EXIF (sem GPS, sem marca do telemóvel)', !m.exif && !m.orientation && !temGps(m.exif) && !bytes.includes('TelemovelTeste'));
    verificar('sem perfil de cor nem XMP', !m.icc && !m.xmp);
    verificar('muito mais leve', bytes.length < original.length / 3, `${(original.length / 1024).toFixed(0)} KB → ${(bytes.length / 1024).toFixed(0)} KB`);
    // A faixa escura ficava à esquerda do original deitado; depois de rodar 90° tem de ficar em cima
    const { data } = await sharp(bytes).extract({ left: 500, top: 20, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
    verificar('rodada para o lado certo', data[0] < 80, `píxel no topo: ${data[0]}`);

    // PNG transparente e pequena: não é ampliada e o fundo fica branco
    const png = await sharp({ create: { width: 600, height: 800, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).png().toBuffer();
    await enviar(png, 'image/png', 'Bea Transparente');
    ficheiro = guardada('Bea Transparente');
    bytes = ficheiro && fs.readFileSync(ficheiro);
    m = bytes && (await sharp(bytes).metadata());
    const canto = bytes && (await sharp(bytes).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer());
    verificar('PNG pequena não é ampliada', m?.width === 600 && m?.height === 800, m && `${m.width}x${m.height}`);
    verificar('fundo transparente fica branco', canto?.[0] > 245, canto && `píxel: ${canto[0]}`);

    // Ficheiro com cabeçalho de JPG mas estragado
    const estragado = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(2000, 7)]);
    r = await enviar(estragado, 'image/jpeg', 'Carla Estragada');
    verificar('fotografia estragada é recusada com aviso', r.status === 400 && r.corpo.erros?.fotografia === 'Não foi possível abrir esta fotografia. Experimenta outra.', JSON.stringify(r.corpo.erros));

    // Mais de 10 MB
    r = await enviar(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.alloc(10.5 * 1024 * 1024)]), 'image/jpeg', 'Dina Pesada');
    verificar('mais de 10 MB é recusada', r.status === 400 && r.corpo.erros?.fotografia === 'A fotografia pode ter até 10 MB.', JSON.stringify(r.corpo.erros));
  } finally {
    await app.parar();
  }
});
