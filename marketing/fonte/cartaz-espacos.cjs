// O cartaz A4 para os espaços que alugam salas a psicólogos à hora (marketing/plano.md, «Canais novos»): um QR para a
// página, com a ligação de cada espaço, para se ver no painel quem trouxe inscritos. Só para psicólogos (até ao
// lançamento). Escreve o PDF para imprimir e uma imagem para ver ou enviar por mensagem.
//
//   node marketing/fonte/cartaz-espacos.cjs                         o cartaz geral (?de=espaco), em marketing/imagens/
//   node marketing/fonte/cartaz-espacos.cjs "Salas das Avenidas"    o de um espaço (?de=espaco-salas-das-avenidas), em
//                                                                   marketing/imagens/cartazes/
//
// Precisa do Edge ou do Chrome (como o gerar.cjs), mas não da app.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const RAIZ = path.resolve(__dirname, '../..');
const { abrirNavegador, esperar } = require('./navegador.cjs');
const QRCode = require(path.join(RAIZ, 'app/node_modules/qrcode'));
const sharp = require(path.join(RAIZ, 'app/node_modules/sharp'));

const PINHO = '#14352D';
const PAPEL = '#FAF7F2';
const LINHO = '#F1ECE3';
const ALPERCE = '#F2A65A';
const GRAFITE = '#4D5A54';

// O nome da campanha como o painel o guarda (lib/numeros/campanhas.js, limparOrigem): sem acentos, minúsculas, hífenes
const limpar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const espaco = process.argv.slice(2).join(' ').trim();
const origem = espaco ? `espaco-${limpar(espaco)}`.slice(0, 40).replace(/-+$/, '') : 'espaco';
const ligacao = `https://consultorioaberto.pt/?de=${origem}`;
const destino = espaco ? path.join(RAIZ, 'marketing/imagens/cartazes') : path.join(RAIZ, 'marketing/imagens');
const ficheiro = espaco ? `cartaz-${origem}` : 'cartaz-espacos';

const letra = (nome) => `data:font/woff2;base64,${fs.readFileSync(path.join(RAIZ, 'app/modelos/partilhado/letras', nome)).toString('base64')}`;
const logotipo = fs.readFileSync(path.join(RAIZ, 'app/modelos/partilhado/marca/logotipo-claro.svg'), 'utf8');
// O anel do símbolo, grande e quase da cor do fundo, a sair do canto (como nas peças do Instagram)
const ANEL = 'M64.06 41.93A27 27 0 1 1 37.47 33.8';

(async () => {
  const qr = await QRCode.toString(ligacao, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: PINHO, light: '#0000' } });
  const html = `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Cartaz</title><style>
@font-face { font-family: 'Instrument Serif'; src: url(${letra('instrument-serif.woff2')}); }
@font-face { font-family: 'Instrument Serif'; font-style: italic; src: url(${letra('instrument-serif-italico.woff2')}); }
@font-face { font-family: 'Instrument Sans'; font-weight: 400 700; src: url(${letra('instrument-sans.woff2')}); }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 210mm; height: 297mm; }
body { position: relative; overflow: hidden; background: ${PAPEL}; color: ${PINHO}; font-family: 'Instrument Sans', sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.anel { position: absolute; right: -58mm; top: -40mm; width: 170mm; }
.conteudo { position: relative; display: flex; flex-direction: column; height: 100%; padding: 22mm 20mm 18mm; }
.logotipo { width: 74mm; }
.logotipo svg { display: block; width: 100%; height: auto; }
h1 { margin-top: 30mm; font-family: 'Instrument Serif', serif; font-weight: 400; font-size: 22mm; line-height: 0.98; letter-spacing: -0.02em; }
h1 em { font-style: italic; color: ${PINHO}; }
.sub { margin-top: 9mm; max-width: 150mm; font-size: 5.6mm; line-height: 1.45; color: ${GRAFITE}; }
.sub strong { color: ${PINHO}; font-weight: 600; }
.qr { display: flex; align-items: center; gap: 10mm; margin-top: auto; padding: 9mm; border-radius: 7mm; background: ${LINHO}; }
.qr__codigo { flex: none; width: 58mm; height: 58mm; padding: 4mm; border-radius: 3mm; background: #fff; }
.qr__codigo svg { display: block; width: 100%; height: 100%; }
.qr__texto { font-size: 5mm; line-height: 1.4; color: ${GRAFITE}; }
.qr__chamada { margin-bottom: 3mm; font-family: 'Instrument Serif', serif; font-size: 10mm; line-height: 1.05; color: ${PINHO}; }
.qr__endereco { margin-top: 3mm; font-weight: 600; color: ${PINHO}; }
.rodape { margin-top: 8mm; font-size: 3.6mm; color: ${GRAFITE}; }
.rodape b { display: inline-block; width: 2.2mm; height: 2.2mm; margin-right: 2mm; border-radius: 50%; background: ${ALPERCE}; }
</style></head><body>
<svg class="anel" viewBox="11 8.21 68.74 84.79" aria-hidden="true"><path d="${ANEL}" fill="none" stroke="${LINHO}" stroke-width="12" stroke-linecap="round"/></svg>
<div class="conteudo">
  <div class="logotipo">${logotipo}</div>
  <h1>Sites para <em>psicólogos</em>, prontos em 3&nbsp;dias&nbsp;úteis.</h1>
  <p class="sub">Feitos para as regras da Ordem, com a cédula, o registo na ERS e o Livro de Reclamações à vista. As vagas mudam-se num toque, no telemóvel. <strong>Só pagas depois de veres o site e o aprovares.</strong></p>
  <div class="qr">
    <div class="qr__codigo" role="img" aria-label="Código QR para consultorioaberto.pt">${qr}</div>
    <div class="qr__texto">
      <p class="qr__chamada">Aponta a câmara e entra na lista.</p>
      <p>Abrimos em breve. Quem está na lista sabe primeiro e tem o preço de lançamento.</p>
      <p class="qr__endereco">consultorioaberto.pt</p>
    </div>
  </div>
  <p class="rodape"><b></b>Escreve o teu nome na página e vê o teu site em segundos. É grátis e sem compromisso.</p>
</div>
</body></html>`;

  const temporaria = fs.mkdtempSync(path.join(os.tmpdir(), 'consultorio-cartaz-'));
  const pagina = path.join(temporaria, 'cartaz.html');
  fs.writeFileSync(pagina, html);
  fs.mkdirSync(destino, { recursive: true });
  const navegador = await abrirNavegador({ porta: 9353 });
  try {
    // A4 a 96 px por polegada: 794 × 1123
    await navegador.abrir(pathToFileURL(pagina).href, { largura: 794, altura: 1123, escala: 3 });
    await esperar(300);
    const { data } = await navegador.pedir('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
    fs.writeFileSync(path.join(destino, `${ficheiro}.pdf`), Buffer.from(data, 'base64'));
    const png = await navegador.capturar();
    await sharp(png).resize({ width: 1240 }).png().toFile(path.join(destino, `${ficheiro}.png`));
    console.log(`${path.relative(RAIZ, path.join(destino, ficheiro))}.pdf e .png (o QR leva a ${ligacao})`);
  } finally {
    await navegador.fechar();
    fs.rmSync(temporaria, { recursive: true, force: true });
  }
})();
