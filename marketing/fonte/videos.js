// Os vídeos do Instagram (1080 × 1920, 30 imagens por segundo). Cada imagem desenha-se num canvas, com as capturas do
// produto e as camadas de texto já feitas, e o WebCodecs codifica-a em H.264. O gerar.cjs abre /video/<nome> e chama
// window.gravar(), que envia o MP4 ao gerador; window.mostrar(t) desenha só o instante t, para rever.
import { mp4 } from './mp4.js';

const FPS = 30;
const LARGURA = 1080;
const ALTURA = 1920;
const PINHO = '#14352D';
const LINHO = '#F1ECE3';
const PLANO = window.PLANO;

const limitar = (valor) => Math.min(1, Math.max(0, valor));
const entre = (t, inicio, fim) => limitar((t - inicio) / (fim - inicio));
const suave = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

const imagens = {};
const carregar = async (nome, url) => {
  const resposta = await fetch(url);
  if (resposta.ok) imagens[nome] = await createImageBitmap(await resposta.blob());
};

// A cor do canto de cima de uma imagem: a barra de estado do telemóvel fica da mesma cor
function corDoTopo(imagem) {
  const tela = new OffscreenCanvas(1, 1);
  const ctx = tela.getContext('2d');
  ctx.drawImage(imagem, 6, 3, 1, 1, 0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

function fundo(ctx, cor) {
  ctx.fillStyle = cor;
  ctx.fillRect(0, 0, LARGURA, ALTURA);
}

// Troca uma imagem opaca por outra: a nova aparece por cima da antiga
function trocar(ctx, p, antiga, nova) {
  if (p < 1) antiga();
  if (p > 0) {
    ctx.save();
    ctx.globalAlpha *= p;
    nova();
    ctx.restore();
  }
}

// Troca uma camada transparente por outra: uma desaparece enquanto a outra aparece
function trocarTransparente(ctx, p, antiga, nova) {
  for (const [alfa, desenhar] of [[1 - p, antiga], [p, nova]]) {
    if (alfa <= 0) continue;
    ctx.save();
    ctx.globalAlpha *= alfa;
    desenhar();
    ctx.restore();
  }
}

// Uma página (captura com 390 px do CSS de largura) a encher a área, deslizada "topo" px do CSS
function pagina(ctx, area, imagem, topo = 0) {
  const escala = area.largura / imagem.width;
  const altura = Math.min(area.altura / escala, imagem.height);
  const inicio = Math.min((topo * imagem.width) / 390, imagem.height - altura);
  ctx.drawImage(imagem, 0, inicio, imagem.width, altura, area.x, area.y, area.largura, altura * escala);
}

// O site deslizado, com o cabeçalho (que fica em cima) e a barra de baixo (que fica em baixo) por cima
function site(ctx, area, nome, topo) {
  pagina(ctx, area, imagens[nome], topo);
  const escala = area.largura / imagens[nome].width;
  const cabecalho = imagens[`${nome}-cabecalho`];
  const barra = imagens[`${nome}-barra`];
  if (cabecalho) ctx.drawImage(cabecalho, area.x, area.y, area.largura, cabecalho.height * escala);
  if (barra) ctx.drawImage(barra, area.x, area.y + area.altura - barra.height * escala, area.largura, barra.height * escala);
}

// O telemóvel: o conteúdo recortado no ecrã, a barra de estado e a moldura por cima
function telemovel(ctx, nome, { cor, desenhar }) {
  const g = PLANO.telemoveis[nome];
  const x = g.x + g.moldura;
  const y = g.y + g.moldura;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, g.ecra, g.barra + g.conteudo, g.raioEcra);
  ctx.clip();
  ctx.fillStyle = cor;
  ctx.fillRect(x, y, g.ecra, g.barra);
  ctx.beginPath();
  ctx.rect(x, y + g.barra, g.ecra, g.conteudo);
  ctx.clip();
  desenhar({ x, y: y + g.barra, largura: g.ecra, altura: g.conteudo });
  ctx.restore();
  ctx.drawImage(imagens[`barra-${nome}`], x, y);
  ctx.drawImage(imagens[`moldura-${nome}`], g.x - PLANO.margem, g.y - PLANO.margem);
}

// Junta as cenas, com uma transição entre cada uma: [{ inicio, desenhar(ctx, t) }]
const telaDaTransicao = new OffscreenCanvas(LARGURA, ALTURA);
function cenas(lista, transicao = 0.45) {
  return (ctx, t) => {
    const i = lista.findLastIndex((cena) => t >= cena.inicio);
    const atual = lista[i];
    const p = i > 0 ? entre(t, atual.inicio, atual.inicio + transicao) : 1;
    if (p >= 1) return atual.desenhar(ctx, t - atual.inicio);
    lista[i - 1].desenhar(ctx, t - lista[i - 1].inicio);
    const outro = telaDaTransicao.getContext('2d');
    atual.desenhar(outro, t - atual.inicio);
    ctx.save();
    ctx.globalAlpha = suave(p);
    ctx.drawImage(telaDaTransicao, 0, 0);
    ctx.restore();
  };
}

// ---------- Publicação 3: um site a nascer (30 segundos) ----------

const ESTADOS = 12;
const POR_ESTADO = 1.4;
const CARTAO = { x: 60, y: 262, largura: 960, altura: 700, raio: 44, margem: 44 };

function cartaoDoAssistente(ctx, n, corCartao) {
  const { x, y, largura, altura, raio, margem } = CARTAO;
  ctx.fillStyle = corCartao;
  ctx.beginPath();
  ctx.roundRect(x, y, largura, altura, raio);
  ctx.fill();
  const progresso = imagens[`comecar-${n}-progresso`];
  const perguntas = imagens[`comecar-${n}-perguntas`];
  const util = largura - 2 * margem;
  const escala = util / Math.max(perguntas.width, progresso.width);
  ctx.drawImage(progresso, x + margem, y + margem, progresso.width * escala, progresso.height * escala);
  // A pergunta, mais pequena se for alta, mas nunca menos de 3/4: o que sobrar desvanece em baixo
  const topo = y + margem + progresso.height * escala + 24;
  const disponivel = y + altura - margem - topo;
  const escalaDaPergunta = Math.max(Math.min(escala, disponivel / perguntas.height), escala * 0.75);
  ctx.drawImage(perguntas, x + margem, topo, perguntas.width * escalaDaPergunta, perguntas.height * escalaDaPergunta);
  if (perguntas.height * escalaDaPergunta > disponivel + 2) {
    const fim = y + altura - margem;
    const gradiente = ctx.createLinearGradient(0, fim - 160, 0, fim);
    gradiente.addColorStop(0, `${corCartao.replace('rgb', 'rgba').replace(')', ', 0)')}`);
    gradiente.addColorStop(1, corCartao);
    ctx.fillStyle = gradiente;
    ctx.fillRect(x, fim - 160, largura, y + altura - (fim - 160));
  }
}

function assistente(ctx, t) {
  fundo(ctx, LINHO);
  const n = Math.min(ESTADOS - 1, Math.floor(t / POR_ESTADO));
  const p = n > 0 ? suave(entre(t, n * POR_ESTADO, n * POR_ESTADO + 0.24)) : 1;
  const anterior = Math.max(0, n - 1);

  const metade = suave(entre(t, 6 * POR_ESTADO, 6 * POR_ESTADO + 0.4));
  trocarTransparente(ctx, metade, () => ctx.drawImage(imagens['reel-legenda-perguntas'], 0, 92), () => ctx.drawImage(imagens['reel-legenda-site'], 0, 92));

  const corCartao = corDoTopo(imagens['comecar-0-perguntas']);
  const { x, y, largura, altura, raio } = CARTAO;
  ctx.save();
  ctx.shadowColor = 'rgba(20, 53, 45, 0.22)';
  ctx.shadowBlur = 80;
  ctx.shadowOffsetY = 34;
  ctx.fillStyle = corCartao;
  ctx.beginPath();
  ctx.roundRect(x, y, largura, altura, raio);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, largura, altura, raio);
  ctx.clip();
  trocar(ctx, p, () => cartaoDoAssistente(ctx, anterior, corCartao), () => cartaoDoAssistente(ctx, n, corCartao));
  ctx.restore();

  telemovel(ctx, 'assistente', {
    cor: corDoTopo(imagens['comecar-0-site']),
    desenhar: (area) =>
      trocar(ctx, p, () => pagina(ctx, area, imagens[`comecar-${anterior}-site`]), () => pagina(ctx, area, imagens[`comecar-${n}-site`])),
  });
}

function abertura(ctx, t) {
  fundo(ctx, PINHO);
  const zoom = 1.06 - 0.06 * suave(entre(t, 0, 2.8));
  ctx.save();
  ctx.translate(LARGURA / 2, ALTURA / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-LARGURA / 2, -ALTURA / 2);
  ctx.drawImage(imagens['reel-abertura'], 0, 0);
  ctx.restore();
}

function sitePronto(ctx, t) {
  fundo(ctx, LINHO);
  ctx.drawImage(imagens['reel-legenda-pronto'], 0, 150);
  const topo = 1650 * suave(entre(t, 1, 4.9));
  telemovel(ctx, 'site', { cor: corDoTopo(imagens['site-inteiro-cabecalho']), desenhar: (area) => site(ctx, area, 'site-inteiro', topo) });
}

function fecho(ctx) {
  ctx.drawImage(imagens['reel-fecho'], 0, 0);
}

const REEL = {
  duracao: 30,
  imagens: [
    'reel-abertura', 'reel-legenda-perguntas', 'reel-legenda-site', 'reel-legenda-pronto', 'reel-fecho',
    'moldura-assistente', 'barra-assistente', 'moldura-site', 'barra-site',
  ],
  capturas: ['site-inteiro', 'site-inteiro-cabecalho', 'site-inteiro-barra', ...Array.from({ length: ESTADOS }, (_, n) => [`comecar-${n}-progresso`, `comecar-${n}-perguntas`, `comecar-${n}-site`]).flat()],
  desenhar: cenas([
    { inicio: 0, desenhar: abertura },
    { inicio: 2.6, desenhar: assistente },
    { inicio: 2.6 + ESTADOS * POR_ESTADO + 0.2, desenhar: sitePronto },
    { inicio: 25.4, desenhar: fecho },
  ]),
};

// ---------- Story 4: as vagas num toque (10 segundos) ----------

function toque(ctx, area, t) {
  const { x, y } = PLANO.posicoes.toqueSemVagas;
  const escala = area.largura / 390;
  const cx = area.x + x * escala;
  const cy = area.y + y * escala;
  const visivel = entre(t, 1.1, 1.3) * (1 - entre(t, 1.9, 2.2));
  if (visivel > 0) {
    const raio = 34 * (1 - 0.14 * entre(t, 1.5, 1.62));
    ctx.fillStyle = `rgba(20, 53, 45, ${0.26 * visivel})`;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * visivel})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, raio, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  const onda = entre(t, 1.6, 2.25);
  if (onda > 0 && onda < 1) {
    ctx.strokeStyle = `rgba(20, 53, 45, ${0.4 * (1 - onda)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 34 + 80 * suave(onda), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function vagas(ctx, t) {
  fundo(ctx, LINHO);
  const paraOSite = suave(entre(t, 3.6, 4.1));
  trocarTransparente(ctx, paraOSite, () => ctx.drawImage(imagens['vagas-titulo-app'], 0, 236), () => ctx.drawImage(imagens['vagas-titulo-site'], 0, 236));

  const alvo = PLANO.posicoes.contactos.y - PLANO.posicoes['site-sem-vagas-inteiro-cabecalho'].altura;
  const topo = alvo * suave(entre(t, 5, 7.6));
  const semVagas = suave(entre(t, 1.66, 1.82));
  telemovel(ctx, 'vagas', {
    cor: paraOSite < 0.5 ? corDoTopo(imagens['app-vagas']) : corDoTopo(imagens['site-sem-vagas-inteiro-cabecalho']),
    desenhar: (area) => {
      trocar(
        ctx,
        paraOSite,
        () => {
          trocar(ctx, semVagas, () => pagina(ctx, area, imagens['app-vagas']), () => pagina(ctx, area, imagens['app-sem-vagas']));
          toque(ctx, area, t);
        },
        () => site(ctx, area, 'site-sem-vagas-inteiro', topo),
      );
    },
  });
}

const VAGAS = {
  duracao: 10,
  imagens: ['vagas-titulo-app', 'vagas-titulo-site', 'moldura-vagas', 'barra-vagas'],
  capturas: ['app-vagas', 'app-sem-vagas', 'site-sem-vagas-inteiro', 'site-sem-vagas-inteiro-cabecalho', 'site-sem-vagas-inteiro-barra'],
  desenhar: vagas,
};

// ---------- Gravar ----------

const VIDEO = { reel: REEL, vagas: VAGAS }[PLANO.nome];
const tela = document.getElementById('tela');
const contexto = tela.getContext('2d');
let preparado;
const preparar = () =>
  (preparado ??= Promise.all([
    ...VIDEO.imagens.map((nome) => carregar(nome, `/camadas/${nome}.png`)),
    ...VIDEO.capturas.map((nome) => carregar(nome, `/capturas/${nome}.png`)),
  ]));

async function configuracao() {
  // O perfil Baseline não tem imagens B: as amostras saem pela ordem em que se mostram, como o mp4.js precisa
  for (const codec of ['avc1.42002a', 'avc1.420028']) {
    const opcoes = { codec, width: LARGURA, height: ALTURA, bitrate: 8_000_000, framerate: FPS, avc: { format: 'avc' }, latencyMode: 'quality', bitrateMode: 'variable' };
    if ((await VideoEncoder.isConfigSupported(opcoes).catch(() => ({}))).supported) return opcoes;
  }
  throw new Error('Este navegador não codifica H.264.');
}

window.mostrar = async (t) => {
  await preparar();
  VIDEO.desenhar(contexto, t);
  return true;
};

window.gravar = async () => {
  await preparar();
  const amostras = [];
  let avcC = null;
  let falha = null;
  const codificador = new VideoEncoder({
    output: (pedaco, extra) => {
      const descricao = extra?.decoderConfig?.description;
      if (descricao) avcC = new Uint8Array(ArrayBuffer.isView(descricao) ? descricao.buffer.slice(descricao.byteOffset, descricao.byteOffset + descricao.byteLength) : descricao);
      const dados = new Uint8Array(pedaco.byteLength);
      pedaco.copyTo(dados);
      amostras.push({ dados, chave: pedaco.type === 'key' });
    },
    error: (erro) => (falha = erro),
  });
  codificador.configure(await configuracao());

  const total = Math.round(VIDEO.duracao * FPS);
  for (let i = 0; i < total; i++) {
    VIDEO.desenhar(contexto, i / FPS);
    const imagem = new VideoFrame(tela, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    codificador.encode(imagem, { keyFrame: i % (FPS * 2) === 0 });
    imagem.close();
    while (codificador.encodeQueueSize > 6) await new Promise((resolver) => setTimeout(resolver, 4));
    if (falha) throw falha;
  }
  await codificador.flush();
  codificador.close();
  if (falha) throw falha;
  if (!avcC) throw new Error('O codificador não deu a configuração do H.264.');

  const ficheiro = mp4({ largura: LARGURA, altura: ALTURA, fps: FPS, avcC, amostras });
  const resposta = await fetch(`/guardar/${PLANO.destino}`, { method: 'POST', body: ficheiro });
  if (!resposta.ok) throw new Error(`O gerador não guardou o vídeo (${resposta.status}).`);
  return { bytes: ficheiro.length, imagens: amostras.length, chaves: amostras.filter((amostra) => amostra.chave).length };
};
