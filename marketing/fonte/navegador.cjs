// O Edge (ou o Chrome) sem janela, comandado pelo protocolo de depuração: abrir páginas, correr código e tirar capturas.
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const EXECUTAVEL = [
  process.env.NAVEGADOR,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
]
  .filter(Boolean)
  .find((caminho) => fs.existsSync(caminho));

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

async function ligar(url) {
  const ws = new WebSocket(url);
  await new Promise((resolver, rejeitar) => {
    ws.addEventListener('open', resolver, { once: true });
    ws.addEventListener('error', () => rejeitar(new Error(`Não consegui ligar a ${url}`)), { once: true });
  });
  let n = 0;
  const pedir = (method, params = {}) =>
    new Promise((resolver, rejeitar) => {
      const id = ++n;
      const ouvir = (evento) => {
        const mensagem = JSON.parse(evento.data);
        if (mensagem.id !== id) return;
        ws.removeEventListener('message', ouvir);
        if (mensagem.error) rejeitar(new Error(`${method}: ${mensagem.error.message}`));
        else resolver(mensagem.result);
      };
      ws.addEventListener('message', ouvir);
      ws.send(JSON.stringify({ id, method, params }));
    });
  return { ws, pedir };
}

/** Arranca o navegador. Devolve { pedir, avaliar, abrir, capturar, fechar }. */
async function abrirNavegador({ porta = 9351 } = {}) {
  if (!EXECUTAVEL) throw new Error('Não encontrei o Edge nem o Chrome. Indica o caminho com NAVEGADOR=<caminho do executável>.');
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'consultorio-navegador-'));
  const processo = spawn(
    EXECUTAVEL,
    ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', `--remote-debugging-port=${porta}`, `--user-data-dir=${perfil}`, 'about:blank'],
    { stdio: 'ignore' },
  );
  const terminou = new Promise((resolver) => processo.once('exit', resolver));

  let separadores;
  for (let i = 0; i < 100 && !separadores; i++) {
    await esperar(200);
    separadores = await fetch(`http://127.0.0.1:${porta}/json/list`).then((r) => r.json()).catch(() => null);
  }
  if (!separadores) throw new Error('O navegador não arrancou.');
  const { ws, pedir } = await ligar(separadores.find((separador) => separador.type === 'page').webSocketDebuggerUrl);

  const avaliar = async (expressao) => {
    const resposta = await pedir('Runtime.evaluate', { expression: expressao, awaitPromise: true, returnByValue: true });
    if (resposta.exceptionDetails) throw new Error(`Erro na página: ${resposta.exceptionDetails.exception?.description ?? resposta.exceptionDetails.text}`);
    return resposta.result?.value;
  };

  // Abre a página com este ecrã e espera pelas letras e pelas imagens (as "lazy" passam a carregar logo)
  const abrir = async (url, { largura, altura, escala = 1, movel = false, transparente = false }) => {
    await pedir('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: escala, mobile: movel });
    await pedir('Emulation.setDefaultBackgroundColorOverride', transparente ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
    await pedir('Page.navigate', { url });
    for (let i = 0; i < 100 && (await avaliar('document.readyState')) !== 'complete'; i++) await esperar(100);
    await avaliar(`(async () => {
      await document.fonts.ready;
      const imagens = [...document.images];
      for (const imagem of imagens) imagem.loading = 'eager';
      await Promise.race([
        Promise.all(imagens.map((imagem) => imagem.complete ? null : new Promise((r) => { imagem.onload = imagem.onerror = r; }))),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
      // E descodificadas: fora do ecrã, o browser podia pintá-las ainda vazias na captura (com escala 3, a equipa da
      // clínica saía em círculos de cor lisa)
      await Promise.race([
        Promise.all(imagens.map((imagem) => imagem.decode().catch(() => null))),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
      return true;
    })()`);
    await esperar(250);
  };

  // A captura de uma zona da página, em px do CSS a contar do topo da página (por omissão, o que está no ecrã), em PNG
  const capturar = async ({ x = 0, y = 0, largura, altura, escala = 1 } = {}) => {
    const opcoes = { format: 'png', captureBeyondViewport: Boolean(largura) };
    if (largura) opcoes.clip = { x, y, width: largura, height: altura, scale: escala };
    const { data } = await pedir('Page.captureScreenshot', opcoes);
    return Buffer.from(data, 'base64');
  };

  const fechar = async () => {
    // Fechar pelo protocolo fecha também os processos filhos. Matar o processo deixava-os abertos.
    try {
      const versao = await fetch(`http://127.0.0.1:${porta}/json/version`).then((r) => r.json());
      const navegador = await ligar(versao.webSocketDebuggerUrl);
      navegador.pedir('Browser.close').catch(() => {});
      await Promise.race([terminou, esperar(5000)]);
      navegador.ws.close();
    } catch {}
    ws.close();
    if (processo.exitCode === null) {
      if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(processo.pid), '/T', '/F'], { stdio: 'ignore' });
      else processo.kill('SIGKILL');
    }
    for (let tentativa = 0; fs.existsSync(perfil) && tentativa < 20; tentativa++) {
      try {
        fs.rmSync(perfil, { recursive: true, force: true });
      } catch {
        await esperar(500);
      }
    }
    if (fs.existsSync(perfil)) console.log(`(Não consegui apagar o perfil do navegador em ${perfil}.)`);
  };

  return { pedir, avaliar, abrir, capturar, fechar };
}

module.exports = { abrirNavegador, esperar };
