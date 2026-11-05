// node marketing/fonte/gerar.cjs: gera as imagens e os vídeos do Instagram em marketing/posts e marketing/stories.
// Precisa da compilação do npm test (em app/.next-testes: corre antes o npm test) e do Edge ou do Chrome.
//
//   --so <texto>          só as peças com este texto no nome (por exemplo, --so 2-quanto-cobrar, ou vários separados
//                         por vírgulas), sem os vídeos
//   --sem-videos          as imagens, sem os vídeos
//   --video <nome>        só este vídeo (reel, vagas, exemplo, familias ou nome), sem as imagens
//   --capturas <pasta>    usa as capturas desta pasta (de node marketing/fonte/capturas.cjs <pasta>), em vez de as tirar
//   --previas <pasta>     em vez de gravar os vídeos, guarda nesta pasta algumas imagens soltas de cada um, para rever
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { capturarProduto } = require('./capturas.cjs');
const { abrirNavegador } = require('./navegador.cjs');
const { MARGEM_DA_MOLDURA, TELEMOVEIS, geometriaDoTelemovel, paginaHtml, todasAsPecas } = require('./pecas.cjs');

const MARKETING = path.resolve(__dirname, '..');
const PARTILHADO = path.resolve(__dirname, '../../app/modelos/partilhado');
const TIPOS = { '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.js': 'text/javascript; charset=utf-8' };

const VIDEOS = [
  { nome: 'reel', destino: 'posts/3-um-site-em-3-minutos/video.mp4', telemoveis: ['assistente', 'site'], previas: [0.5, 3.5, 9, 15.5, 21, 23.5, 27] },
  { nome: 'vagas', destino: 'stories/4-vagas-num-toque.mp4', telemoveis: ['vagas'], previas: [0.5, 1.62, 2.8, 4.6, 6.3, 9] },
  { nome: 'exemplo', destino: 'stories/5-site-de-exemplo.mp4', telemoveis: ['exemplo'], previas: [0.5, 1.5, 3.4, 6, 9.5] },
  { nome: 'familias', destino: 'stories/26-quatro-desenhos.mp4', telemoveis: ['familias'], previas: [0.5, 2, 3.6, 6, 8.5, 11.5] },
  { nome: 'nome', destino: 'stories/28-escreve-o-teu-nome.mp4', telemoveis: ['nome'], previas: [0.6, 1.7, 2.2, 3, 4, 6.2, 8.4, 12] },
];

function opcoes(argumentos) {
  const valor = (nome) => (argumentos.includes(nome) ? argumentos[argumentos.indexOf(nome) + 1] : null);
  return { so: valor('--so'), video: valor('--video'), semVideos: argumentos.includes('--sem-videos') || argumentos.includes('--so'), capturas: valor('--capturas'), previas: valor('--previas') };
}

function paginaDoVideo(video, posicoes) {
  const telemoveis = {};
  for (const nome of video.telemoveis) {
    const { largura, alturaCss, x, y } = TELEMOVEIS[nome];
    telemoveis[nome] = { ...geometriaDoTelemovel(largura, alturaCss), x, y };
  }
  const plano = { nome: video.nome, destino: video.destino, margem: MARGEM_DA_MOLDURA, telemoveis, posicoes };
  return `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><style>html, body { margin: 0; background: #000; } canvas { display: block; }</style></head>
<body><canvas id="tela" width="1080" height="1920"></canvas><script>window.PLANO = ${JSON.stringify(plano)};</script><script type="module" src="/fonte/videos.js"></script></body></html>`;
}

// Um servidor só para o navegador: as letras, o logótipo, as capturas, as peças e os vídeos (que voltam por POST)
function servir({ capturas, camadas, pecas, posicoes }) {
  const porId = new Map(pecas.map((peca) => [peca.id, peca]));
  const servidor = http.createServer((pedido, resposta) => {
    const [, pasta, ...resto] = new URL(pedido.url, 'http://local').pathname.split('/');
    const nome = decodeURIComponent(resto.join('/'));
    const ficheiroDe = (raiz) => {
      const ficheiro = path.resolve(raiz, nome);
      if (!ficheiro.startsWith(path.resolve(raiz) + path.sep) || !fs.existsSync(ficheiro)) return resposta.writeHead(404).end();
      resposta.writeHead(200, { 'content-type': TIPOS[path.extname(ficheiro)] ?? 'application/octet-stream' }).end(fs.readFileSync(ficheiro));
    };
    const html = (texto) => resposta.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(texto);

    if (pasta === 'letras') return ficheiroDe(path.join(PARTILHADO, 'letras'));
    if (pasta === 'marca') return ficheiroDe(path.join(PARTILHADO, 'marca'));
    if (pasta === 'capturas') return ficheiroDe(capturas);
    if (pasta === 'camadas') return ficheiroDe(camadas);
    if (pasta === 'fonte') return ficheiroDe(__dirname);
    if (pasta === 'fotografias') return ficheiroDe(path.join(__dirname, 'fotografias'));
    if (pasta === 'peca' && porId.has(nome)) return html(paginaHtml(porId.get(nome)));
    if (pasta === 'video') return html(paginaDoVideo(VIDEOS.find((video) => video.nome === nome), posicoes));
    if (pasta === 'guardar' && pedido.method === 'POST') {
      const destino = path.resolve(MARKETING, nome);
      if (!destino.startsWith(MARKETING + path.sep)) return resposta.writeHead(400).end();
      const partes = [];
      pedido.on('data', (parte) => partes.push(parte));
      pedido.on('end', () => {
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fs.writeFileSync(destino, Buffer.concat(partes));
        resposta.writeHead(204).end();
      });
      return;
    }
    resposta.writeHead(404).end();
  });
  return new Promise((resolver) => servidor.listen(0, '127.0.0.1', () => resolver(servidor)));
}

(async () => {
  const escolhas = opcoes(process.argv.slice(2));
  if (escolhas.video && !VIDEOS.some((video) => video.nome === escolhas.video)) {
    throw new Error(`Não há o vídeo "${escolhas.video}". Há: ${VIDEOS.map((video) => video.nome).join(', ')}.`);
  }
  const temporaria = fs.mkdtempSync(path.join(os.tmpdir(), 'consultorio-marketing-'));
  let navegador;
  let servidor;
  try {
    let capturas = escolhas.capturas && path.resolve(escolhas.capturas);
    if (!capturas) {
      console.log('A tirar as capturas do produto (na app de testes, com dados inventados)...');
      capturas = path.join(temporaria, 'capturas');
      await capturarProduto(capturas);
    }
    const posicoes = JSON.parse(fs.readFileSync(path.join(capturas, 'posicoes.json'), 'utf8'));
    const camadas = path.join(temporaria, 'camadas');
    fs.mkdirSync(camadas);
    const pecas = todasAsPecas();
    servidor = await servir({ capturas, camadas, pecas, posicoes });
    const base = `http://127.0.0.1:${servidor.address().port}`;
    navegador = await abrirNavegador({ porta: 9352 });

    console.log('A desenhar as imagens...');
    for (const peca of pecas) {
      const camada = !peca.destino;
      if (escolhas.video && !camada) continue;
      if (escolhas.so && !camada && !escolhas.so.split(',').some((nome) => peca.id.includes(nome))) continue;
      if (camada && escolhas.semVideos) continue;
      await navegador.abrir(`${base}/peca/${encodeURIComponent(peca.id)}`, { largura: peca.largura, altura: peca.altura, transparente: peca.transparente });
      const destino = camada ? path.join(camadas, `${peca.id}.png`) : path.join(MARKETING, peca.destino);
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      fs.writeFileSync(destino, await navegador.capturar());
      if (!camada) console.log(`  ${peca.destino}`);
    }

    if (!escolhas.semVideos) {
      for (const video of VIDEOS) {
        if (escolhas.video && video.nome !== escolhas.video) continue;
        await navegador.abrir(`${base}/video/${video.nome}`, { largura: 1080, altura: 1920 });
        if (escolhas.previas) {
          fs.mkdirSync(escolhas.previas, { recursive: true });
          for (const t of video.previas) {
            await navegador.avaliar(`window.mostrar(${t})`);
            fs.writeFileSync(path.join(escolhas.previas, `${video.nome}-${String(t).replace('.', '_')}.png`), await navegador.capturar());
          }
          console.log(`  prévias de ${video.nome} em ${escolhas.previas}`);
          continue;
        }
        console.log(`A gravar ${video.destino}...`);
        const { bytes, imagens, chaves } = await navegador.avaliar('window.gravar()');
        console.log(`  ${(bytes / 1e6).toFixed(1)} MB, ${imagens} imagens (${chaves} completas)`);
      }
    }
  } finally {
    await navegador?.fechar();
    servidor?.close();
    fs.rmSync(temporaria, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
})().catch((erro) => {
  console.error(erro);
  process.exitCode = 1;
});
