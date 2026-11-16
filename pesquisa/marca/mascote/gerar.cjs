// A mascote "Ó" (as expressões, as cores das profissões, o fundo escuro) e o chat de apoio no telemóvel, num quadro.
// É uma ideia para depois do lançamento (ver LEIA-ME.md, nesta pasta). Desenha quadro.png aqui:
//   node pesquisa/marca/mascote/gerar.cjs
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const RAIZ = path.resolve(__dirname, '../../..');
const { abrirNavegador, esperar } = require(path.join(RAIZ, 'marketing/fonte/navegador.cjs'));
const { pathToFileURL } = require('node:url');

const LETRAS = path.join(RAIZ, 'app/modelos/partilhado/letras');
const letra = (nome) => `data:font/woff2;base64,${fs.readFileSync(path.join(LETRAS, nome)).toString('base64')}`;
const PROFISSOES = require(path.join(RAIZ, 'app/modelos/site/profissoes.json'));
const PINHO = '#14352D', ALPERCE = '#F2A65A', PAPEL = '#FAF7F2';

// ---------- A mascote: o anel do símbolo, os olhos e a boca dentro, e o acento como braço ----------
const ANEL = 'M64.06 41.93A27 27 0 1 1 37.47 33.8';
const ROSTOS = {
  ola: { olhos: 'pontos', boca: 'M37 66q7 6 14 0', braco: 'M66.68 25.08L73.74 14.21' },
  pensar: { olhos: 'cima', boca: 'M39 68h10', braco: 'M67.5 27L77 23' },
  contente: { olhos: 'fechados', boca: 'M36 65q8 9 16 0', braco: 'M66.68 25.08L70.5 9.5' },
  surpresa: { olhos: 'grandes', boca: 'O', braco: 'M66.68 25.08L76 17' },
  piscar: { olhos: 'piscar', boca: 'M37 66q7 6 14 0', braco: 'M66.68 25.08L73.74 14.21' },
  ups: { olhos: 'pontos', boca: 'M37 69q3.5-4 7 0t7 0', braco: 'M68 30L75 37' },
  dormir: { olhos: 'dormir', boca: 'M41 68h6', braco: 'M68 30h10', zzz: true },
};
// O braço tem a forma do acento do símbolo (desde 16/11/2026): uma cunha, fina junto ao anel e redonda na ponta, com os
// lados um pouco curvos (as medidas de pesquisa/marca/gerador/marca-v2.cjs). Cada pose dá o princípio e o fim do braço,
// como o traço de antes (M x y L x y, ou M x y h dx); a cunha ocupa o mesmo comprimento.
function cunha(d) {
  const n = d.match(/-?[\d.]+/g).map(Number);
  const a = [n[0], n[1]];
  const b = /h/.test(d) ? [n[0] + n[2], n[1]] : [n[2], n[3]];
  const comp = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / comp, (b[1] - a[1]) / comp];
  const v = [-u[1], u[0]];
  const r1 = 2.1;
  const r2 = 6.1;
  const s = [a[0] - 2.14 * u[0], a[1] - 2.14 * u[1]];
  const B = [b[0] - 0.6 * u[0], b[1] - 0.6 * u[1]];
  const D = Math.hypot(B[0] - s[0], B[1] - s[1]);
  const gama = Math.asin((r2 - r1) / D);
  const nor = (k) => [-Math.sin(gama) * u[0] + k * Math.cos(gama) * v[0], -Math.sin(gama) * u[1] + k * Math.cos(gama) * v[1]];
  const mais = (p, r, w) => [p[0] + r * w[0], p[1] + r * w[1]];
  const pt = (p) => p.map((x) => Number(x.toFixed(2))).join(' ');
  const lado = (p, q, w) => 'Q' + pt([(p[0] + q[0]) / 2 + 0.7 * w[0], (p[1] + q[1]) / 2 + 0.7 * w[1]]) + ' ' + pt(q);
  const b1 = mais(B, r2, nor(1));
  const s1 = mais(s, r1, nor(1));
  const s2 = mais(s, r1, nor(-1));
  const b2 = mais(B, r2, nor(-1));
  return 'M' + pt(b1) + lado(b1, s1, nor(1)) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + pt(s2) + lado(s2, b2, nor(-1)) + 'A' + r2 + ' ' + r2 + ' 0 1 1 ' + pt(b1) + 'Z';
}

function mascote(rosto = 'ola', { anel = PINHO, braco = ALPERCE, tamanho = 140, rostoCor } = {}) {
  const r = ROSTOS[rosto];
  const cor = rostoCor ?? anel;
  const linha = (d, largura = 3.6) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const olhos = {
    pontos: `<circle cx="37" cy="57" r="3.6" fill="${cor}"/><circle cx="51" cy="57" r="3.6" fill="${cor}"/>`,
    cima: `<circle cx="38" cy="54" r="3.6" fill="${cor}"/><circle cx="52" cy="54" r="3.6" fill="${cor}"/>`,
    grandes: `<circle cx="37" cy="56" r="4.8" fill="${cor}"/><circle cx="51" cy="56" r="4.8" fill="${cor}"/>`,
    fechados: linha('M33 58q4-5 8 0M47 58q4-5 8 0'),
    piscar: `<circle cx="37" cy="57" r="3.6" fill="${cor}"/>${linha('M47 58q4-4 8 0')}`,
    dormir: linha('M33 58q4 3 8 0M47 58q4 3 8 0'),
  }[r.olhos];
  const boca = r.boca === 'O' ? `<circle cx="44" cy="68" r="3.4" fill="none" stroke="${cor}" stroke-width="3.2"/>` : linha(r.boca);
  const zzz = r.zzz ? `<text x="72" y="20" font-family="Instrument Sans" font-weight="700" font-size="11" fill="${braco}">z</text><text x="80" y="11" font-family="Instrument Sans" font-weight="700" font-size="8" fill="${braco}">z</text>` : '';
  return `<svg viewBox="8 0 80 92" width="${tamanho}" height="${(tamanho * 92) / 80}" aria-hidden="true"><path d="${ANEL}" fill="none" stroke="${anel}" stroke-width="12" stroke-linecap="round"/>${olhos}${boca}<path d="${cunha(r.braco)}" fill="${braco}"/>${zzz}</svg>`;
}

const EXPRESSOES = [
  ['ola', 'Olá!'],
  ['pensar', 'Deixa-me ver…'],
  ['contente', 'Está feito!'],
  ['surpresa', 'A sério?'],
  ['piscar', 'Fica entre nós.'],
  ['ups', 'Ups, não percebi.'],
  ['dormir', 'Voltamos às 9h.'],
];

// ---------- O chat ----------
const bolhaO = (texto, rosto = 'ola') => `<div class="msg msg--o"><span class="msg__avatar">${mascote(rosto, { tamanho: 34 })}</span><p>${texto}</p></div>`;
const bolhaEu = (texto) => `<div class="msg msg--eu"><p>${texto}</p></div>`;
const botoes = (itens) => `<div class="botoes">${itens.map((item, i) => `<span class="${i === itens.length - 1 ? 'botao botao--pessoa' : 'botao'}">${item}</span>`).join('')}</div>`;

const html = `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><style>
@font-face { font-family: 'Instrument Serif'; src: url(${letra('instrument-serif.woff2')}); }
@font-face { font-family: 'Instrument Serif'; font-style: italic; src: url(${letra('instrument-serif-italico.woff2')}); }
@font-face { font-family: 'Instrument Sans'; font-weight: 400 700; src: url(${letra('instrument-sans.woff2')}); }
* { box-sizing: border-box; margin: 0; }
body { width: 1800px; padding: 70px; background: ${PAPEL}; font-family: 'Instrument Sans', sans-serif; color: ${PINHO}; }
h1 { font-family: 'Instrument Serif', serif; font-weight: 400; font-size: 76px; line-height: 1; }
h1 em { color: ${ALPERCE}; }
.sub { margin-top: 14px; font-size: 24px; color: #4D5A54; max-width: 900px; }
h2 { margin: 54px 0 22px; font-size: 18px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: #4D5A54; }
.grelha { display: grid; grid-template-columns: 1fr 640px; gap: 70px; }
.expressoes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.cartao { display: grid; justify-items: center; gap: 10px; padding: 26px 10px 20px; border-radius: 32px; background: #fff; border: 1px solid #E5DFD4; }
.cartao p { font-family: 'Instrument Serif', serif; font-size: 26px; }
.profissoes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
.profissoes .cartao p { font-family: 'Instrument Sans'; font-size: 18px; font-weight: 600; }
.escuro { display: flex; gap: 18px; }
.escuro .cartao { flex: 1; background: ${PINHO}; border-color: ${PINHO}; }
.escuro .cartao p { color: ${PAPEL}; }
/* O telemóvel com o chat */
.telemovel { width: 600px; border: 16px solid #111; border-radius: 70px; background: #F1ECE3; overflow: hidden; box-shadow: 0 60px 100px -50px rgba(20,53,45,.6); }
.chat__topo { display: flex; align-items: center; gap: 16px; padding: 56px 28px 22px; background: ${PINHO}; color: ${PAPEL}; }
.chat__topo .avatar { display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: ${PAPEL}; }
.chat__topo strong { display: block; font-size: 24px; }
.chat__topo small { font-size: 17px; opacity: .8; }
.chat__corpo { display: grid; gap: 16px; padding: 26px 22px 18px; }
.msg { display: flex; align-items: flex-end; gap: 10px; }
.msg p { max-width: 400px; padding: 16px 20px; border-radius: 26px 26px 26px 8px; background: #fff; font-size: 21px; line-height: 1.35; }
.msg--eu { justify-content: flex-end; }
.msg--eu p { border-radius: 26px 26px 8px 26px; background: ${PINHO}; color: ${PAPEL}; }
.msg__avatar { display: grid; place-items: center; width: 46px; height: 46px; flex: none; border-radius: 50%; background: #fff; }
.botoes { display: flex; flex-wrap: wrap; gap: 10px; padding-left: 56px; }
.botao { padding: 12px 18px; border-radius: 999px; border: 2px solid ${PINHO}; background: #fff; font-size: 18px; font-weight: 600; }
.botao--pessoa { border-color: ${ALPERCE}; background: ${ALPERCE}; }
.chat__escrever { display: flex; align-items: center; justify-content: space-between; margin: 6px 22px 30px; padding: 16px 22px; border-radius: 999px; background: #fff; font-size: 19px; color: #8A8F9C; }
.lado { display: grid; gap: 26px; justify-items: center; align-content: start; }
.lancador { display: flex; align-items: center; gap: 14px; }
.lancador__balao { padding: 14px 22px; border-radius: 24px 24px 6px 24px; background: #fff; border: 1px solid #E5DFD4; font-size: 19px; font-weight: 600; }
.lancador__botao { display: grid; place-items: center; width: 92px; height: 92px; border-radius: 50%; background: ${PINHO}; box-shadow: 0 20px 34px -18px rgba(20,53,45,.7); }
.legenda { font-size: 18px; color: #4D5A54; text-align: center; max-width: 560px; }
</style></head><body>
<h1>Conhece o <em>Ó</em>.</h1>
<p class="sub">A mascote é o nosso símbolo com cara: o anel é o corpo, o acento é o braço. Uma ideia para depois do lançamento.</p>
<div class="grelha">
  <div>
    <h2>As expressões</h2>
    <div class="expressoes">${EXPRESSOES.map(([rosto, frase]) => `<div class="cartao">${mascote(rosto)}<p>${frase}</p></div>`).join('')}</div>
    <h2>Nas cores de cada profissão</h2>
    <div class="profissoes">${Object.values(PROFISSOES).map(({ nome, cor, corClara }) => `<div class="cartao" style="background:${corClara};border-color:${corClara}">${mascote('ola', { braco: cor })}<p style="color:${cor}">${nome}</p></div>`).join('')}</div>
    <h2>Em fundo escuro</h2>
    <div class="escuro">${['ola', 'contente', 'dormir'].map((rosto) => `<div class="cartao">${mascote(rosto, { anel: PAPEL })}<p>${EXPRESSOES.find(([r]) => r === rosto)[1]}</p></div>`).join('')}</div>
  </div>
  <div class="lado">
    <h2 style="margin-bottom:0">O chat de apoio (guiado, sem IA)</h2>
    <div class="telemovel">
      <div class="chat__topo"><span class="avatar">${mascote('ola', { tamanho: 44 })}</span><span><strong>Ó, do Consultório Aberto</strong><small>Respostas na hora · ou falas com uma pessoa</small></span></div>
      <div class="chat__corpo">
        ${bolhaO('Olá! Sou o Ó. Em que posso ajudar?')}
        ${botoes(['Quanto custa?', 'Como mudo as vagas?', 'O meu site não mudou', 'Falar com uma pessoa'])}
        ${bolhaEu('Como mudo as vagas?')}
        ${bolhaO('Na tua app, em «Vagas», escolhes uma de três: aceito novos pacientes, poucas vagas ou sem vagas. O site muda logo.', 'pensar')}
        ${bolhaO('Ajudou?', 'contente')}
        ${botoes(['Sim, obrigado!', 'Ainda não', 'Falar com uma pessoa'])}
      </div>
      <div class="chat__escrever"><span>Ou escreve a tua pergunta…</span><span>➤</span></div>
    </div>
    <div class="lancador"><span class="lancador__balao">Precisas de ajuda?</span><span class="lancador__botao">${mascote('ola', { anel: PAPEL, tamanho: 58 })}</span></div>
    <p class="legenda">Fechado, o Ó espera no canto da app. Fora de horas, dorme: "Voltamos às 9h. Deixa a mensagem e respondemos por email."</p>
  </div>
</div>
</body></html>`;

// A página (com as letras embutidas) fica numa pasta temporária; só a imagem fica aqui
const pagina = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mascote-')), 'quadro.html');
fs.writeFileSync(pagina, html);
(async () => {
  const nav = await abrirNavegador({ porta: 9402 });
  try {
    await nav.abrir(pathToFileURL(pagina).href, { largura: 1800, altura: 1500, movel: false });
    await esperar(1200);
    const altura = await nav.avaliar('document.body.scrollHeight');
    await nav.abrir(pathToFileURL(pagina).href, { largura: 1800, altura, movel: false });
    await esperar(1200);
    fs.writeFileSync(path.join(__dirname, 'quadro.png'), await nav.capturar());
    console.log('ok', altura);
  } finally {
    await nav.fechar();
  }
})().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
