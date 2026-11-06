// As fotografias enviadas pelo /comecar: orientação, tamanho, metadados (GPS), erros, o ponto de foco e as versões WebP
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, exigir, fazerPedido, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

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
    verificar('endireitada (vertical) e reduzida para caber em 1600x2000 (o retrato)', m.width === 1500 && m.height === 2000, `${m.width}x${m.height}`);
    const info = JSON.parse(fs.readFileSync(`${ficheiro}.json`, 'utf8'));
    verificar('ao lado, as medidas e o ponto de foco (em percentagem)', info.largura === 1500 && info.altura === 2000 && info.foco.every((valor) => valor >= 0 && valor <= 100), JSON.stringify(info));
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

    // O ponto de foco: um retrato com a "cara" (um círculo cor de pele) no terço da direita, e uma sala larga
    const comCara = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: '#8A8F94' } })
      .composite([{ input: Buffer.from('<svg width="2400" height="1600"><circle cx="1900" cy="520" r="230" fill="#E0AC69"/></svg>'), top: 0, left: 0 }])
      .jpeg({ quality: 90 })
      .toBuffer();
    const sala = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: '#B7A48C' } }).jpeg({ quality: 90 }).toBuffer();
    r = await fazerPedido(
      { nome: 'Eva Foco', onde: 'ambos', cidade: 'Braga' },
      { foto: comCara, campos: { galeria: new Blob([sala], { type: 'image/jpeg' }) } },
    );
    verificar('pedido com retrato e uma fotografia do espaço', r.status === 200 && r.corpo.ok, JSON.stringify(r.corpo));
    const base = abrirBaseDeDados(app);
    const eva = base.cliente('Eva Foco');
    base.fechar();
    const pasta = path.join(app.dados, 'fotografias');
    const focoDe = (nome) => JSON.parse(fs.readFileSync(path.join(pasta, `${nome}.json`), 'utf8'));
    const { foco } = focoDe(eva.dados.fotografia);
    verificar('o foco do retrato fica na cara, no terço da direita e em cima', foco[0] >= 65 && foco[1] <= 45, JSON.stringify(foco));
    const espaco = focoDe(eva.dados.galeria[0]);
    verificar('a fotografia do espaço fica até 2400 px (a sala a toda a largura num ecrã grande)', espaco.largura === 2400 && espaco.altura === 1600, `${espaco.largura}x${espaco.altura}`);

    // Publicada: os cortes centram-se no foco, e as versões WebP vão até à largura de cada fotografia, sem ampliar
    const admin = await entrarNoPainel();
    await publicar(admin, eva.id);
    const site = () => fs.readFileSync(path.join(app.publicar, eva.slug, 'index.html'), 'utf8');
    const semExtensao = (nome) => nome.replace(/\.jpg$/, '');
    verificar('no site, a fotografia do retrato tem o recorte no foco', site().includes(`style="object-position:${foco[0]}% ${foco[1]}%"`));
    const retrato = semExtensao(eva.dados.fotografia);
    verificar(
      'o retrato (1600 de largura) em WebP a 480, 860, 1280 e na largura dele (com o nome da de 1920)',
      [`${retrato}-480.webp 480w`, `${retrato}-860.webp 860w`, `${retrato}-1280.webp 1280w`, `${retrato}-1920.webp 1600w`].every((parte) => site().includes(parte)),
    );
    verificar('a sala até 1920', site().includes(`${semExtensao(eva.dados.galeria[0])}-1920.webp 1920w`));
    // Lida para a memória primeiro: no Windows, o sharp com o caminho deixa o ficheiro aberto e a pasta não se apagava
    const larguraDoWebp = (await sharp(fs.readFileSync(path.join(app.publicar, eva.slug, `${retrato}-1920.webp`))).metadata()).width;
    verificar('a versão "1920" do retrato não é ampliada', larguraDoWebp === 1600, String(larguraDoWebp));
    const derivada = path.join(app.dados, 'derivadas', `${retrato}-480.webp`);
    const antes = fs.statSync(derivada).mtimeMs;
    await publicar(admin, eva.id);
    verificar('as versões WebP fazem-se uma vez, em dados/derivadas, e publicar outra vez só as copia', fs.statSync(derivada).mtimeMs === antes);
    verificar('o texto alternativo da fotografia do espaço diz de quem é', site().includes(`alt="O consultório de Eva Foco"`));

    // Marcado à mão no painel (componentes/editar/AcertarFoco.js): o site segue-o depois de publicar, e volta-se ao automático
    const api = `/api/clientes/${eva.id}/foco`;
    verificar('sem sessão, o foco não se muda', (await obter(api, { method: 'PUT', ...json({ nome: eva.dados.fotografia, foco: [20, 30] }) })).status === 401);
    r = await obter(api, { method: 'PUT', ...json({ nome: 'outra-pessoa-123.jpg', foco: [20, 30] }, admin) });
    verificar('só as fotografias deste cliente', r.status === 404);
    r = await obter(api, { method: 'PUT', ...json({ nome: eva.dados.fotografia, foco: [20.4, 130] }, admin) });
    let resposta = await r.json();
    verificar('marcar o ponto à mão (arredondado, e dentro da fotografia)', r.status === 200 && resposta.manual && resposta.foco.join() === '20,100', JSON.stringify(resposta));
    verificar('fica guardado ao lado da fotografia', focoDe(eva.dados.fotografia).manual === true);
    await publicar(admin, eva.id);
    verificar('depois de publicar, o site corta no ponto marcado', site().includes('style="object-position:20% 100%"'));
    r = await obter(api, { method: 'PUT', ...json({ nome: eva.dados.fotografia, foco: null }, admin) });
    resposta = await r.json();
    verificar('voltar ao automático', r.status === 200 && !resposta.manual && resposta.foco.join() === foco.join(), JSON.stringify(resposta));
    const painel = await texto(`/painel/${eva.id}`, admin);
    verificar('o painel mostra o ponto no retrato e nas fotografias do espaço', (painel.match(/class="acertar-foco"/g) ?? []).length === 2);
  } finally {
    await app.parar();
  }
});
