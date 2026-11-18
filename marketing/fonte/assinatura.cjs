// A assinatura dos emails do ola@consultorioaberto.pt: um cartão com o ícone, o nome, os contactos e uma faixa da marca
// que leva à página (?de=assinatura, para se ver no painel quem veio pelos emails). O cartão é pinho, com o texto claro:
// o modo escuro dos programas de email (e do telemóvel) muda os fundos claros, mas deixa os escuros como estão.
//
//   node marketing/fonte/assinatura.cjs
//
// Escreve:
//   - as imagens, em app/public/ (os programas de email vão buscá-las a consultorioaberto.pt, por isso só aparecem
//     com o site no ar e atualizado): assinatura.png, assinatura-faixa.png, assinatura-email.png e assinatura-site.png;
//   - marketing/assinatura/pessoal.html e geral.html, para abrir no navegador, copiar e colar no programa de email;
//   - marketing/assinatura/previsao.png, para ver como fica.
//
// Precisa do Edge ou do Chrome (como o gerar.cjs), mas não da app.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const RAIZ = path.resolve(__dirname, '../..');
const { abrirNavegador, esperar } = require('./navegador.cjs');
const sharp = require(path.join(RAIZ, 'app/node_modules/sharp'));

const PINHO = '#14352D';
const PINHO_CLARO = '#1F4A3F';
const PAPEL = '#FAF7F2';
const SALVA = '#DCE6D5';
const ALPERCE = '#F2A65A';

const SITE = 'https://consultorioaberto.pt';
const LIGACAO = `${SITE}/?de=assinatura`;
const PUBLICO = path.join(RAIZ, 'app/public');
const DESTINO = path.join(RAIZ, 'marketing/assinatura');

// A faixa, em px do CSS (a imagem sai com o dobro, para os ecrãs de alta densidade)
const FAIXA = { largura: 412, altura: 132 };
const CARTAO = FAIXA.largura + 16;

const ASSINATURAS = [
  { ficheiro: 'pessoal', nome: 'António Figueiras', linha: 'Fundador do Consultório Aberto' },
  { ficheiro: 'geral', nome: 'Consultório <i>Aberto</i>', linha: 'Sites para psicólogos' },
];

const letra = (nome) => `data:font/woff2;base64,${fs.readFileSync(path.join(RAIZ, 'app/modelos/partilhado/letras', nome)).toString('base64')}`;

// ---------- As imagens ----------

// O símbolo num quadrado de cantos redondos, em pinho claro (para se destacar do cartão pinho)
async function icone() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="168" height="168" viewBox="0 0 168 168"><rect width="168" height="168" rx="40" fill="${PINHO_CLARO}"/><g transform="translate(46.3 37.6) scale(1.1)"><g transform="translate(-11 -8.61)"><path d="M64.06 41.93A27 27 0 1 1 37.47 33.8" fill="none" stroke="${PAPEL}" stroke-width="12" stroke-linecap="round"/><path d="M77.41 19.32Q72.61 24.42 66.89 28.46A2.1 2.1 0 0 1 63.5 26.26Q64.87 19.39 67.58 12.93A6.1 6.1 0 1 1 77.41 19.32Z" fill="${ALPERCE}"/></g></g></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(PUBLICO, 'assinatura.png'));
}

// Os ícones dos contactos: um círculo pinho claro com o desenho a papel
async function iconeDeContacto(ficheiro, desenho) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 20 20"><circle cx="10" cy="10" r="10" fill="${PINHO_CLARO}"/><g fill="none" stroke="${PAPEL}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${desenho}</g></svg>`;
  await sharp(Buffer.from(svg)).resize(40, 40).png().toFile(path.join(PUBLICO, ficheiro));
}

// A faixa: a frase da página principal, o botão e o símbolo grande a sair do canto
const paginaDaFaixa = () => `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>Faixa</title><style>
@font-face { font-family: 'Instrument Serif'; src: url(${letra('instrument-serif.woff2')}); }
@font-face { font-family: 'Instrument Serif'; font-style: italic; src: url(${letra('instrument-serif-italico.woff2')}); }
@font-face { font-family: 'Instrument Sans'; font-weight: 400 700; src: url(${letra('instrument-sans.woff2')}); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: transparent; }
.faixa { position: relative; width: ${FAIXA.largura}px; height: ${FAIXA.altura}px; overflow: hidden; border-radius: 14px; background: ${PINHO_CLARO}; color: ${PAPEL}; }
.simbolo { position: absolute; right: 16px; top: 14px; width: 118px; }
h1 { position: absolute; z-index: 0; left: 20px; top: 16px; font-family: 'Instrument Serif', serif; font-weight: 400; font-size: 30px; line-height: 1; letter-spacing: -0.015em; }
h1 em { position: relative; font-style: italic; white-space: nowrap; }
h1 em svg { position: absolute; z-index: -1; left: -2%; bottom: 0.1em; width: 104%; height: 0.15em; color: ${ALPERCE}; }
.botao { position: absolute; left: 20px; bottom: 16px; display: inline-flex; align-items: center; gap: 7px; height: 27px; padding: 0 12px 0 13px; border-radius: 999px; background: ${ALPERCE}; color: ${PINHO}; font: 600 12.5px/1 'Instrument Sans', sans-serif; }
.botao svg { display: block; width: 13px; height: 13px; }
</style></head><body>
<div class="faixa">
  <svg class="simbolo" viewBox="11 8.61 68.51 84.39" aria-hidden="true"><path d="M64.06 41.93A27 27 0 1 1 37.47 33.8" fill="none" stroke="${PINHO}" stroke-width="12" stroke-linecap="round"/><path d="M77.41 19.32Q72.61 24.42 66.89 28.46A2.1 2.1 0 0 1 63.5 26.26Q64.87 19.39 67.58 12.93A6.1 6.1 0 1 1 77.41 19.32Z" fill="${ALPERCE}"/></svg>
  <h1>O teu consultório,<br><em>aberto<svg viewBox="0 0 220 24" preserveAspectRatio="none"><path d="M4 17c40-9 102-14 212-6" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg></em> na internet.</h1>
  <div class="botao">Vê o teu site em segundos<svg viewBox="0 0 14 14"><path d="M2.5 7h9M8 3.2 11.8 7 8 10.800" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
</div>
</body></html>`;

// ---------- O HTML da assinatura (tabelas e estilos na própria etiqueta, como os programas de email pedem) ----------

const assinatura = ({ nome, linha }, imagem = (ficheiro) => `${SITE}/${ficheiro}`) => {
  const texto = `font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;`;
  const contacto = (ficheiro, alt, url, rotulo, primeiro) => `
          <td style="vertical-align:middle;padding:0 7px 0 ${primeiro ? 0 : 16}px;"><img src="${imagem(ficheiro)}" width="20" height="20" alt="${alt}" style="display:block;border:0;width:20px;height:20px;"></td>
          <td style="vertical-align:middle;${texto}white-space:nowrap;"><a href="${url}" style="color:${PAPEL};text-decoration:none;">${rotulo}</a></td>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="${CARTAO}" bgcolor="${PINHO}" style="width:${CARTAO}px;max-width:100%;border-collapse:separate;background:${PINHO};background-color:${PINHO};border-radius:20px;">
  <tr>
    <td bgcolor="${PINHO}" style="padding:18px 20px 15px 20px;background-color:${PINHO};border-radius:20px 20px 0 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="vertical-align:middle;padding:0 14px 0 0;"><a href="${LIGACAO}" style="text-decoration:none;"><img src="${imagem('assinatura.png')}" width="52" height="52" alt="Consultório Aberto" style="display:block;border:0;width:52px;height:52px;border-radius:12px;"></a></td>
          <td style="vertical-align:middle;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:26px;color:${PAPEL};">${nome}</div>
            <div style="${texto}color:${SALVA};">${linha}</div>
          </td>
        </tr>
      </table>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;">
        <tr>${contacto('assinatura-email.png', 'Email', 'mailto:ola@consultorioaberto.pt', 'ola@consultorioaberto.pt', true)}${contacto('assinatura-site.png', 'Site', LIGACAO, '<b>consultorioaberto.pt</b>', false)}
        </tr>
      </table>
    </td>
  </tr>
  <tr>
    <td bgcolor="${PINHO}" style="padding:0 7px 7px 7px;background-color:${PINHO};border-radius:0 0 20px 20px;"><a href="${LIGACAO}" style="text-decoration:none;"><img src="${imagem('assinatura-faixa.png')}" width="${FAIXA.largura}" alt="O teu consultório, aberto na internet. Vê o teu site em segundos, em consultorioaberto.pt" style="display:block;border:0;width:100%;max-width:${FAIXA.largura}px;height:auto;border-radius:14px;"></a></td>
  </tr>
</table>`;
};

const pagina = (dados) => `<!doctype html>
<html lang="pt-PT">
<head><meta charset="utf-8"><title>Assinatura</title></head>
<body style="margin:24px;background:#ffffff;">
<!-- Feita por marketing/fonte/assinatura.cjs. Para a usar: abre este ficheiro no navegador, carrega em Ctrl+A e Ctrl+C,
     e cola no campo da assinatura do programa de email. As imagens vêm de consultorioaberto.pt. -->
${assinatura(dados)}
</body>
</html>
`;

(async () => {
  fs.mkdirSync(DESTINO, { recursive: true });
  await icone();
  await iconeDeContacto('assinatura-email.png', '<rect x="5.1" y="6.5" width="9.8" height="7" rx="1.5"/><path d="M5.6 7.6 10 10.800 14.4 7.6"/>');
  await iconeDeContacto('assinatura-site.png', '<circle cx="10" cy="10" r="4.700"/><ellipse cx="10" cy="10" rx="2" ry="4.700"/><path d="M5.3 10h9.4"/>');

  const temporaria = fs.mkdtempSync(path.join(os.tmpdir(), 'consultorio-assinatura-'));
  const navegador = await abrirNavegador({ porta: 9354 });
  try {
    // A faixa, com os cantos transparentes
    const faixa = path.join(temporaria, 'faixa.html');
    fs.writeFileSync(faixa, paginaDaFaixa());
    await navegador.abrir(pathToFileURL(faixa).href, { largura: FAIXA.largura, altura: FAIXA.altura, escala: 2, transparente: true });
    await esperar(200);
    fs.writeFileSync(path.join(PUBLICO, 'assinatura-faixa.png'), await navegador.capturar({ largura: FAIXA.largura, altura: FAIXA.altura }));

    // As assinaturas, para copiar
    for (const dados of ASSINATURAS) fs.writeFileSync(path.join(DESTINO, `${dados.ficheiro}.html`), pagina(dados));

    // A previsão: as duas num email, com as imagens daqui (as do site só aparecem com ele no ar)
    const local = (ficheiro) => `data:image/png;base64,${fs.readFileSync(path.join(PUBLICO, ficheiro)).toString('base64')}`;
    const email = (dados) => `<div style="padding:26px 30px 30px;font:14px/1.5 Arial,sans-serif;color:#222;"><p style="margin:0 0 18px;">Olá Marta,<br><br>Obrigado pela conversa de hoje. Fico à espera das tuas notas.<br><br>Um abraço,</p>${assinatura(dados, local)}</div>`;
    const previsao = path.join(temporaria, 'previsao.html');
    fs.writeFileSync(previsao, `<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0;background:#fff;">${ASSINATURAS.map(email).join('<div style="height:1px;background:#e6e6e6;"></div>')}</body></html>`);
    await navegador.abrir(pathToFileURL(previsao).href, { largura: 500, altura: 800, escala: 2 });
    const altura = await navegador.avaliar('document.documentElement.scrollHeight');
    fs.writeFileSync(path.join(DESTINO, 'previsao.png'), await navegador.capturar({ largura: 500, altura }));
    console.log('app/public/assinatura*.png, marketing/assinatura/pessoal.html, geral.html e previsao.png');
  } finally {
    await navegador.fechar();
    fs.rmSync(temporaria, { recursive: true, force: true });
  }
})();
