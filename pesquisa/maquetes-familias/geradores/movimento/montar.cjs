// Monta pesquisa/maquetes-familias/movimento.html a partir do modelo e do que gerar.cjs calculou para a semente
const fs = require('node:fs');
const path = require('node:path');

const PROJETO = 'C:/Users/António Figueiras/Desktop/data3/consultorio-aberto';
const DESTINO = path.join(PROJETO, 'pesquisa/maquetes-familias/movimento.html');
const g = JSON.parse(fs.readFileSync(path.join(__dirname, 'gerado-rita-exemplo.json'), 'utf8'));
let html = fs.readFileSync(path.join(__dirname, 'movimento.modelo.html'), 'utf8');

const r1 = (n) => Math.round(n * 10) / 10;
const rad = (x) => (x * Math.PI) / 180;
const A = g.goniometro.angulo;
const ponto = (cx, cy, r, graus) => [r1(cx - r * Math.cos(rad(graus))), r1(cy - r * Math.sin(rad(graus)))];

const telefone = '351900000001';
const wa = (texto) => `https://wa.me/${telefone}?text=${encodeURIComponent(texto)}`;

function svgGesto(t, classe) {
  const [, , w, h] = t.viewBox.split(' ').map(Number);
  const [x, y] = t.fim;
  const dentro = x >= 6 && x <= w - 6 && y >= 6 && y <= h - 6;
  // O traço principal fica por cima: desenha-se primeiro o mais claro
  const tracos = [2, 1, 0].map((k) => `<path class="gesto__t${k + 1}" pathLength="1" d="${t.tracos[k]}"/>`).join('');
  return `<svg class="gesto ${classe}" viewBox="${t.viewBox}" focusable="false">${tracos}${dentro ? `<circle class="gesto__fim" cx="${x}" cy="${y}" r="4.5"/>` : ''}</svg>`;
}

const perguntas = [
  ['Há sessões ao fim do dia?', 'Sim. Durante a semana há horários até às 20h, para quem sai tarde do trabalho.'],
  ['Preciso de prescrição médica?', 'Pode marcar diretamente uma avaliação. Se tiver uma prescrição, exames ou relatórios, <span class="junto">traga-os</span>. Alguns seguros só reembolsam com prescrição médica: confirme com o seu.'],
  ['Quantas sessões vou precisar?', 'Depende do problema e de como evolui. Revemos o plano ao longo das sessões, e pode parar quando quiser.'],
  ['O que devo levar?', 'Roupa confortável, que deixe mexer à vontade a zona a tratar, e os exames ou relatórios que tiver.'],
  ['Também há exercícios para fazer em casa?', 'Muitas vezes, sim. Os exercícios <span class="junto">combinam-se</span> nas sessões, à medida do que pode fazer, e <span class="junto">ajustam-se</span> conforme for evoluindo.'],
  ['Há fatura? Posso pedir reembolso ao seguro?', 'Todas as sessões têm fatura com o seu número de contribuinte. Se o seu seguro de saúde cobrir fisioterapia, pode <span class="junto">usá-la</span> para pedir o reembolso.'],
  ['E se precisar de desmarcar?', 'Avise com pelo menos 24 horas de antecedência, por mensagem ou por telefone.'],
];
const dobradica = '<svg class="dobradica" viewBox="0 0 26 26" aria-hidden="true" focusable="false"><path class="dobradica__trilho" d="M21 8A14 14 0 0 1 7 22"/><g class="dobradica__braco"><path d="M7 8H19"/><circle cx="20.5" cy="8" r="2.4"/></g><circle class="dobradica__eixo" cx="7" cy="8" r="2.6"/></svg>';
const htmlPerguntas = perguntas
  .map(([p, r], i) => `<details class="pergunta"${i === 0 ? ' open' : ''}><summary>${dobradica}<span>${p}</span></summary><p>${r}</p></details>`)
  .join('\n        ');

const [mfx, mfy] = ponto(20, 21, 16, A);
const [mpx, mpy] = ponto(20, 21, 12.5, A);
const valores = {
  ANGULO: String(A),
  RESTO: (1 - A / 180).toFixed(4),
  G_MENORES: g.goniometro.menores,
  G_MEDIAS: g.goniometro.medias,
  G_MAIORES: g.goniometro.maiores,
  G_TRILHO: g.goniometro.trilho,
  G_PONTEIRO: g.goniometro.ponteiro,
  G_BOLA_X: String(g.goniometro.bola.x),
  G_BOLA_Y: String(g.goniometro.bola.y),
  G_ROTULOS: g.goniometro.rotulos.map((r) => `<text class="g-rotulo" x="${r.x}" y="${r.y}" text-anchor="middle">${r.g}°</text>`).join('') + '<text class="g-rotulo" x="22" y="229" text-anchor="middle">0°</text><text class="g-rotulo" x="396" y="229" text-anchor="middle">180°</text>',
  MARCA_FIM: `${mfx} ${mfy}`,
  MARCA_PONTA: `${mpx} ${mpy}`,
  MARCA_BOLA_X: String(mfx),
  MARCA_BOLA_Y: String(mfy),
  T_SEQUENCIA_MOVEL: svgGesto(g.trajetorias.sequenciaMovel, 'gesto--movel'),
  T_SEQUENCIA_COMPUTADOR: svgGesto(g.trajetorias.sequenciaComputador, 'gesto--computador'),
  T_SOBRE_MOVEL: svgGesto(g.trajetorias.sobreMovel, 'gesto--movel'),
  T_SOBRE_COMPUTADOR: svgGesto(g.trajetorias.sobreComputador, 'gesto--computador'),
  T_CONTACTOS_MOVEL: svgGesto(g.trajetorias.contactosMovel, 'gesto--movel'),
  T_CONTACTOS_COMPUTADOR: svgGesto(g.trajetorias.contactosComputador, 'gesto--computador'),
  WA_MARCAR: wa('Olá, gostaria de marcar uma sessão.'),
  PERGUNTAS: htmlPerguntas,
};

html = html.replace(/\{\{WA_HORA\|([^|]+)\|([^}]+)\}\}/g, (_, dia, hora) => wa(`Olá, gostaria de pedir a sessão de ${dia}, às ${hora}.`));
html = html.replace(/\{\{([A-Z_]+)\}\}/g, (todo, nome) => {
  if (!(nome in valores)) throw new Error(`Falta o valor de ${nome}`);
  return valores[nome];
});
if (/\{\{/.test(html)) throw new Error('Ficaram marcas por preencher');
fs.writeFileSync(DESTINO, html);
console.log(`Escrito ${DESTINO} (${(html.length / 1024).toFixed(1)} KB), ângulo ${A}°`);
