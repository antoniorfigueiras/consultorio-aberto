// O conteúdo e o desenho das imagens do Instagram: as publicações (1080 × 1350), as stories (1080 × 1920) e as camadas
// dos vídeos. Cada peça é uma página HTML com as letras, as cores e o logótipo da marca, que o gerar.cjs fotografa.
// Os textos são os de posts.md e stories.md: se mudares um, muda o outro.

const POST = { largura: 1080, altura: 1350 };
const STORY = { largura: 1080, altura: 1920 };

// ---------- Elementos ----------

const escapar = (texto) => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// O texto de um parágrafo: as palavras com hífen (atualiza-se, diz-te) não se partem ao fim da linha
const textoHtml = (texto) => escapar(texto).replace(/\p{L}+(?:-\p{L}+)+/gu, (palavra) => `<span class="junto">${palavra}</span>`);

// *palavras* ficam em itálico. Em fundo claro, com o traço alperce por baixo, como na página principal.
const TRACO = '<svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 17c40-9 102-14 212-6" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>';
const realcar = (texto, { traco = true } = {}) =>
  textoHtml(texto).replace(/\*([^*]+)\*/g, (_, palavras) => (traco ? `<em class="sublinhado">${palavras}${TRACO}</em>` : `<em>${palavras}</em>`));

const ANEL = 'M64.06 41.93A27 27 0 1 1 37.47 33.8';
// O acento do símbolo: uma cunha cheia, desde 16/11/2026 (pesquisa/marca/gerador/marca-v2.cjs)
const ACENTO_DO_SIMBOLO = 'M77.41 19.32Q72.61 24.42 66.89 28.46A2.1 2.1 0 0 1 63.5 26.26Q64.87 19.39 67.58 12.93A6.1 6.1 0 1 1 77.41 19.32Z';
// traco: a cor do traço (o alperce da marca ou, no símbolo de uma profissão, a cor dela)
const simbolo = ({ anel = '#14352D', traco = '#F2A65A', altura = 46 } = {}) =>
  `<svg class="simbolo" style="height:${altura}px" viewBox="11 8.21 68.74 84.79" aria-hidden="true"><path d="${ANEL}" fill="none" stroke="${anel}" stroke-width="12" stroke-linecap="round"/><path d="${ACENTO_DO_SIMBOLO}" fill="${traco}"/></svg>`;

// As cores de cada profissão, as mesmas dos sites e dos logótipos (app/modelos/site/profissoes.json)
const PROFISSOES = require('../../app/modelos/site/profissoes.json');

/**
 * Uma peça na paleta de uma profissão (as que são para uma só): o pinho passa à cor dela, com o texto branco (as cores
 * das profissões têm pelo menos 4,5:1 com branco), o linho passa ao tom claro dela, e os destaques (o sublinhado, os
 * ícones, o botão e, em fundo claro, o traço do símbolo) ficam na cor dela. Sem profissão, a peça fica como está.
 */
const naCorDa = (profissao, html) => {
  // Sem profissão, ou já pintada, fica como está
  if (!profissao || html.includes('peca--profissao')) return html;
  const { cor, corClara, corTexto } = PROFISSOES[profissao];
  let fundo = '';
  const pintada = html.replace(/<div class="peca peca--(\w+)/, (_, antes) => {
    fundo = { pinho: 'cor', linho: 'clara' }[antes] ?? antes;
    return `<div style="--cor:${cor};--cor-clara:${corClara};--cor-texto:${corTexto}" class="peca peca--profissao peca--${fundo}`;
  });
  return fundo === 'cor' ? pintada : pintada.replaceAll('stroke="#F2A65A"', `stroke="${cor}"`);
};

// O símbolo em grande, como fundo, num só tom (o traço alperce, em grande, parece uma mancha)
const anelGrande = ({ anel = '#1F4A3F', largura = 760, x = 360, y = 640 } = {}) =>
  `<svg class="anel" style="left:${x}px;top:${y}px;width:${largura}px" viewBox="11 8.21 68.74 84.79" aria-hidden="true"><path d="${ANEL}" fill="none" stroke="${anel}" stroke-width="12" stroke-linecap="round"/><path d="${ACENTO_DO_SIMBOLO}" fill="${anel}"/></svg>`;

const logotipo = ({ escuro = false, largura = 290 } = {}) => `<img class="logotipo" src="/marca/logotipo-${escuro ? 'escuro' : 'claro'}.svg" alt="" style="width:${largura}px">`;

// Uma fotografia de fotografias/ (créditos em fotografias/CREDITOS.md) a encher a caixa; foco: a parte que fica à vista
const fotografia = (nome, foco = 'center') => `<img class="foto" src="/fotografias/${nome}.jpg" alt="" style="object-position:${foco}">`;

// Uma fotografia num cartão de cantos redondos, como imagem de um slide
const fotografiaEmCartao = ({ nome, x, y, largura, altura, foco = 'center' }) =>
  `<div class="cartao-foto" style="left:${x}px;top:${y}px;width:${largura}px;height:${altura}px">${fotografia(nome, foco)}</div>`;

const ICONE = {
  seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  ligacao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  enviar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>',
  certo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  nao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  lupa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  cadeado: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  globo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
  pino: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.6"/></svg>',
  relogio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  etiqueta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4" fill="currentColor"/></svg>',
  fotografia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>',
  placa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="4" width="16" height="11" rx="2"/><path d="M12 15v6M8 21h8"/></svg>',
  sala: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 18v-6a3 3 0 0 1 6 0v1h2v-1a3 3 0 0 1 6 0v6M3 18h18M7 18v2M17 18v2"/></svg>',
  porta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18"/><circle cx="14.5" cy="12" r="1" fill="currentColor"/></svg>',
  // O rodapé do tweet: responder, partilhar e guardar, em linha fina
  responder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5c0 4-3.6 7-8 7c-1.1 0-2.2-.2-3.2-.6L4 19.5l1.3-3.6C4.5 14.6 4 13.1 4 11.5c0-4 3.6-7 8-7s8 3 8 7z"/></svg>',
  partilhar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4L4 7l3 3M4 7h12a3 3 0 0 1 3 3v2M17 20l3-3-3-3M20 17H8a3 3 0 0 1-3-3v-2"/></svg>',
  guardar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1z"/></svg>',
  papel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
};

// A barra de estado do telemóvel: as horas, a rede, o wi-fi e a bateria
const iconesDaBarra = (escala) =>
  `<svg style="width:${Math.round(76 * escala)}px;height:${Math.round(13 * escala)}px" viewBox="0 0 76 13" fill="#111"><rect x="0" y="8" width="3.4" height="4.6" rx="1"/><rect x="5" y="5.8" width="3.4" height="6.8" rx="1"/><rect x="10" y="3.4" width="3.4" height="9.2" rx="1"/><rect x="15" y="1" width="3.4" height="11.6" rx="1"/><path d="M30.6 3.6a10.4 10.4 0 0 1 14.3 0l1.3-1.4a12.3 12.3 0 0 0-16.9 0zM33.2 6.4a6.7 6.7 0 0 1 9.1 0l1.3-1.4a8.6 8.6 0 0 0-11.7 0zM35.9 9.2a2.9 2.9 0 0 1 3.7 0l-1.85 2z"/><rect x="51.5" y="0.8" width="21" height="11.4" rx="3.4" fill="none" stroke="#111" stroke-opacity=".38"/><rect x="53.3" y="2.6" width="17.4" height="7.8" rx="2"/><path d="M74.2 4.6v3.8a2.1 2.1 0 0 0 0-3.8z" fill-opacity=".4"/></svg>`;

/**
 * As medidas do telemóvel desenhado à volta das capturas (o ecrã tem 390 px do CSS de largura, como um iPhone).
 * Os vídeos usam as mesmas, para o telemóvel ser igual nas imagens e nos vídeos.
 */
function geometriaDoTelemovel(largura, alturaCss = 844) {
  const moldura = Math.round(largura * 0.034);
  const ecra = largura - 2 * moldura;
  const escala = ecra / 390;
  const barra = Math.round(50 * escala);
  const conteudo = Math.round(alturaCss * escala);
  const raio = Math.round(largura * 0.16);
  return { largura, moldura, ecra, escala, barra, conteudo, altura: conteudo + barra + 2 * moldura, raio, raioEcra: raio - moldura };
}

// No «Hoje» da app, a barra do telemóvel é da cor da porta (a tinta), com as horas e os ícones em claro
const BARRA_DO_HOJE = '#14352D';
const barraDeEstado = (g, cor, clara = cor === BARRA_DO_HOJE) => {
  const letra = clara ? '#FAF7F2' : '';
  const icones = letra ? iconesDaBarra(g.escala).replaceAll('#111', letra) : iconesDaBarra(g.escala);
  return `<div class="telemovel__barra" style="height:${g.barra}px;background:${cor};${letra ? `color:${letra};` : ''}font-size:${Math.round(16 * g.escala)}px;padding:0 ${Math.round(30 * g.escala)}px 0 ${Math.round(46 * g.escala)}px"><span>9:41</span>${icones}</div>`;
};
const ilha = (g) => `<i class="telemovel__ilha" style="top:${Math.round(11 * g.escala)}px;width:${Math.round(120 * g.escala)}px;height:${Math.round(34 * g.escala)}px"></i>`;

// Um telemóvel com uma captura (de cima para baixo, com alturaCss px do CSS à vista)
function telemovel({ captura, largura, x, y, alturaCss = 844, barra = '#FAF7F2', rodar = 0, z = 1 }) {
  const g = geometriaDoTelemovel(largura, alturaCss);
  return `<div class="telemovel" style="left:${x}px;top:${y}px;width:${g.largura}px;border-width:${g.moldura}px;border-radius:${g.raio}px;z-index:${z};${rodar ? `transform:rotate(${rodar}deg);` : ''}">
    <div class="telemovel__ecra" style="border-radius:${g.raioEcra}px">${barraDeEstado(g, barra)}<div class="telemovel__conteudo" style="height:${g.conteudo}px"><img src="/capturas/${captura}.png" alt=""></div></div>${ilha(g)}
  </div>`;
}

// Uma janela de navegador com o site no computador (1280 px do CSS de largura)
function janela({ captura, largura, x, y, endereco }) {
  const barra = Math.round(largura * 0.058);
  return `<div class="janela" style="left:${x}px;top:${y}px;width:${largura}px">
    <div class="janela__barra" style="height:${barra}px"><span class="janela__pontos"><i></i><i></i><i></i></span><span class="janela__endereco" style="height:${Math.round(barra * 0.62)}px;font-size:${Math.round(barra * 0.36)}px">${ICONE.cadeado}${escapar(endereco)}</span><span class="janela__pontos janela__pontos--vazio"><i></i><i></i><i></i></span></div>
    <img src="/capturas/${captura}.png" alt="">
  </div>`;
}

// Um cartão da app ou da calculadora, recortado da captura (raio em px do CSS)
const cartao = ({ captura, largura, x, y, raio = 24, larguraCss = 350, rodar = 0 }) =>
  `<div class="cartao-captura" style="left:${x}px;top:${y}px;width:${largura}px;border-radius:${Math.round((raio * largura) / larguraCss)}px;${rodar ? `transform:rotate(${rodar}deg)` : ''}"><img src="/capturas/${captura}.png" alt=""></div>`;

const papel = ({ captura, largura, x, y, rodar = 0, z = 1 }) =>
  `<div class="papel" style="left:${x}px;top:${y}px;width:${largura}px;transform:rotate(${rodar}deg);z-index:${z}"><img src="/capturas/${captura}.png" alt=""></div>`;

// Uma lista com um sinal à esquerda de cada linha (certo, ou nao para o que não se faz)
const lista = (itens, { topo = 64, icones = {} } = {}) =>
  `<ul class="lista" style="margin-top:${topo}px">${itens
    .map((item) => {
      const nao = item.startsWith('!');
      const texto = nao ? item.slice(1) : item;
      // O texto num só elemento: as palavras com hífen vão num <span> à parte, e o "gap" do item afastava-as
      return `<li class="lista__item${nao ? ' lista__item--nao' : ''}"><span class="lista__icone">${icones[texto] ?? (nao ? ICONE.nao : ICONE.certo)}</span><span>${textoHtml(texto)}</span></li>`;
    })
    .join('')}</ul>`;

// Nas stories sem autocolante: o campo de resposta, com a palavra já escrita, a apontar para o "Enviar mensagem" do
// Instagram, que fica por baixo. Ocupa o espaço que nas outras fica livre para o autocolante.
const resposta = (palavra, legenda) =>
  `<div class="resposta"><p class="resposta__legenda">${textoHtml(legenda)}${ICONE.seta}</p><p class="resposta__campo"><span>${escapar(palavra)}<i class="resposta__cursor"></i></span><span class="resposta__enviar">${ICONE.enviar}</span></p></div>`;

// Uma frase de exemplo num cartão: tom antes (cinza) ou depois (salva)
const citacao = (tom, texto) => `<blockquote class="citacao citacao--${tom}">${textoHtml(texto)}</blockquote>`;

// As três maneiras de o site mostrar as vagas, com as cores da app
const fichasDasVagas = () =>
  `<div class="vagas-fichas">${[
    ['Aceito novos pacientes', '#3F8F45', '#E3F0E3', '#2F5D31'],
    ['Poucas vagas', '#D9822B', '#FCE9D2', '#7A4A12'],
    ['Sem vagas de momento', '#8A8F9C', '#ECEAE6', '#4A4E59'],
  ]
    .map(([texto, ponto, fundo, cor]) => `<span class="vagas-ficha" style="--ponto:${ponto};background:${fundo};color:${cor}">${texto}</span>`)
    .join('')}</div>`;

const botao = (texto, { claro = false } = {}) => `<p class="botao${claro ? ' botao--alperce' : ''}">${textoHtml(texto)}${ICONE.ligacao}</p>`;

// ---------- Modelos ----------

// Capa de carrossel: fundo pinho, título grande, o logótipo em baixo e a seta de deslizar. Com uma fotografia, ela fica
// em cima e funde-se no pinho, com o título por baixo; sem fotografia, o símbolo em grande faz de fundo.
function capa({ etiqueta, titulo, sub = '', antes = '', tamanho = 124, foto = '', foco = 'center' }) {
  return `<div class="peca peca--pinho${foto ? ' capa--foto' : ''}">
    ${foto ? `<div class="capa__foto">${fotografia(foto, foco)}<i class="veu"></i></div>` : anelGrande()}
    <div class="topo"><span class="etiqueta">${escapar(etiqueta)}</span></div>
    <div class="capa__meio">${antes}<h1 class="titulo" style="font-size:${tamanho}px">${realcar(titulo, { traco: false })}</h1>${sub ? `<p class="capa__sub">${textoHtml(sub)}</p>` : ''}</div>
    <div class="rodape">${logotipo({ escuro: true, largura: 300 })}<span class="deslizar">${ICONE.seta}</span></div>
  </div>`;
}

const contador = (numero, total) => `<span class="contador">${String(numero).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>`;

// Slide de conteúdo: o número do slide, o título, o texto e uma imagem. Os telemóveis e as janelas vão em posição
// absoluta; o resto vem a seguir ao texto e, com centrar, fica tudo ao meio da altura.
function conteudo({ numero, total, etiqueta = '', selo = null, titulo, texto = '', visual = '', fundo = 'papel', tamanho = 96, largura = 904, centrar = false }) {
  return `<div class="peca peca--${fundo}">
    <div class="topo">${contador(numero, total)}${simbolo()}</div>
    <div class="conteudo__corpo${centrar ? ' conteudo__corpo--centrado' : ''}">
      ${etiqueta ? `<span class="etiqueta conteudo__etiqueta">${escapar(etiqueta)}</span>` : ''}
      ${selo ? `<span class="selo selo--${selo.tom}">${escapar(selo.texto)}</span>` : ''}
      <h2 class="titulo ${etiqueta ? 'conteudo__titulo--etiqueta' : 'conteudo__titulo'}" style="font-size:${tamanho}px;max-width:${largura}px">${realcar(titulo)}</h2>
      ${texto ? `<p class="texto conteudo__texto" style="max-width:${largura}px">${textoHtml(texto)}</p>` : ''}
      ${visual}
    </div>
  </div>`;
}

// Slide final: o pedido (entrar na lista), com o logótipo e o endereço em baixo
function final({ numero, total, titulo, texto = '', pedido = 'Entra na lista: ligação na bio', nota = '', visual = '', antes = '', fundo = 'linho', tamanho = 104, largura = 904 }) {
  return `<div class="peca peca--${fundo}">
    <div class="topo">${contador(numero, total)}</div>
    <div class="final__meio" style="max-width:${largura}px">${antes}${titulo ? `<h2 class="titulo" style="font-size:${tamanho}px">${realcar(titulo)}</h2>` : ''}${texto ? `<p class="texto">${textoHtml(texto)}</p>` : ''}${botao(pedido)}${nota ? `<p class="nota">${textoHtml(nota)}</p>` : ''}</div>
    ${visual}
    <div class="rodape">${logotipo()}<span class="endereco">consultorioaberto.pt</span></div>
  </div>`;
}

// Story: o texto em cima, longe dos 250 px de cima e de baixo, e espaço livre para os autocolantes do Instagram.
// Com uma fotografia, ela enche a story, com um véu pinho por cima (mais escuro onde está o texto).
// pintura: a fotografia é uma pintura nossa, já nas cores da marca (fonte/pintura.cjs): o véu é leve e só em cima.
// marca: false tira o símbolo e o endereço de baixo (quando tapariam o que a fotografia tem lá).
// cheia: para as stories sem autocolante, o conteúdo fica ao meio da zona útil, em vez de deixar o espaço livre em baixo.
function story({ fundo = 'linho', etiqueta = '', titulo, texto = '', visual = '', tamanho = 116, anel = true, foto = '', foco = 'center', pintura = false, marca = true, cheia = false }) {
  const escuro = fundo === 'pinho' || Boolean(foto);
  const decoracao = foto
    ? `<div class="story__foto${pintura ? ' story__foto--pintura' : ''}">${fotografia(foto, foco)}<i class="veu"></i></div>`
    : anel
      ? anelGrande(escuro ? { x: 560, y: -170, largura: 620 } : { anel: fundo === 'linho' ? '#E6DED0' : '#EEE8DE', x: 560, y: -170, largura: 620 })
      : '';
  return `<div class="peca peca--${escuro ? 'pinho' : fundo} story${cheia ? ' story--cheia' : ''}">
    ${decoracao}
    ${etiqueta ? `<span class="etiqueta">${escapar(etiqueta)}</span>` : ''}
    <h1 class="titulo story__titulo" style="font-size:${tamanho}px">${realcar(titulo, { traco: !escuro })}</h1>
    ${texto ? `<p class="texto story__texto">${textoHtml(texto)}</p>` : ''}
    ${visual}
    ${marca ? `<div class="story__marca">${simbolo({ anel: escuro ? '#FAF7F2' : '#14352D', altura: 40 })}<span>consultorioaberto.pt</span></div>` : ''}
  </div>`;
}

// ---------- Imagens dos slides ----------

// Os sites de exemplo que as peças mostram além do da Inês (capturas.cjs, EXEMPLOS_DA_PAGINA), cada um com a cor do topo
// do site, para a barra de estado do telemóvel: outra pessoa, outra cidade e outro desenho em cada peça (pesquisa/19). A Sofia, o Duarte e a Beatriz mudaram de desenho a 17/12/2026: ao
// gerar as peças outra vez, confirmar estas cores com o topo de cada site
const EXEMPLOS = {
  sofia: { captura: 'exemplo-sofia', barra: '#EBE3D6' },
  duarte: { captura: 'exemplo-duarte', barra: '#FBEEDE' },
  marta: { captura: 'exemplo-marta', barra: '#ECE5DB' },
  beatriz: { captura: 'exemplo-beatriz', barra: '#FAFCFE' },
};

// Um telemóvel ao fundo do slide, a sair pela margem de baixo
const telemovelEmBaixo = (captura, { largura = 470, y = 640, x, barra } = {}) => telemovel({ captura, largura, x: x ?? Math.round((1080 - largura) / 2), y, ...(barra ? { barra } : {}) });

// Um telemóvel numa story, que se desvanece em baixo para deixar lugar ao autocolante
const telemovelNaStory = (captura, { largura = 500, y = 700, altura = 760, alturaCss = 844 } = {}) =>
  `<div class="desvanecer" style="left:0;top:${y - 60}px;width:1080px;height:${altura + 60}px">${telemovel({ captura, largura, x: Math.round((1080 - largura) / 2), y: 60, alturaCss })}</div>`;

// Numa story: o consentimento e o contrato em leque, a desvanecer em baixo
const papeisNaStory = (y = 860) =>
  `<div class="desvanecer" style="left:0;top:${y}px;width:1080px;height:700px">${papel({ captura: 'papel-consentimento', largura: 460, x: 90, y: 70, rodar: -6 })}${papel({ captura: 'papel-contrato', largura: 460, x: 500, y: 30, rodar: 5, z: 2 })}</div>`;

// Numa story: o cartaz com o código QR e um cartão por cima (a tapar parte do código, que leva a um domínio inventado)
const cartoesNaStory = (y = 840) =>
  `<div class="desvanecer" style="left:0;top:${y}px;width:1080px;height:720px">${papel({ captura: 'papel-cartaz-qr', largura: 470, x: 160, y: 40, rodar: -5 })}${papel({ captura: 'papel-cartao', largura: 540, x: 300, y: 350, rodar: 4, z: 2 })}</div>`;

// A cédula como aparece no site: quem a emite e o número de cada profissão
const cartaoDaCedula = (texto = 'Ordem dos Psicólogos Portugueses n.º 00000') =>
  `<div class="cedula-cartao"><span class="lista__icone">${ICONE.certo}</span><p><small>Cédula profissional</small>${escapar(texto)}</p></div>`;

// A capa da publicação de uma profissão: o símbolo por cima do título (a publicação toda fica na cor dela: naCorDa)
const capaDaProfissao = ({ profissao, etiqueta, titulo, sub = 'Abrimos em breve.', tamanho = 124 }) =>
  capa({ etiqueta, titulo, sub, tamanho, antes: `<div class="capa__simbolo">${simbolo({ anel: '#FAF7F2', altura: 132 })}</div>` });

// Pílulas: frases curtas, em fila (por baixo do arco, nas stories das profissões, ou soltas)
const pilulas = (itens, { soltas = false } = {}) => `<ul class="pilulas${soltas ? ' pilulas--soltas' : ''}">${itens.map((item) => `<li>${textoHtml(item)}</li>`).join('')}</ul>`;

// Uma fotografia dentro de um arco, a forma de uma porta (a da marca), com pílulas por baixo
const arcoComFoto = ({ foto, foco = 'center', itens = [] }) => `<div class="arco"><div class="arco__foto">${fotografia(foto, foco)}</div>${itens.length ? pilulas(itens) : ''}</div>`;

// Quatro dos nove desenhos, cada um com o primeiro ecrã do site de um exemplo e o nome por baixo (a story 41: a sondagem
// do Instagram tem até 4 opções)
const quatroDesenhos = () =>
  `<div class="desenhos-fila">${[
    ['exemplo-sofia', 'Tarde'],
    ['site', 'Editorial'],
    ['exemplo-duarte', 'Lado'],
    ['exemplo-marta', 'Caderno'],
  ]
    .map(([captura, nome]) => `<div class="desenhos-fila__item"><div class="desenhos-fila__ecra"><img src="/capturas/${captura}.png" alt=""></div><span>${escapar(nome)}</span></div>`)
    .join('')}</div>`;

// Uma conversa de mensagens: [texto, hora, eu]
const conversa = (mensagens) =>
  `<div class="conversa">${mensagens.map(([texto, hora, eu]) => `<p class="bolha${eu ? ' bolha--eu' : ''}">${textoHtml(texto)}<small>${escapar(hora)}</small></p>`).join('')}</div>`;

// Um facto com um número grande, na paleta da profissão (sem profissão, no pinho ou no linho da marca)
function facto({ numero, total, profissao = '', rotulo = true, valor, titulo, texto = '', fonte, fundo = 'linho' }) {
  return naCorDa(
    profissao,
    `<div class="peca peca--${fundo} facto">
    <div class="topo">${contador(numero, total)}${simbolo(fundo === 'pinho' ? { anel: '#FAF7F2' } : {})}</div>
    <div class="facto__corpo">
      ${profissao && rotulo ? `<span class="etiqueta">${escapar(PROFISSOES[profissao].nome)}</span>` : ''}
      <p class="facto__valor">${escapar(valor)}</p>
      <h2 class="titulo facto__titulo">${realcar(titulo, { traco: fundo !== 'pinho' })}</h2>
      ${texto ? `<p class="texto facto__texto">${textoHtml(texto)}</p>` : ''}
    </div>
    <p class="facto__fonte">Fonte: ${textoHtml(fonte)}</p>
    <svg class="facto__arco" viewBox="0 0 200 260" aria-hidden="true"><path d="M12 262V100a88 88 0 0 1 176 0v162" fill="none" stroke="currentColor" stroke-width="12"/></svg>
  </div>`,
  );
}

// A story de uma profissão: a cor dela, um título curto, a fotografia num arco e pílulas por baixo. O espaço entre as
// pílulas e o endereço é para o autocolante (a ligação ou a sondagem).
const storyDaProfissao = ({ profissao = '', etiqueta, titulo, foto, foco = 'center', itens = [], tamanho = 140 }) =>
  naCorDa(
    profissao,
    `<div class="peca peca--pinho story story--arco">
    ${anelGrande({ x: 560, y: -170, largura: 620 })}
    <span class="etiqueta">${escapar(etiqueta)}</span>
    <h1 class="titulo story__titulo" style="font-size:${tamanho}px">${realcar(titulo, { traco: false })}</h1>
    ${arcoComFoto({ foto, foco, itens })}
    <div class="story__marca">${simbolo({ anel: '#FAF7F2', altura: 40 })}<span>consultorioaberto.pt</span></div>
  </div>`,
  );

/**
 * Os ícones da marca, com as regras do símbolo: traço redondo (6, para os pormenores não se embrulharem), formas abertas, e um só pormenor de cor (como o
 * acento do «ó"): alperce, ou a cor da profissão nas peças dela (naCorDa troca o alperce). O resto do traço segue a cor
 * do texto. Grelha de 100 × 100. Nunca o pormenor sobre um fundo da mesma cor.
 */
const ICONES_DA_MARCA = {
  // «Só mais uma coisa…»: a porta em arco, e o puxador
  porta: { linha: 'M26 90V40a24 24 0 0 1 48 0v50M12 90h76', pormenor: 'M62 58v8' },
  // As mensagens às 23h47: o telemóvel, aberto num canto, e a lua
  telemovel: { linha: 'M74 34V20a6 6 0 0 0-6-6H32a6 6 0 0 0-6 6v60a6 6 0 0 0 6 6h36a6 6 0 0 0 6-6V58M44 76h12', pormenor: 'M60 50a11 11 0 1 1-12-15' },
  // A nutrição: o garfo, o prato aberto como o anel, e uma folha
  prato: { linha: 'M16 18v16a6 6 0 0 0 12 0V18M22 40v44M86 54a26 26 0 1 1-8-18.5', pormenor: 'M50 66c0-12 8-20 20-20c0 12-8 20-20 20zM50 66l11-11' },
  // A fisioterapia: a coluna, e o ponto que dói
  coluna: { linha: 'M42 10c-9 14 9 26 0 40s9 26 0 40M36 24h12M34 50h16M36 76h12', pormenor: 'M70 38l7-7M73 50h11M70 62l7 7' },
  // A terapia da fala: a orelha, e as ondas do som
  orelha: { linha: 'M48 88c-8 0-10-10-16-14c-7-5-12-12-12-24a22 22 0 0 1 44 0c0 9-5 13-9 18M36 48a7 7 0 0 1 12-3', pormenor: 'M74 38a16 16 0 0 1 0 22M84 30a28 28 0 0 1 0 38' },
  // A psicologia: o cadeirão, e a lupa
  cadeirao: { linha: 'M22 50V34a8 8 0 0 1 8-8h24a8 8 0 0 1 8 8v16M12 52a5 5 0 0 1 10 0v8h40v-8a5 5 0 0 1 10 0v16H12zM18 68v10M66 68v10', pormenor: 'M90 30a10 10 0 1 1-10-10M87 37l6 6' },
  // A fatura: o recibo com a ponta em ziguezague, e o visto
  fatura: { linha: 'M30 88V12h40v76l-8-6-6 6-6-6-6 6-6-6-8 6M40 30h20', pormenor: 'M40 56l8 8 14-14' },
  // O IRS em abril: o calendário, e o ponto de exclamação
  calendario: { linha: 'M82 40v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6h52M18 42h50M34 16v14M66 16v14', pormenor: 'M50 54v14M50 78v.5' },
  // As contas: a calculadora, e a tecla do igual
  calculadora: { linha: 'M74 40V18a6 6 0 0 0-6-6H32a6 6 0 0 0-6 6v64a6 6 0 0 0 6 6h36a6 6 0 0 0 6-6v-4M38 24h24v10H38zM38 52v.5M50 52v.5M38 70v.5M50 70v.5', pormenor: 'M63 52v18' },
  // As mensagens: o balão, aberto, e os três pontos
  balao: { linha: 'M82 48c0-17-14-29-32-29S18 31 18 48c0 8 3 15 8 20l-4 14l14-6c4 2 9 3 14 3c10 0 19-4 25-10', pormenor: 'M38 48v.5M50 48v.5M62 48v.5' },
  // O site: a janela do browser, e o cursor
  janela: { linha: 'M86 46V26a6 6 0 0 0-6-6H20a6 6 0 0 0-6 6v48a6 6 0 0 0 6 6h28M14 36h72M24 28v.5M32 28v.5', pormenor: 'M58 52l24 10-11 4-4 11z' },
  // O Instagram: a máquina fotográfica, a objetiva aberta, e o flash
  camara: { linha: 'M50 30h12l6-8h-24l-6 8H20a6 6 0 0 0-6 6v38a6 6 0 0 0 6 6h60a6 6 0 0 0 6-6V36a6 6 0 0 0-6-6h-4M62 56a12 12 0 1 1-12-12', pormenor: 'M74 42h4' },
  // A agenda: cheia, a meio e com vagas (as casas ocupadas são barras, no pormenor; as livres, pontos)
  agendaCheia: { linha: 'M82 40v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6h52M18 42h50M34 16v14M66 16v14', pormenor: 'M30 56h8M46 56h8M62 56h8M30 72h8M46 72h8M62 72h8' },
  agendaMeio: { linha: 'M82 40v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6h52M18 42h50M34 16v14M66 16v14M66 56v.5M50 72v.5M66 72v.5', pormenor: 'M30 56h8M46 56h8M30 72h8' },
  agendaVagas: { linha: 'M82 40v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6h52M18 42h50M34 16v14M66 16v14M50 56v.5M66 56v.5M34 72v.5M50 72v.5M66 72v.5', pormenor: 'M30 56h8' },
};
const iconeDaMarca = (nome, { tamanho = 120 } = {}) => {
  const { linha, pormenor } = ICONES_DA_MARCA[nome];
  return `<svg class="icone-marca" style="width:${tamanho}px;height:${tamanho}px" viewBox="0 0 100 100" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${linha}" stroke="currentColor"/><path d="${pormenor}" stroke="#F2A65A"/></svg>`;
};

// Um autocolante rodado, como os do Instagram (x ou direita, e y: onde fica; rodar: em graus). Preso à direita, não sai
// da peça, seja qual for o comprimento do texto.
const autocolante = (texto, { x, direita, y, rodar = -6, claro = false } = {}) =>
  `<span class="autocolante${claro ? ' autocolante--claro' : ''}" style="${direita !== undefined ? `right:${direita}px` : `left:${x}px`};top:${y}px;transform:rotate(${rodar}deg)">${textoHtml(texto)}</span>`;

// As notas do telemóvel: o título, a data e a lista. ate: quantos itens já se veem (a nota vai-se escrevendo de slide
// para slide); o último que se vê fica realçado.
const CERTO_DA_NOTA = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4L18 8"/></svg>';
const notas = ({ titulo, data, itens, ate = itens.length }) =>
  `<div class="notas"><p class="notas__barra"><span>‹ Notas</span><span>Feito</span></p><p class="notas__titulo">${textoHtml(titulo)}</p><p class="notas__data">${escapar(data)}</p><ul>${itens
    .slice(0, ate)
    .map((item, i) => `<li class="${i === ate - 1 ? 'notas__novo' : ''}"><span class="notas__bola">${i < ate - 1 ? CERTO_DA_NOTA : ''}</span><span>${textoHtml(item)}</span></li>`)
    .join('')}</ul></div>`;

// Um cartão de tweet, da conta do Consultório Aberto; o rodapé com ícones de linha (não emojis): [ícone, texto]
const tweet = (texto, { rodape = [['responder', 'Responde'], ['partilhar', 'Partilha'], ['guardar', 'Guarda']] } = {}) =>
  `<div class="tweet"><div class="tweet__topo"><span class="tweet__avatar">${simbolo({ anel: '#FAF7F2', altura: 56 })}</span><p class="tweet__nome">Consultório Aberto<small>@consultorioaberto</small></p></div><p class="tweet__texto">${textoHtml(texto)}</p><p class="tweet__rodape">${rodape.map(([icone, parte]) => `<span>${ICONE[icone]}${escapar(parte)}</span>`).join('')}</p></div>`;

// O bingo: 9 casas, a do meio é a livre, em pinho, com o símbolo da versão escura (o traço alperce nunca vai sobre alperce)
const bingo = (casas) =>
  `<div class="bingo">${casas.map((casa) => (casa ? `<span class="bingo__casa">${textoHtml(casa)}</span>` : `<span class="bingo__casa bingo__casa--livre">${simbolo({ anel: '#FAF7F2', altura: 70 })}<small>Livre</small></span>`)).join('')}</div>`;

// "Agora também tratas de…": cada coisa numa etiqueta com o ícone dela, umas por cima das outras, tortas
const etiquetas = (itens) =>
  `<div class="etiquetas">${itens.map(([icone, texto], i) => `<span class="etiquetas__item" style="transform:rotate(${[-3, 2, -1.5, 3, -2][i % 5]}deg)">${iconeDaMarca(icone, { tamanho: 66 })}${textoHtml(texto)}</span>`).join('')}</div>`;

// IRS Jovem: a parte isenta em cada um dos 10 anos
function graficoIrsJovem() {
  const grupos = [
    { valor: 100, anos: [1] },
    { valor: 75, anos: [2, 3, 4] },
    { valor: 50, anos: [5, 6, 7] },
    { valor: 25, anos: [8, 9, 10] },
  ];
  const alturaMaxima = 330;
  return `<div class="grafico">${grupos
    .map(
      ({ valor, anos }) => `<div class="grafico__grupo" style="flex:${anos.length}">
        <span class="grafico__valor">${valor}%</span>
        <div class="grafico__barras">${anos.map(() => `<i style="height:${Math.round((alturaMaxima * valor) / 100)}px"></i>`).join('')}</div>
        <div class="grafico__anos">${anos.map((ano) => `<span>${ano}.º</span>`).join('')}</div>
      </div>`,
    )
    .join('')}</div>
    <p class="grafico__legenda">Ano de trabalho. Em 2026, ficam isentos até 29 542 € por ano.</p>`;
}

// A ficha de um consultório no Google Maps (genérica, sem a marca da Google)
function fichaDoMapa() {
  const linhas = [
    ['etiqueta', 'Categoria', 'Psicólogo'],
    ['pino', 'Morada', 'Rua do Exemplo, 10, Braga'],
    ['relogio', 'Horário', 'Segunda a sexta, das 9h às 20h'],
    ['fotografia', 'Fotografias', 'O consultório, por dentro e por fora'],
    ['globo', 'Site', 'inesexemplo.pt'],
  ];
  return `<div class="ficha-mapa">
    <div class="ficha-mapa__fotos"><i></i><i></i><i></i></div>
    <p class="ficha-mapa__nome">Inês Exemplo · Psicóloga clínica</p>
    <ul>${linhas.map(([icone, rotulo, valor]) => `<li><span class="ficha-mapa__icone">${ICONE[icone]}</span><span><small>${rotulo}</small>${escapar(valor)}</span><span class="ficha-mapa__certo">${ICONE.certo}</span></li>`).join('')}</ul>
  </div>`;
}

// Uma situação do dia a dia de quem tem consultório (o post 19): o ícone da marca num arco e a frase. As de uma só profissão
// ficam nas cores dela, com a etiqueta "Só quem é … percebe".
const situacao = ({ numero, total, icone, titulo, texto = '', profissao = '', quem = '', fundo = 'papel', visual = '' }) =>
  naCorDa(
    profissao,
    `<div class="peca peca--${fundo} situacao">
    <div class="topo">${contador(numero, total)}${simbolo()}</div>
    <div class="situacao__corpo">
      ${quem ? `<span class="etiqueta">Só quem é ${escapar(quem)} percebe</span>` : ''}
      <span class="situacao__icone">${iconeDaMarca(icone, { tamanho: 124 })}</span>
      <h2 class="titulo situacao__titulo">${realcar(titulo)}</h2>
      ${texto ? `<p class="texto situacao__texto">${textoHtml(texto)}</p>` : ''}
      ${visual}
    </div>
  </div>`,
  );

// A nota do telemóvel do post 21: o que muda no 1.º e no 2.º ano a recibos verdes (valores de 2026, como no guia de
// quanto cobrar e na calculadora)
const NOTA = {
  titulo: 'Coisas que ninguém me disse quando abri atividade',
  data: '28 de janeiro de 2027 às 23:12',
  itens: [
    'Nos primeiros 12 meses, não se paga Segurança Social (se é a primeira vez a recibos verdes).',
    'No 1.º ano, o IRS só conta 37,5% do que se fatura; no 2.º, 56,25% (sem salário).',
    'Até aos 35 anos, o IRS Jovem isenta 100% no 1.º ano de trabalho.',
    'Só com recibos verdes, até cerca de 12 000 € por ano, não há IRS a pagar.',
    'Com um salário de pelo menos 537,13 €, a Segurança Social dos recibos verdes muitas vezes é zero.',
  ],
};

// ---------- As publicações ----------

const PUBLICACOES = [
  {
    pasta: '1-abrimos-em-breve',
    slides: [
      () => capa({ etiqueta: 'Sites para psicólogos', titulo: 'O teu consultório, *aberto* na internet.', sub: 'Abrimos em breve.', tamanho: 132, foto: 'sala-de-consulta', foco: 'center 62%' }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Um site feito para *psicólogos*.',
          texto: 'Com a cédula à vista e as regras do Código Deontológico. Pronto em até 3 dias úteis: respondes a umas perguntas, e nós tratamos do resto.',
          visual: janela({ captura: 'site-computador', largura: 900, x: 190, y: 660, endereco: 'inesexemplo.pt' }) + telemovel({ captura: 'site', largura: 290, x: 88, y: 800, z: 2 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'As vagas, *sempre certas*.',
          texto: 'Mudas no telemóvel, num toque, e o site atualiza-se sozinho. Sem vagas, o site oferece a lista de espera.',
          visual: telemovel({ captura: 'app-sem-vagas', largura: 400, x: 96, y: 700, z: 2, barra: BARRA_DO_HOJE }) + telemovel({ captura: 'site-sem-vagas', largura: 400, x: 584, y: 790 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, fundo: 'linho', centrar: true,
          titulo: 'Feito para as regras da *Ordem*.',
          visual: lista(['Cédula e ERS à vista', 'Aviso de privacidade', 'Livro de Reclamações', 'Sem testemunhos nem promessas', 'Domínio em teu nome'], { topo: 72 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t, largura: 540, tamanho: 104,
          titulo: 'Abrimos em *breve*.',
          texto: 'Entra na lista e sabe primeiro: avisamos-te no dia, com um email e mais nada.',
          pedido: 'Ligação na bio',
          visual: telemovel({ captura: 'principal-lista', largura: 400, x: 640, y: 300 }),
        }),
    ],
  },
  {
    pasta: '2-quanto-cobrar',
    slides: [
      () =>
        capa({
          etiqueta: 'Guia rápido · Recibos verdes', titulo: 'Quanto deves *cobrar* por consulta?', sub: 'Guarda para quando fores rever os teus preços.', tamanho: 132,
          foto: 'calculadora-e-euros', foco: 'center 30%',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'O preço não é o que *fica para ti*.',
          texto: 'Da consulta saem a Segurança Social, o IRS e os custos do consultório.',
          visual: cartao({ captura: 'calculadora-reparticao', largura: 740, x: 170, y: 660 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Segurança Social', centrar: true,
          titulo: '*21,4%* sobre 70% do que recebes.',
          tamanho: 104,
          visual: `<div class="destaque">${ICONE.certo}<p>Nos primeiros 12 meses de atividade, não pagas.</p></div>
            <div class="conta"><p class="conta__rotulo">Por exemplo, por cada 1000 € que recebes:</p><p class="conta__linha">1000 € × 70% × 21,4% = <strong>149,80 €</strong></p></div>`,
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'IRS', centrar: true,
          titulo: 'Pagas IRS sobre *75%* do que recebes.',
          tamanho: 104,
          texto: 'É assim no regime simplificado, em regra. E esses 75% somam-se aos teus outros rendimentos, como um salário.',
          visual: `<div class="barra-irs"><span class="barra-irs__parte barra-irs__parte--conta" style="flex:75">75% contam para o IRS</span><span class="barra-irs__parte" style="flex:25">25%</span></div>`,
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'IRS Jovem', centrar: true,
          titulo: 'Até aos 35 anos, parte do rendimento fica *isenta*.',
          tamanho: 96,
          texto: 'Nos primeiros 10 anos de trabalho, esta é a parte que não paga IRS:',
          visual: graficoIrsJovem(),
        }),
      (n, t) =>
        final({
          numero: n, total: t, largura: 540, tamanho: 100,
          titulo: 'Faz a conta em *1 minuto*.',
          texto: 'A nossa calculadora grátis diz-te o preço mínimo, ou quanto te fica, já com a Segurança Social, o IRS e o IRS Jovem.',
          pedido: 'Ligação na bio',
          nota: 'Valores de 2026. Confirma com um contabilista.',
          visual: telemovel({ captura: 'calculadora-resultado', largura: 400, x: 640, y: 300 }),
        }),
    ],
  },
  {
    pasta: '4-agenda-cheia',
    slides: [
      () => capa({ etiqueta: 'Agenda', titulo: 'A agenda está cheia. *E agora?*', tamanho: 140, foto: 'agenda', foco: '62% center' }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Diz no site que não tens *vagas*.',
          texto: 'E muda quando abrir uma. Quem liga para um consultório cheio sem saber fica com má impressão.',
          visual: telemovelEmBaixo('site-sem-vagas', { y: 700 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Oferece a lista de *espera*.',
          texto: 'Em vez do silêncio, uma alternativa: «Deixe o seu contacto e aviso quando abrir uma vaga.»',
          visual: telemovelEmBaixo('site-lista-de-espera', { y: 700 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Indica colegas com *vagas*.',
          texto: 'Quem te procura não fica sem resposta. E quando és tu que tens vagas, apareces nos sites dos colegas cheios.',
          visual: telemovelEmBaixo('rede', { y: 640 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'No Consultório Aberto, isto faz-se *num toque*.',
          texto: 'As vagas, a lista de espera e a rede de colegas, no teu telemóvel. Abrimos em breve.',
        }),
    ],
  },
  {
    pasta: '5-google-maps',
    slides: [
      () =>
        capa({
          etiqueta: 'Google Maps',
          titulo: 'Quando procuram um psicólogo perto de casa, *apareces*?',
          tamanho: 112,
          antes: `<div class="pesquisa">${ICONE.lupa}<span>psicólogo perto de mim</span><i class="pesquisa__cursor"></i></div>`,
          foto: 'rua-de-lisboa',
          foco: 'center 30%',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Passo 1 de 3', centrar: true,
          titulo: 'Cria o *perfil*.',
          texto: 'Com a tua conta Google, em:',
          visual: `<div class="endereco-web">${ICONE.globo}<span>business.google.com</span></div><div class="aviso"><span class="aviso__icone">!</span><p><strong>Já existe um perfil do teu consultório?</strong> Pede acesso a ele, em vez de criares outro.</p></div>`,
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Passo 2 de 3', centrar: true,
          titulo: 'Confirma que é *teu*.',
          texto: 'A Google escolhe como. Muitas vezes, é um vídeo curto gravado no consultório, a mostrar:',
          visual: lista(['A rua ou a placa', 'A sala', 'Tu a abrir a porta', '!Papéis de pacientes, nunca'], { topo: 48, icones: { 'A rua ou a placa': ICONE.placa, 'A sala': ICONE.sala, 'Tu a abrir a porta': ICONE.porta } }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Passo 3 de 3', centrar: true,
          titulo: 'Completa *tudo*.',
          texto: 'Quanto mais completo, mais confiança dá a quem te encontra.',
          visual: fichaDoMapa(),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Só dás consultas *online*?',
          texto: 'A Google não aceita perfis sem um sítio onde se receba pessoas. Nesse caso, o que conta é o site.',
          visual: fotografiaEmCartao({ nome: 'portatil-em-casa', x: 88, y: 600, largura: 904, altura: 660, foco: 'center 18%' }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'No Consultório Aberto, tratamos do perfil *contigo*.',
          texto: 'Abrimos em breve.',
        }),
    ],
  },
  {
    pasta: '6-o-que-vem-incluido',
    slides: [
      () => capa({ etiqueta: 'O que inclui', titulo: 'O que vem num site do *Consultório Aberto*.', tamanho: 132, foto: 'cadeirao-e-plantas', foco: 'center 45%' }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'O site, pronto em *3 dias úteis*.',
          texto: 'Num de seis desenhos, com as tuas cores e as fotografias do consultório. Um domínio em teu nome (como inesexemplo.pt) é opcional: mais 30 € por ano.',
          visual: janela({ captura: 'site-computador', largura: 960, x: 60, y: 740, endereco: 'inesexemplo.pt' }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'A tua *app*.',
          texto: 'As vagas, os horários livres, o aviso de férias e os textos, a mudar no telemóvel. Guardas, e o site muda logo.',
          visual: telemovelEmBaixo('app', { y: 720, barra: BARRA_DO_HOJE }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Os papéis do *consultório*.',
          texto: 'Consentimento informado, contrato terapêutico e aviso de privacidade, já com os teus dados. E cartões de visita e um cartaz com código QR, no desenho do teu site.',
          visual:
            papel({ captura: 'papel-consentimento', largura: 400, x: 70, y: 790, rodar: -7 }) +
            papel({ captura: 'papel-contrato', largura: 400, x: 360, y: 740, rodar: 2, z: 2 }) +
            papel({ captura: 'papel-cartaz-qr', largura: 380, x: 650, y: 800, rodar: 8 }) +
            papel({ captura: 'papel-cartao', largura: 400, x: 560, y: 1080, rodar: -4, z: 3 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Para te *encontrarem*.',
          texto: 'O perfil no Google Maps, se tiveres consultório, e o teu site, com o teu nome e a tua cidade.',
          visual: telemovelEmBaixo(EXEMPLOS.sofia.captura, { y: 640, barra: EXEMPLOS.sofia.barra }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: '',
          // Desde 10/11/2026, os 99 € de lançamento valem só no 2.º e no 3.º ano (pesquisa/17, «Os preços»)
          antes: `<div class="preco"><p><strong>149 €</strong><span>de entrada, com o primeiro ano.</span></p><p><strong>99 €</strong><span>por ano, no 2.º e no 3.º ano.</span></p></div>`,
          texto: 'Preço de lançamento, para quem entra na lista e pede o site no primeiro mês. O preço normal é 199 € e 119 € por ano. Vês o site pronto antes de pagar.',
        }),
    ],
  },

  // ---------- Semanas 4 a 6 ----------
  {
    pasta: '7-plataformas-ou-site-proprio',
    slides: [
      () => capa({ etiqueta: 'Site próprio', titulo: 'Plataformas de marcação ou site próprio? *Podes ter os dois.*', tamanho: 112 }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true, tamanho: 112,
          titulo: 'As plataformas *trazem* pacientes.',
          texto: 'Muitas pessoas procuram lá, e marcar é fácil. Para muitos psicólogos, valem a pena.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true, fundo: 'linho', tamanho: 112,
          titulo: 'Mas lá, não estás *só*.',
          texto: 'Estás ao lado de outros colegas, com as regras e os preços da plataforma, que podem mudar.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'O site é a tua *casa*.',
          texto: 'O teu nome, a tua abordagem e as tuas vagas. Quem te procura pelo nome encontra-te a ti, e não uma lista.',
          visual: telemovelEmBaixo(EXEMPLOS.duarte.captura, { y: 700, barra: EXEMPLOS.duarte.barra }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Os dois, *juntos*.',
          visual: lista(['Na plataforma, quem procura um psicólogo', 'No site, quem te procura a ti', 'E o botão de marcar do site pode levar à agenda que já usas'], { topo: 64 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Um site teu, em *3 dias úteis*.',
          texto: 'Com o botão de marcar a levar à tua agenda online, se já usas uma. Abrimos em breve.',
        }),
    ],
  },
  {
    pasta: '8-primeira-pagina-do-site',
    slides: [
      () => capa({ etiqueta: 'O teu site', titulo: 'O que pôr na *primeira página* do teu site.', sub: 'Cinco pontos, por ordem.', tamanho: 124, foto: 'escritorio-com-portatil', foco: 'center 55%' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Ponto 1 de 5', centrar: true, tamanho: 104,
          titulo: 'Quem és e com quem *trabalhas*.',
          texto: 'Numa frase, como «Psicologia clínica para adultos, em Braga e online». Quem chega percebe logo se é para si.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Ponto 2 de 5', centrar: true, tamanho: 104,
          titulo: 'Se tens *vagas*.',
          texto: 'Um aviso claro poupa chamadas e dá confiança a quem te procura.',
          visual: fichasDasVagas(),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Ponto 3 de 5', centrar: true, tamanho: 104, fundo: 'linho',
          titulo: 'Como *marcar*.',
          texto: 'Um botão bem à vista: WhatsApp, telefone ou a tua agenda online. Quanto menos passos, melhor.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Ponto 4 de 5', centrar: true, tamanho: 104,
          titulo: 'A tua *cédula*.',
          texto: 'O número e o nome da Ordem, à vista. Quem procura ajuda quer saber que és mesmo psicólogo.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Ponto 5 de 5', centrar: true, tamanho: 104, fundo: 'linho',
          titulo: 'Uma fotografia *tua*.',
          texto: 'Com boa luz e a olhar para a câmara. As pessoas escolhem quem lhes inspira confiança.',
        }),
      (n, t) =>
        final({
          numero: n, total: t, largura: 540, tamanho: 96,
          titulo: 'No Consultório Aberto, a primeira página já vem *assim*.',
          texto: 'Abrimos em breve.',
          pedido: 'Ligação na bio',
          visual: telemovel({ captura: EXEMPLOS.beatriz.captura, largura: 400, x: 640, y: 300, barra: EXEMPLOS.beatriz.barra }),
        }),
    ],
  },
  {
    pasta: '9-apresentacao-sem-jargao',
    slides: [
      () => capa({ etiqueta: 'Escrever', titulo: 'A tua apresentação, *sem jargão*.', sub: 'Um antes e depois.', tamanho: 132, foto: 'cafe-e-caderno', foco: 'center 45%' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Antes', centrar: true,
          titulo: 'Escrita para *colegas*.',
          visual: citacao('antes', '«Psicóloga com abordagem cognitivo-comportamental e integrativa, com intervenção baseada na evidência em perturbações de ansiedade e do humor.»'),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Depois', centrar: true,
          titulo: 'Escrita para quem procura *ajuda*.',
          visual: citacao('depois', '«Ajudo adultos a lidar com a ansiedade e com fases difíceis. Trabalhamos juntos, com objetivos claros, e vamos vendo o que muda.»'),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true, fundo: 'linho',
          titulo: 'Três *regras*.',
          visual: lista(['Escreve para quem procura ajuda, não para colegas', 'Usa as palavras de quem sofre: ansiedade, tristeza, stress', 'Uma ideia por frase'], { topo: 64 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'No Consultório Aberto, *escrevemos contigo*.',
          texto: 'Respondes a umas perguntas, e a primeira versão já vem escrita. Depois, mudas o que quiseres. Abrimos em breve.',
        }),
    ],
  },
  {
    pasta: '10-fotografias-com-o-telemovel',
    slides: [
      () => capa({ etiqueta: 'Fotografia', titulo: 'Uma boa fotografia tua, *com o telemóvel*.', sub: 'Cinco dicas.', tamanho: 124, foto: 'fotografar-com-o-telemovel', foco: 'center 40%' }),
      (n, t) => conteudo({ numero: n, total: t, etiqueta: 'Dica 1 de 5', centrar: true, tamanho: 112, titulo: 'Luz de *janela*.', texto: 'De frente para a janela, de dia. Nada de flash, nem da luz do teto.' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Dica 2 de 5', centrar: true, tamanho: 112, fundo: 'linho',
          titulo: 'A câmara à altura dos *olhos*.',
          texto: 'Pede a alguém, ou usa um tripé e o temporizador. De baixo para cima não favorece ninguém.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Dica 3 de 5', centrar: true, tamanho: 112,
          titulo: 'Um fundo *simples*.',
          texto: 'Uma parede clara ou o teu consultório arrumado. O que está atrás de ti também fala de ti.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Dica 4 de 5', centrar: true, tamanho: 112, fundo: 'linho',
          titulo: 'A câmara de *trás*.',
          texto: 'Tem mais qualidade do que a da frente. E o modo retrato desfoca o fundo.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Dica 5 de 5', centrar: true, tamanho: 112,
          titulo: 'Ao alto, e *muitas*.',
          texto: 'Tira várias, com um sorriso natural, e escolhe a que parece mais tu.',
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'No Consultório Aberto, a fotografia muda-se *num minuto*.',
          texto: 'Na app, no telemóvel, sempre que quiseres. Abrimos em breve.',
        }),
    ],
  },
  {
    pasta: '11-primeira-consulta-online',
    slides: [
      () => capa({ etiqueta: 'Consultas online', titulo: 'A primeira consulta online: *a lista*.', sub: 'O que preparar antes.', tamanho: 132, foto: 'portatil-e-auscultadores', foco: 'center 50%' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Antes da consulta', centrar: true,
          titulo: 'Envia tudo *com tempo*.',
          visual: lista(['A ligação da videochamada e como entrar', 'O consentimento, com a parte das consultas online', 'O que fazer se a ligação cair'], { topo: 64 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'O teu espaço', centrar: true, tamanho: 112, fundo: 'linho',
          titulo: 'Um sítio *só teu*.',
          texto: 'Silencioso, com a porta fechada, onde ninguém ouve. Luz de frente e um fundo neutro.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'A técnica', centrar: true,
          titulo: 'Testa *antes*.',
          visual: lista(['A câmara, o microfone e a internet', 'Auscultadores, para mais privacidade', 'O telemóvel à mão, se a chamada falhar'], { topo: 64 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'Com o paciente', centrar: true, tamanho: 112, fundo: 'linho',
          titulo: 'Combina o *essencial*.',
          texto: 'Confirma se pode falar à vontade e onde está, para o caso de uma urgência.',
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'No Consultório Aberto, o site explica *as consultas online*.',
          texto: 'E o consentimento já traz a parte das consultas online. Abrimos em breve.',
        }),
    ],
  },
  {
    pasta: '12-mito-ou-verdade',
    slides: [
      () => capa({ etiqueta: 'Mito ou verdade', titulo: '«Um site é caro e *dá trabalho*.»', tamanho: 132 }),
      (n, t) =>
        conteudo({
          numero: n, total: t, selo: { texto: 'Mito', tom: 'mito' }, centrar: true, tamanho: 112,
          titulo: '«É *caro*.»',
          texto: 'Para quem entra na lista e pede o site no primeiro mês: 149 € de entrada, com o primeiro ano, e 99 € por ano no 2.º e no 3.º ano. O domínio paga-se à parte.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, selo: { texto: 'Mito', tom: 'mito' }, centrar: true, tamanho: 112, fundo: 'linho',
          titulo: '«Dá *muito trabalho*.»',
          texto: 'Respondes a umas perguntas, em 3 minutos. Nós escrevemos, montamos e publicamos, em até 3 dias úteis.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, selo: { texto: 'Verdade', tom: 'verdade' }, centrar: true, tamanho: 112,
          titulo: '«Tem de estar *em dia*.»',
          texto: 'Vagas erradas enganam quem te procura. Por isso, mudam-se num toque, no telemóvel, e o site atualiza-se sozinho.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, selo: { texto: 'Verdade', tom: 'verdade' }, centrar: true, tamanho: 112, fundo: 'linho',
          titulo: '«Tem *regras*.»',
          texto: 'A cédula e o registo na ERS à vista, o aviso de privacidade e o Livro de Reclamações. Vem tudo de origem.',
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Sites para *psicólogos*, sem complicações.',
          texto: 'Vês o site pronto antes de pagar. Abrimos\u00a0em\u00a0breve.',
        }),
    ],
  },

  // ---------- Novidades: as clínicas ----------
  {
    pasta: '13-tambem-para-clinicas',
    slides: [
      () => capa({ etiqueta: 'Novidade', titulo: 'Também para *clínicas*.', tamanho: 140, foto: 'sala-com-sol', foco: 'center 55%' }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'A *equipa*, com a cédula de cada um.',
          texto: 'Cada psicólogo com a fotografia, o título, as áreas e a cédula da Ordem, como a lei pede.',
          visual: telemovelEmBaixo('clinica-equipa', { y: 680 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, fundo: 'linho', centrar: true,
          titulo: 'As regras da *Ordem*, para a equipa inteira.',
          visual: lista(['A cédula de cada um à vista', 'O registo na ERS e a licença à vista', 'O 112 e o SNS 24 sempre à vista', 'Sem testemunhos nem promessas', 'O site não guarda dados de pacientes'], { topo: 72 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'O *aspeto* da clínica.',
          texto: 'As caras da equipa logo no topo, o logótipo, as fotografias do espaço e as cores da clínica, num dos nossos desenhos. E a app, para mudarem tudo.',
          visual: janela({ captura: 'clinica-computador', largura: 960, x: 60, y: 690, endereco: 'clinicaexemplo.pt' }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: '',
          antes: `<div class="preco"><p><strong>499 €</strong><span>de entrada, com o primeiro ano.</span></p><p><strong>249 €</strong><span>por ano, com até 5 psicólogos.</span></p></div>`,
          pedido: 'Tudo em consultorioaberto.pt/clinicas',
        }),
    ],
  },

  // ---------- O piloto: quem quer o site antes de todos (plano.md, "O piloto") ----------
  {
    pasta: '14-acesso-antecipado',
    slides: [
      () => capa({ etiqueta: 'Acesso antecipado', titulo: 'Queres o teu site *antes de todos*?', sub: 'Procuramos 5 psicólogos para o piloto.', tamanho: 124, foto: 'cadeirao-e-plantas', foco: 'center 45%' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'O piloto', centrar: true, tamanho: 112,
          titulo: 'Antes de abrirmos, *5 sites*.',
          texto: 'Fazemos o site a 5 psicólogos, antes de todos, a preço de fundador. Só pagam depois de o verem pronto e o aprovarem. Em troca, pedimos-vos a vossa opinião sincera.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'O que ganhas', centrar: true, fundo: 'linho',
          titulo: 'O teu site, *já*.',
          visual: lista(['Pronto em até 3 dias úteis, feito para ti', 'Preço de fundador, só para os 5', 'Só pagas se o aprovares'], { topo: 64 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, etiqueta: 'O que pedimos', centrar: true,
          titulo: 'A tua *opinião*.',
          visual: lista(['Respostas curtas a 6 perguntas', 'Ou 15 minutos ao telefone, se preferires', 'O que mudavas, sem rodeios'], { topo: 64 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Queres entrar? Comenta *PILOTO*.',
          texto: 'Ou envia-nos mensagem. Escolhemos 5, o mais variados possível, e respondemos a todos.',
          pedido: 'Comenta PILOTO',
          nota: 'Para psicólogos com cédula da Ordem.',
        }),
    ],
  },

  // ---------- Uma publicação por profissão: o que o site faz pelas regras de cada uma (pesquisa/10) ----------
  {
    pasta: '15-nutricionistas',
    profissao: 'nutricao',
    slides: [
      () => capaDaProfissao({ profissao: 'nutricao', etiqueta: 'Para nutricionistas', titulo: 'Um site com as regras da *nutrição*.' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'A tua cédula, *à vista*.',
          texto: 'Com o «N» e o nome da Ordem, como pede o código. E só o que podes dizer: nada de «cura» nem de resultados garantidos.',
          visual: cartaoDaCedula('Ordem dos Nutricionistas n.º 1234N'),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, fundo: 'linho', centrar: true,
          titulo: 'Consultório, online, ou os *dois*.',
          visual: lista(['O acompanhamento por videochamada', 'A primeira avaliação, presencial', 'As vagas a mudar no telemóvel'], { topo: 64 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Quanto cobrar, com a *quota* da Ordem.',
          texto: 'A calculadora grátis já conta com a Segurança Social, o IRS e a quota da Ordem dos Nutricionistas.',
          visual: cartao({ captura: 'calculadora-reparticao', largura: 740, x: 170, y: 720 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Abrimos em *breve*.',
          texto: 'Para nutricionistas, psicólogos, fisioterapeutas e terapeutas da fala. Entra na lista e sabe primeiro.',
          pedido: 'Ligação na bio',
        }),
    ],
  },
  {
    pasta: '16-fisioterapeutas',
    profissao: 'fisioterapia',
    slides: [
      () => capaDaProfissao({ profissao: 'fisioterapia', etiqueta: 'Para fisioterapeutas', titulo: 'Um site com as regras da *fisioterapia*.' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: '«Fisioterapeuta», *sempre*.',
          texto: 'O título por extenso e a cédula da Ordem à vista, como pede o código. Sem garantir resultados.',
          visual: cartaoDaCedula('Ordem dos Fisioterapeutas n.º 1234'),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, fundo: 'linho', centrar: true,
          titulo: 'O espaço, *dentro das regras*.',
          visual: lista(['A licença de funcionamento', 'O registo na ERS', 'O Livro de Reclamações', 'Os preços à vista'], { topo: 64 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Os papéis, com o contacto físico *explicado*.',
          texto: 'O consentimento informado já vem com as regras do código da Ordem:',
          tamanho: 88,
          visual: lista(['O que vais fazer, explicado antes', 'O utente pode pedir para parar', 'Outras pessoas, só com o acordo dele'], { topo: 56 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Abrimos em *breve*.',
          texto: 'Para fisioterapeutas, psicólogos, nutricionistas e terapeutas da fala. Entra na lista e sabe primeiro.',
          pedido: 'Ligação na bio',
        }),
    ],
  },
  {
    pasta: '17-terapeutas-da-fala',
    profissao: 'terapia-da-fala',
    slides: [
      () => capaDaProfissao({ profissao: 'terapia-da-fala', etiqueta: 'Para terapeutas da fala', titulo: 'Um site com as regras da *terapia da fala*.', tamanho: 116 }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'A cédula da *ACSS*.',
          texto: 'Sem Ordem, a cédula é emitida pela ACSS, e o site diz isso mesmo. Nunca «membro da Ordem».',
          visual: cartaoDaCedula('C-012345678, emitida pela ACSS'),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, fundo: 'linho', centrar: true,
          titulo: 'Um site que *informa*.',
          texto: 'O que fazes, para quem, onde e quanto custa. Sem elogios nem promessas.',
          visual: lista(['Bebés, crianças, adultos e idosos', 'A fala, a linguagem, a voz e a deglutição', 'Sessões presenciais e online'], { topo: 56 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Os papéis, com a *família* por perto.',
          texto: 'O consentimento informado já diz como trabalhas com as crianças:',
          tamanho: 88,
          visual: lista(['A família faz parte do trabalho', 'A escola e o médico, só com autorização', 'As gravações, só com consentimento escrito'], { topo: 56 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Abrimos em *breve*.',
          texto: 'Para terapeutas da fala, psicólogos, nutricionistas e fisioterapeutas. Entra na lista e sabe primeiro.',
          pedido: 'Ligação na bio',
        }),
    ],
  },

  // ---------- Fora da app: factos, a marca e o dia a dia do consultório ----------
  {
    pasta: '18-sabias-que',
    slides: [
      () =>
        capa({
          etiqueta: 'Sabias que?', titulo: '6 factos sobre ter *consultório de psicologia*.', sub: 'Guarda para ler com calma.', tamanho: 116,
          antes: `<div class="capa__simbolos">${simbolo({ anel: '#FAF7F2', traco: PROFISSOES.psicologia.cor, altura: 86 })}</div>`,
        }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, valor: '1530', titulo: 'psicólogos começaram o *estágio* em 2025.', texto: 'O número mais alto dos últimos cinco anos.', fonte: 'Renascença, junho de 2026' }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, fundo: 'pinho', valor: '5', titulo: 'anos, no mínimo, a guardar os *registos* de cada cliente.', texto: 'Contados a partir do fim da intervenção. Os registos são do cliente.', fonte: 'Código Deontológico, ponto 5.5' }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, valor: '16', titulo: 'anos: a partir daqui, o jovem também dá o *consentimento*.', texto: 'Nas intervenções clínicas, conforme a maturidade, além dos pais.', fonte: 'Código Deontológico, ponto 1.8' }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, fundo: 'pinho', valor: '10', titulo: 'dias úteis para responder a uma *reclamação*.', texto: 'A do Livro de Reclamações, que depois segue para a ERS com a resposta.', fonte: 'Decreto-Lei n.º 156/2005 e ERS' }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, valor: '650 €', titulo: 'de coima, no mínimo, sem o *Livro de Reclamações* no site.', texto: 'O acesso ao livro eletrónico tem de estar à vista, de forma destacada.', fonte: 'Decreto-Lei n.º 156/2005' }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, fundo: 'pinho', valor: '0 €', titulo: 'de IVA nas consultas de *psicologia*.', texto: 'Estão isentas, como as das outras profissões de saúde: não cobras IVA.', fonte: 'Código do IVA, artigo 9.º' }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Qual destes *não sabias*?',
          texto: 'Diz-nos nos comentários. E envia a um colega que vai gostar de saber.',
        }),
    ],
  },
  {
    pasta: '19-so-quem-tem-consultorio',
    slides: [
      () =>
        capa({
          etiqueta: 'Só quem tem consultório', titulo: 'Coisas que só quem tem *consultório* percebe.', sub: 'Qual é a mais real?', tamanho: 120, foto: 'cafe-e-caderno', foco: 'center 40%',
          antes: autocolante('Marca um colega', { direita: 80, y: 120, rodar: 6 }),
        }),
      (n, t) => situacao({ numero: n, total: t, icone: 'porta', titulo: '«Só mais *uma coisa*…»', texto: 'Já com a mão na porta, no último minuto da consulta.' }),
      (n, t) =>
        situacao({
          numero: n, total: t, fundo: 'linho', icone: 'telemovel', titulo: 'As mensagens às *23h47*.',
          visual: conversa([['Olá! Desculpe a hora 🙈 Tem vaga amanhã?', '23:47']]),
        }),
      (n, t) => situacao({ numero: n, total: t, profissao: 'psicologia', quem: 'psicólogo', fundo: 'linho', icone: 'cadeirao', titulo: '«Estás a *analisar-me*, não estás?»', texto: 'Sempre que dizes a tua profissão numa festa.' }),
      (n, t) =>
        situacao({
          numero: n, total: t, icone: 'fatura', titulo: 'Explicar outra vez que *sim*, passas fatura.',
          visual: conversa([['Boa tarde! Passa fatura?', '14:10'], ['Sim, sempre, com o seu contribuinte 🙂', '14:12', true]]),
        }),
      (n, t) => situacao({ numero: n, total: t, icone: 'calendario', titulo: 'Abril. O IRS a *recibos verdes*.', texto: 'E a pergunta de sempre: «afinal, quanto fica para mim?»' }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Qual é a tua? *Conta-nos*.',
          texto: 'E marca um colega que também passa por isto.',
        }),
    ],
  },

  // ---------- Formatos de criador: POV, as notas do telemóvel, a opinião impopular ----------
  {
    pasta: '20-pov-abriste-consultorio',
    slides: [
      () =>
        capa({
          etiqueta: 'POV', titulo: 'Abriste *consultório*.', sub: 'E ninguém te avisou do resto.', tamanho: 150, foto: 'sala-branca', foco: 'center 55%',
          antes: autocolante('É real.', { direita: 90, y: 120, rodar: 8 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'Agora também tratas *de*…',
          visual: etiquetas([['calculadora', 'As contas e os recibos'], ['balao', 'As mensagens às 23h'], ['janela', 'O site'], ['camara', 'O Instagram'], ['calendario', 'O IRS em abril']]),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, fundo: 'linho', centrar: true,
          titulo: 'E as consultas? *Também*.',
          visual: conversa([['Olá! Ainda tem vaga para hoje?', '13:58'], ['Tenho às 18h! Envio já a morada 🙂', '14:01', true]]),
          texto: 'Entre duas consultas, ainda respondes a três mensagens.',
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Uma coisa a menos: *o site*.',
          texto: 'Respondes a umas perguntas em 3 minutos. Nós fazemos o resto, em até 3 dias úteis, com as regras da Ordem.',
          visual: lista(['As vagas mudam no telemóvel', 'A cédula e a ERS à vista', 'Vês o site antes de pagar'], { topo: 56 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Marca quem vive *isto*.',
          texto: 'A começar ou com anos de consultório: o caos é o mesmo.',
        }),
    ],
  },
  {
    pasta: '21-ninguem-me-disse',
    slides: [
      () =>
        capa({
          etiqueta: 'Guarda isto', titulo: 'Coisas que *ninguém* me disse quando abri atividade.', sub: 'Nas notas do telemóvel, às 23h12.', tamanho: 112,
          antes: autocolante('Guarda isto', { direita: 90, y: 110, rodar: 7 }),
        }),
      ...NOTA.itens.map((_, i) => (n, t) => `<div class="peca peca--linho nota-slide"><div class="topo">${contador(n, t)}${simbolo()}</div>${notas({ ...NOTA, ate: i + 1 })}</div>`),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Qual *não* sabias?',
          texto: 'Valores de 2026, para quem trabalha por conta própria. Antes de decidires, confirma com um contabilista. A nossa calculadora faz estas contas por ti.',
          pedido: 'A calculadora: ligação na bio',
        }),
    ],
  },
  {
    pasta: '23-horas-livres-sozinhas',
    slides: [
      () => capa({ etiqueta: 'A agenda do teu site', titulo: 'As horas livres aparecem *sozinhas*.', sub: 'Dizes uma vez o teu horário. O\u00a0site\u00a0faz\u00a0o\u00a0resto.', tamanho: 124, foto: 'chavena-a-janela' }),
      (n, t) =>
        conteudo({
          numero: n, total: t,
          titulo: 'O horário, *uma vez*.',
          texto: 'Os dias, as horas e onde dás consulta. As horas livres das próximas semanas calculam-se sozinhas.',
          visual: telemovel({ captura: 'app-agenda-horario', largura: 400, x: 96, y: 700, z: 2 }) + telemovel({ captura: 'site-horas', largura: 400, x: 584, y: 790 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, fundo: 'linho',
          titulo: '«Ficou *marcado*?»',
          texto: 'Quando alguém pede uma hora, ela sai do site e a app pergunta. Um toque, e fica marcada ou volta a aparecer. A mensagem chega pelo WhatsApp, como sempre.',
          visual: telemovelEmBaixo('app-agenda-pedida'),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Só se *quiseres*.',
          visual: lista(['Pelo contacto: só o WhatsApp', 'Com horas livres no site', 'Na tua agenda online', 'Sem dados dos teus pacientes', 'Sem mensalidade'], { topo: 72 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Menos uma coisa para *gerir*.',
          texto: 'Vem com o teu site. Abrimos em breve: entra na lista e sabe primeiro.',
        }),
    ],
  },
  {
    pasta: '22-opiniao-impopular',
    slides: [
      () => `<div class="peca peca--papel tweet-slide">${autocolante('Opinião impopular', { x: 88, y: 120, rodar: -4 })}${tweet('Um site com as vagas erradas é pior do que não ter site.')}<span class="deslizar deslizar--solto">${ICONE.seta}</span></div>`,
      (n, t) =>
        `<div class="peca peca--linho tweet-slide"><div class="topo">${contador(n, t)}${simbolo()}</div>${tweet('Quem te procura quer saber três coisas: se tens vaga, quanto custa e como marcar. Se o site diz «aceito novos pacientes» e a agenda está cheia desde março, a primeira impressão já correu mal.', { rodape: [['responder', '12'], ['partilhar', '4'], ['guardar', '38']] })}</div>`,
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Concordas? *Comenta*.',
          texto: 'Nos nossos sites, as vagas mudam num toque, no telemóvel. Sem vagas, o site oferece a lista de espera.',
        }),
    ],
  },

  // ---------- Útil: o que custa abrir consultório (as perguntas frequentes da ERS sobre o registo, de 05/12/2023) ----------
  {
    pasta: '24-registo-na-ers',
    slides: [
      () =>
        capa({
          etiqueta: 'Abrir consultório', titulo: 'O registo na *ERS* custa 1000 €. Ou 200 €.', sub: 'O que ninguém te diz antes de abrir consultório.', tamanho: 124,
          antes: autocolante('Guarda para quando abrires', { direita: 80, y: 40, rodar: 5 }),
        }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Quem tem de se *registar*?',
          texto: 'Todos os gabinetes de psicologia, antes da primeira consulta. Também:',
          visual: lista(['Quem só dá consultas online', 'Quem vai a casa dos pacientes', 'Em regra, quem arrenda uma sala e passa as faturas em seu nome'], { topo: 56 }),
        }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, valor: '1000 €', titulo: 'de *registo*, pagos na inscrição.', texto: 'E 500 € por ano, a partir de 12 meses depois. É\u00a0o mínimo, para quem trabalha sozinho: com mais profissionais, sobe.', fonte: 'ERS, com os valores da Portaria n.º 150/2015' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Quando baixa para *200 €*?',
          texto: 'E 25 € por ano. Só se for tudo verdade:',
          visual: lista(['Trabalhas sozinho, em espaço teu', 'Menos de 28 horas por semana', 'E prestas cuidados de saúde noutra instituição, ou tens reforma', '!Só com o consultório, mesmo com poucas horas: 1000 €'], { topo: 56 }),
        }),
      (n, t) => facto({ numero: n, total: t, profissao: 'psicologia', rotulo: false, fundo: 'pinho', valor: '1000 €', titulo: 'de coima, no\u00a0mínimo, sem *registo*.', texto: 'E até 3740,98 €, para quem trabalha em nome individual.', fonte: 'ERS, perguntas frequentes sobre o registo' }),
      (n, t) =>
        conteudo({
          numero: n, total: t, centrar: true,
          titulo: 'Depois do registo: a\u00a0certidão *afixada*.',
          texto: 'No consultório, à vista dos pacientes. E o número de registo, junto com a cédula:',
          visual: lista(['No site', 'Nos cartões de visita', 'Em tudo o que divulga as consultas'], { topo: 56 }),
        }),
      (n, t) =>
        final({
          numero: n, total: t,
          titulo: 'Qual é o *teu* caso?',
          texto: 'A lista grátis do que tratar para abrir consultório, por ordem. E envia a um colega que vai abrir.',
          pedido: 'A lista: ligação na bio',
          nota: 'Valores do site da ERS: confirma o teu caso antes de decidires.',
        }),
    ],
  },
];

// ---------- As stories ----------

const STORIES = [
  { ficheiro: '1-pergunta-rapida', html: story({ etiqueta: 'Pergunta rápida', titulo: 'Tens site para o teu *consultório*?', foto: 'sala-com-sol' }) },
  { ficheiro: '2-caixa-de-perguntas', html: story({ etiqueta: 'Caixa de perguntas', titulo: 'Qual é a parte mais *chata* de ter consultório?', foto: 'chavena-a-janela', marca: false }) },
  { ficheiro: '3a-quiz', html: story({ fundo: 'papel', etiqueta: 'Quiz', titulo: 'Numa consulta, o que sai *antes* de o dinheiro ser teu?', tamanho: 108 }) },
  {
    ficheiro: '3b-calculadora',
    html: story({
      fundo: 'linho',
      etiqueta: 'A resposta: os dois, e os custos',
      titulo: 'Faz a tua conta em *1 minuto*.',
      texto: 'A calculadora diz-te o preço mínimo, já com o IRS Jovem.',
      tamanho: 108,
      visual: telemovelNaStory('calculadora-resultado', { y: 770, altura: 640, largura: 480 }),
    }),
  },
  // A story 5 (o site de exemplo) é um vídeo: videos.js
  {
    ficheiro: '6-contagem-decrescente',
    html: story({ etiqueta: 'Contagem decrescente', titulo: 'Falta *pouco*.', texto: 'Ativa o lembrete e o Instagram avisa-te no dia.', tamanho: 150, foto: 'sala-branca', foco: 'center' }),
  },

  // ---------- Mais stories, para os dias entre as publicações (o calendário está em stories.md) ----------
  { ficheiro: '7-isto-ou-aquilo', html: story({ fundo: 'papel', etiqueta: 'Isto ou aquilo', titulo: 'Os teus pacientes marcam por *WhatsApp* ou por telefone?', tamanho: 104 }) },
  {
    ficheiro: '8-rede-de-colegas',
    html: story({
      fundo: 'linho', etiqueta: 'O que inclui', titulo: 'Agenda cheia? O site sugere *colegas*.', tamanho: 104,
      texto: 'Colegas da rede, com vagas. Ninguém paga nem recebe por isso.',
      visual: telemovelNaStory('rede', { y: 900, altura: 600, largura: 480 }),
    }),
  },
  { ficheiro: '9-quiz-irs-jovem', html: story({ fundo: 'pinho', etiqueta: 'Quiz', titulo: 'Até que idade há *IRS Jovem*?', tamanho: 130 }) },
  {
    ficheiro: '10-consentimento-gratis',
    html: story({
      fundo: 'linho', etiqueta: 'Grátis', titulo: 'O teu consentimento informado, *em 1 minuto*.', tamanho: 100,
      texto: 'Escreves os teus dados e sai pronto a imprimir. Não guardamos nada.',
      visual: telemovelNaStory('consentimento', { y: 960, altura: 560, largura: 480 }),
    }),
  },
  {
    ficheiro: '11-horarios-livres',
    html: story({
      fundo: 'papel', etiqueta: 'O que inclui', titulo: 'Tens uma hora livre? *Mostra-a*.', tamanho: 104,
      texto: 'O paciente toca na hora e pede-a por WhatsApp. As que já passaram saem sozinhas.',
      visual: telemovelNaStory('site-horarios', { y: 960, altura: 560, largura: 480 }),
    }),
  },
  {
    ficheiro: '12-papeis-do-consultorio',
    html: story({
      fundo: 'linho', etiqueta: 'O que inclui', titulo: 'Os papéis, já *preenchidos*.', tamanho: 112,
      texto: 'Consentimento, contrato e aviso de privacidade, com os teus dados e as regras da Ordem.',
      visual: papeisNaStory(),
    }),
  },
  { ficheiro: '13-pergunta-primeira-consulta', html: story({ fundo: 'pinho', etiqueta: 'Caixa de perguntas', titulo: 'O que te perguntam *sempre* antes da primeira consulta?', tamanho: 104 }) },
  {
    ficheiro: '14-diretorio',
    html: story({
      fundo: 'papel', etiqueta: 'O que inclui', titulo: 'Os pacientes procuram por *cidade*.', tamanho: 112,
      texto: 'No diretório de psicólogos, apareces com as tuas áreas e as tuas vagas.',
      visual: telemovelNaStory('diretorio', { y: 960, altura: 560, largura: 480 }),
    }),
  },
  {
    ficheiro: '15-dica-cedula',
    html: story({
      fundo: 'linho', etiqueta: 'Dica rápida', titulo: 'Põe a tua *cédula* à vista.', tamanho: 116,
      texto: 'No site, junto ao nome da Ordem. Quem te procura quer saber que tens cédula.',
      visual: cartaoDaCedula(),
    }),
  },
  { ficheiro: '16-manter-o-site-em-dia', html: story({ fundo: 'pinho', etiqueta: 'Diz-nos', titulo: 'Quanto te custa manter o site *em dia*?', tamanho: 116 }) },
  {
    ficheiro: '17-aviso-de-ferias',
    html: story({
      fundo: 'papel', etiqueta: 'O que inclui', titulo: 'Vais de férias? O site *avisa*.', tamanho: 112,
      texto: 'O aviso aparece no topo do site nos dias que escolheres, e desaparece sozinho.',
      visual: telemovelNaStory('site-aviso', { y: 960, altura: 560, largura: 480 }),
    }),
  },
  {
    ficheiro: '18-guia-quanto-cobrar',
    html: story({
      fundo: 'linho', etiqueta: 'Guia novo', titulo: 'Quanto cobrar por *consulta*?', tamanho: 116,
      texto: 'A Segurança Social, o IRS, o IRS Jovem e as contas, num guia.',
      visual: telemovelNaStory('guia', { y: 920, altura: 600, largura: 480 }),
    }),
  },
  {
    ficheiro: '19-passa-a-frente',
    html: story({
      fundo: 'papel', etiqueta: 'Lista de lançamento', titulo: 'Já estás na lista? *Passa à frente*.', tamanho: 104,
      texto: 'Por cada colega que entra pela tua ligação, sobes 10 lugares.',
      visual: telemovelNaStory('confirmar-fila', { y: 920, altura: 600, largura: 480 }),
    }),
  },
  {
    ficheiro: '20-cartoes-e-cartaz',
    html: story({
      fundo: 'linho', etiqueta: 'O que inclui', titulo: 'Cartões e um cartaz com *código QR*.', tamanho: 104,
      texto: 'No desenho e nas cores do teu site, prontos a imprimir, com o código que o abre.',
      visual: cartoesNaStory(),
    }),
  },
  {
    ficheiro: '22-o-que-vais-encontrar',
    html: story({
      fundo: 'linho', etiqueta: 'Falta pouco', titulo: 'O que vais encontrar *no dia*.', tamanho: 116,
      visual: lista(['O teu site, pronto em até 3 dias úteis', 'As vagas no telemóvel, num toque', 'Os papéis do consultório, preenchidos'], { topo: 64 }),
    }),
  },
  { ficheiro: '23-duvidas', html: story({ fundo: 'pinho', etiqueta: 'Caixa de perguntas', titulo: 'Dúvidas antes de *abrirmos*?', texto: 'Pergunta aqui. Respondemos a todas nas próximas stories.', tamanho: 130 }) },
  {
    ficheiro: '24-ja-abrimos',
    html: story({ etiqueta: 'Lançamento', titulo: 'Já *abrimos*.', texto: 'Responde a umas perguntas e vê o teu site a nascer. Em até 3 dias úteis, está no ar.', tamanho: 170, foto: 'sala-de-consulta', foco: 'center 60%' }),
  },
  {
    ficheiro: '25-ve-o-teu-site-a-nascer',
    html: story({
      fundo: 'papel', etiqueta: 'Já abrimos', titulo: 'O teu site, *a nascer*.', tamanho: 124,
      texto: 'Cada resposta muda o site, ao vivo. Experimenta.',
      visual: telemovelNaStory('comecar-10-site', { y: 880, altura: 640, largura: 480, alturaCss: 872 }),
    }),
  },
  // A story 26 (os quatro desenhos) e a 28 (escreve o teu nome) são vídeos: videos.js
  {
    ficheiro: '27-tens-uma-clinica',
    html: story({
      fundo: 'linho', etiqueta: 'Novidade', titulo: 'Tens uma *clínica*?', tamanho: 124,
      texto: 'O site da equipa, com a cédula de cada um. 499 € de entrada, com o primeiro ano.',
      visual: telemovelNaStory('clinica', { y: 940, altura: 600, largura: 470 }),
    }),
  },
  // O piloto (o post 14): as respostas a uma story chegam às mensagens, por isso não levam autocolante, e o espaço dele
  // fica com o que a pessoa ganha e o campo de resposta, já com a palavra
  {
    ficheiro: '29-acesso-antecipado',
    html: story({
      fundo: 'pinho', etiqueta: 'Acesso antecipado', titulo: 'Queres o teu site *antes de todos*?', tamanho: 124, cheia: true,
      texto: 'Procuramos 5 psicólogos para o piloto.',
      visual:
        lista(['O teu site antes de todos', 'A preço de fundador, pago só se o aprovares', 'Em troca, a tua opinião sincera'], { topo: 56 }) +
        resposta('PILOTO', 'Responde a esta story com esta palavra'),
    }),
  },
  {
    ficheiro: '30-piloto-ultimos-dias',
    html: story({
      fundo: 'linho', etiqueta: 'Piloto', titulo: 'Ainda vais *a tempo*.', tamanho: 150, cheia: true,
      texto: 'Escolhemos os 5 no domingo. Para entrares:',
      visual:
        lista(['Comenta PILOTO no post do piloto', 'Responde PILOTO a esta story', 'Ou envia-nos mensagem'], { topo: 56 }) +
        resposta('PILOTO', 'Responde aqui em baixo'),
    }),
  },
  // As quatro profissões: uma sondagem, uma story por profissão e as regras que mudam de uma para outra
  {
    ficheiro: '31-que-profissao',
    html: story({
      fundo: 'papel', etiqueta: 'Sondagem', titulo: 'Para que *profissão* querias o site?', tamanho: 112,
      texto: 'Fazemos sites para psicólogos, nutricionistas, fisioterapeutas e terapeutas da fala.',
    }),
  },
  {
    ficheiro: '32-nutricionistas',
    html: storyDaProfissao({ profissao: 'nutricao', etiqueta: 'Para nutricionistas', titulo: 'Nutricionista? Isto é *para ti*.', foto: 'fruta-e-legumes', foco: 'center', itens: ['A cédula com o «N»', 'Consultas online', 'Pronto em 3 dias úteis'] }),
  },
  {
    ficheiro: '33-fisioterapeutas',
    html: storyDaProfissao({ profissao: 'fisioterapia', etiqueta: 'Para fisioterapeutas', titulo: 'Fisioterapeuta? Isto é *para ti*.', foto: 'sala-de-fisioterapia', foco: '40% center', itens: ['A cédula da Ordem', 'A licença à vista', 'Pronto em 3 dias úteis'] }),
  },
  {
    ficheiro: '34-terapeutas-da-fala',
    html: storyDaProfissao({ profissao: 'terapia-da-fala', etiqueta: 'Para terapeutas da fala', titulo: 'Terapeuta da fala? Isto é *para ti*.', tamanho: 128, foto: 'letras-de-brincar', foco: 'center', itens: ['A cédula da ACSS', 'Sem promessas', 'Pronto em 3 dias úteis'] }),
  },
  {
    ficheiro: '35-quota-da-ordem',
    html: story({
      fundo: 'pinho', etiqueta: 'Ferramenta grátis', titulo: 'Quanto cobrar, com a *quota* da Ordem.', tamanho: 108,
      texto: 'A calculadora diz o que entra nos custos: o gabinete, a quota, o seguro e a supervisão.',
      visual: telemovelNaStory('calculadora-resultado', { y: 900, altura: 620, largura: 480 }),
    }),
  },
  {
    ficheiro: '36-licenca',
    html: storyDaProfissao({ etiqueta: 'Fisioterapia e terapia da fala', titulo: 'A licença do espaço, *no site*.', tamanho: 128, foto: 'sala-de-fisioterapia', foco: '40% center', itens: ['Licença', 'Registo na ERS', 'Livro de Reclamações'] }),
  },
];

// Quiz e resposta, uma profissão de cada vez: a pergunta com a fotografia (o espaço do meio é para o autocolante de quiz)
// e, na story seguinte, a resposta com o número grande, na cor da profissão
STORIES.push(
  { ficheiro: '37a-quiz-psicologos', html: naCorDa('psicologia', story({ etiqueta: 'Quiz', titulo: 'Quantos psicólogos começaram o *estágio* em 2025?', tamanho: 108, foto: 'sala-de-consulta', foco: 'center 62%' })) },
  {
    ficheiro: '37b-resposta-psicologos',
    html: naCorDa('psicologia', story({ fundo: 'pinho', etiqueta: 'A resposta', titulo: '1530', tamanho: 300, texto: 'O número mais alto dos últimos cinco anos. Muitos vão abrir consultório em breve.', visual: pilulas(['Fonte: Renascença'], { soltas: true }) })),
  },
  { ficheiro: '38a-quiz-nutricionistas', html: naCorDa('nutricao', story({ etiqueta: 'Quiz', titulo: 'Um nutricionista pode dizer que é *especialista*?', tamanho: 108, foto: 'fruta-e-legumes', foco: '30% center' })) },
  {
    ficheiro: '38b-resposta-nutricionistas',
    html: naCorDa('nutricao', story({ fundo: 'pinho', etiqueta: 'A resposta', titulo: 'Só com o *título* da Ordem.', tamanho: 132, texto: 'Há três especialidades, atribuídas pela Ordem dos Nutricionistas. Sem o título, o site não diz «especialista».', visual: pilulas(['Nutrição Clínica', 'Alimentação Coletiva', 'Saúde Pública'], { soltas: true }) })),
  },
  { ficheiro: '39a-quiz-fisioterapeutas', html: naCorDa('fisioterapia', story({ etiqueta: 'Quiz', titulo: 'Quantos fisioterapeutas há em *Portugal*?', tamanho: 112, foto: 'sala-de-fisioterapia', foco: '40% center' })) },
  {
    ficheiro: '39b-resposta-fisioterapeutas',
    html: naCorDa('fisioterapia', story({ fundo: 'pinho', etiqueta: 'A resposta', titulo: '14 485', tamanho: 260, texto: 'Com cédula, em setembro de 2025. Mais 42% do que em 2023.', visual: pilulas(['Fonte: Ordem dos Fisioterapeutas'], { soltas: true }) })),
  },
  { ficheiro: '40a-quiz-terapeutas-da-fala', html: naCorDa('terapia-da-fala', story({ etiqueta: 'Quiz', titulo: 'A terapia da fala tem *Ordem*?', tamanho: 120, foto: 'letras-de-brincar', foco: 'center' })) },
  {
    ficheiro: '40b-resposta-terapeutas-da-fala',
    html: naCorDa('terapia-da-fala', story({ fundo: 'pinho', etiqueta: 'A resposta', titulo: 'Não *tem*.', tamanho: 200, texto: 'A cédula é emitida pelo Estado, através da ACSS, desde a lei de 1999. No site, nunca «membro da Ordem».', visual: pilulas(['Decreto-Lei n.º 320/99'], { soltas: true }) })),
  },
  // A sondagem dos desenhos (o autocolante tem até 4 opções) e o emoji dos recibos verdes. Até 20/11/2026 era «Qual é a
  // tua cor?», com as cores das quatro profissões (quatroCores): até ao lançamento, só psicólogos
  { ficheiro: '41-qual-e-o-teu-desenho', html: story({ fundo: 'papel', etiqueta: 'Sondagem', titulo: 'Qual é o *teu* desenho?', tamanho: 128, texto: 'Quatro dos seis desenhos dos nossos sites.', visual: quatroDesenhos() }) },
  { ficheiro: '42-recibos-verdes', html: story({ etiqueta: 'Diz-nos', titulo: 'Quanto *adoras* passar recibos verdes?', tamanho: 116, foto: 'calculadora-e-euros', foco: 'center 30%' }) },
  {
    ficheiro: '43-consultorio-ou-online',
    html: `<div class="peca peca--pinho story story--dupla">
    <div class="dupla__foto dupla__foto--cima">${fotografia('sala-de-consulta', 'center 62%')}<span class="dupla__rotulo">Consultório</span></div>
    <div class="dupla__foto dupla__foto--baixo">${fotografia('portatil-em-casa', 'center 45%')}<span class="dupla__rotulo">Online</span></div>
    <div class="dupla__meio"><span class="etiqueta">Isto ou aquilo</span><h1 class="titulo" style="font-size:110px">${realcar('Onde preferes *dar consultas*?', { traco: false })}</h1></div>
  </div>`,
  },
);

// Formatos de criador nas stories: o bingo (print e marca), "Adiciona o teu", "termina a frase" e a agenda
STORIES.push(
  {
    ficheiro: '44-bingo',
    html: story({
      fundo: 'papel', etiqueta: 'Tira print e marca as tuas', titulo: 'Bingo de quem tem *consultório*.', tamanho: 104, cheia: true,
      visual:
        bingo(['Mensagem às 23h', '«Passa fatura?»', 'Desmarcação 10 minutos antes', 'O IRS em abril', null, 'O café frio entre consultas', '«Tem vaga para ontem?»', 'A agenda num caderno', 'O site com o horário antigo']) +
        `<p class="texto bingo__pedido">Quantas fizeste? Responde a esta story.</p>`,
    }),
  },
  {
    ficheiro: '45-mostra-o-teu-consultorio',
    html: story({ etiqueta: 'Adiciona o teu', titulo: 'Mostra-nos o teu *consultório*.', tamanho: 120, foto: 'consultorio-pintado', pintura: true, texto: 'Usa o autocolante e passa a um colega. Sem pacientes nem papéis à vista.' }),
  },
  {
    ficheiro: '46-termina-a-frase',
    html: story({ fundo: 'pinho', etiqueta: 'Termina a frase', titulo: 'Ter consultório é…', tamanho: 168, visual: `<p class="aspas" aria-hidden="true">“</p>` }),
  },
  {
    ficheiro: '48-ficou-marcado',
    html: story({
      fundo: 'papel', etiqueta: 'Novidade', titulo: 'As horas livres aparecem *sozinhas*.', tamanho: 100,
      texto: 'Quando alguém pede uma hora no teu site, a app pergunta: ficou marcado?',
      visual: telemovelNaStory('app-agenda-pedida', { y: 860, altura: 700, largura: 480 }),
    }),
  },
  {
    ficheiro: '47-a-tua-agenda',
    html: story({
      fundo: 'linho', etiqueta: 'Diz-nos', titulo: 'Como está a tua *agenda* esta semana?', tamanho: 112,
      visual: `<div class="agenda-icones">${[['agendaCheia', 'Cheia'], ['agendaMeio', 'Equilibrada'], ['agendaVagas', 'Com vagas']].map(([icone, nome]) => `<span>${iconeDaMarca(icone, { tamanho: 150 })}<small>${nome}</small></span>`).join('')}</div>`,
    }),
  },
);

// A capa da página de Facebook (1640 × 856): o essencial fica na faixa do meio, que o Facebook mostra no computador e no telemóvel
const CAPA_FACEBOOK = `<div class="peca peca--pinho facebook">
  ${anelGrande({ x: 1240, y: -150, largura: 560 })}
  <div class="facebook__meio">
    ${logotipo({ escuro: true, largura: 500 })}
    <p class="titulo facebook__frase">${realcar('Sites para *psicólogos*, prontos em 3 dias úteis.', { traco: false })}</p>
    <p class="facebook__nota">Abrimos em breve · consultorioaberto.pt</p>
  </div>
</div>`;

// A imagem que aparece quando se partilha um link da página principal (WhatsApp, Instagram, Facebook, LinkedIn), em
// app/public: 1200 × 630. Sem «Abrimos em breve», para servir antes e depois do lançamento; o essencial fica no meio,
// porque alguns sítios cortam os lados e mostram-na quadrada.
const imagemDePartilha = (frase, nota = 'Psicologia · Nutrição · Fisioterapia · Terapia da fala') => `<div class="peca peca--pinho partilha">
  ${anelGrande({ x: 900, y: -120, largura: 420 })}
  <div class="partilha__meio">
    ${logotipo({ escuro: true, largura: 380 })}
    <p class="titulo partilha__frase">${realcar(frase, { traco: false })}</p>
    <p class="partilha__nota">${nota}</p>
  </div>
</div>`;
const PARTILHA = imagemDePartilha('Sites para profissionais de saúde, prontos em *3 dias úteis*.');
const PARTILHA_CLINICAS = imagemDePartilha('Um site para a *clínica inteira*, pronto em 3 dias úteis.');
// A da página do pré-lançamento, só para psicólogos (pesquisa/17): diz «Abrimos em breve», porque só se usa antes de abrir.
// Desde 16/12/2026, com a promessa nova da abertura da página. Se mudar, muda-se também a descrição da
// imagem (o «alt») em pre-lancamento.html, lib/sites/modelo.js, /quanto-cobrar, /consentimento-informado e /site-em-ordem
const PARTILHA_PSICOLOGOS = imagemDePartilha('Tu dás as consultas. Do site *tratamos* nós.', 'Para psicólogos · Abrimos em breve · consultorioaberto.pt');
// A da página das clínicas antes de abrir, só de psicologia (app/modelos/principal/clinicas-pre-lancamento.html)
const PARTILHA_CLINICAS_PSICOLOGIA = imagemDePartilha('Um site para a *clínica inteira*, pronto em 3 dias úteis.', 'Clínicas de psicologia · Abrimos em breve');

// A capa do vídeo (publicação 3)
const CAPA_DO_VIDEO = `<div class="peca peca--pinho story capa-video">
  ${anelGrande({ x: 560, y: -170, largura: 620 })}
  <span class="etiqueta">Vê um site a nascer</span>
  <h1 class="titulo story__titulo" style="font-size:150px">${realcar('Um site em *3 minutos*.', { traco: false })}</h1>
  ${telemovel({ captura: 'comecar-10-site', largura: 520, x: 280, y: 820, alturaCss: 872 })}
</div>`;

// ---------- As camadas dos vídeos ----------

// Os telemóveis de cada vídeo: { largura, alturaCss, x, y }
const TELEMOVEIS = {
  assistente: { largura: 420, alturaCss: 872, x: 330, y: 1000 },
  site: { largura: 600, alturaCss: 844, x: 240, y: 430 },
  vagas: { largura: 480, alturaCss: 844, x: 300, y: 515 },
  exemplo: { largura: 520, alturaCss: 844, x: 280, y: 480 },
  familias: { largura: 540, alturaCss: 844, x: 270, y: 520 },
  nome: { largura: 500, alturaCss: 844, x: 290, y: 640 },
};

// As famílias do site, pela ordem da story 26 (a de FAMILIAS_DA_STORY, em capturas.cjs), e o nome que se escreve na
// story 28
const FAMILIAS_DO_VIDEO = [['editorial', 'Editorial'], ['atelier', 'Atelier'], ['mosaico', 'Mosaico'], ['essencial', 'Essencial']];
const NOME_DO_VIDEO = 'Joana Silva';

// O campo do nome da story 28, com o que já se escreveu e o cursor
const campoDoNome = (texto, cursor = true) =>
  `<div class="peca peca--transparente video-campo"><p class="video-campo__rotulo">O teu nome</p><div class="video-campo__caixa">${
    texto ? escapar(texto) : '<span class="video-campo__vazio">Por exemplo, Joana Silva</span>'
  }${cursor ? '<i class="video-campo__cursor"></i>' : ''}</div></div>`;

// Um botão ao meio, para o fim de uma story (a ligação vai no autocolante do Instagram)
const botaoDoVideo = (texto, opcoes) => ({ largura: 1080, altura: 220, transparente: true, html: `<div class="peca peca--transparente video-texto">${botao(texto, opcoes)}</div>` });
// A moldura sai com uma margem à volta, para a sombra
const MARGEM_DA_MOLDURA = 120;

const textoDoVideo = (titulo, { tamanho = 96, cor = 'pinho' } = {}) =>
  `<div class="peca peca--transparente video-texto" style="color:${cor === 'pinho' ? '#14352D' : '#FAF7F2'}"><h2 class="titulo" style="font-size:${tamanho}px">${realcar(titulo, { traco: cor === 'pinho' })}</h2></div>`;

function camadasDosVideos() {
  const camadas = {
    'reel-abertura': {
      ...STORY,
      html: `<div class="peca peca--pinho video-ecra">${anelGrande({ x: 560, y: -170, largura: 620 })}${simbolo({ anel: '#FAF7F2', altura: 96 })}<h1 class="titulo" style="font-size:150px">${realcar('Um site de psicólogo em *3 minutos*?', { traco: false })}</h1></div>`,
    },
    'reel-legenda-perguntas': { largura: 1080, altura: 150, transparente: true, html: `<div class="peca peca--transparente video-legenda"><p>Respondes a umas perguntas…</p></div>` },
    'reel-legenda-site': { largura: 1080, altura: 150, transparente: true, html: `<div class="peca peca--transparente video-legenda"><p>…e vês o teu site a nascer.</p></div>` },
    'reel-legenda-pronto': { largura: 1080, altura: 260, transparente: true, html: textoDoVideo('Pronto em *3 dias úteis*.', { tamanho: 110 }) },
    'reel-fecho': {
      ...STORY,
      html: `<div class="peca peca--pinho video-ecra">${anelGrande({ x: 560, y: -170, largura: 620 })}${logotipo({ escuro: true, largura: 560 })}<h1 class="titulo" style="font-size:150px">${realcar('Abrimos *em breve*.', { traco: false })}</h1>${botao('Entra na lista: ligação na bio', { claro: true })}</div>`,
    },
    'vagas-titulo-app': { largura: 1080, altura: 280, transparente: true, html: textoDoVideo('Mudar as vagas: *um toque*.', { tamanho: 92 }) },
    'vagas-titulo-site': { largura: 1080, altura: 280, transparente: true, html: textoDoVideo('O site atualiza-se *sozinho*.', { tamanho: 92 }) },
    // Story 5: o site de exemplo, a deslizar
    'exemplo-titulo': { largura: 1080, altura: 300, transparente: true, html: textoDoVideo('É assim que fica um site do *Consultório Aberto*.', { tamanho: 86 }) },
    'exemplo-fecho': botaoDoVideo('Vê o site inteiro: ligação na bio'),
    // Story 26: os quatro desenhos (as famílias), no mesmo site
    'familias-titulo': { largura: 1080, altura: 250, transparente: true, html: textoDoVideo('Quatro *desenhos*, a tua cor.', { tamanho: 100 }) },
    'familias-fecho': botaoDoVideo('Escolhe o teu: ligação na bio'),
    // Story 28: escreve o teu nome e vê o teu site
    'nome-titulo-1': { largura: 1080, altura: 220, transparente: true, html: textoDoVideo('Escreve o teu *nome*…', { tamanho: 100 }) },
    'nome-titulo-2': { largura: 1080, altura: 220, transparente: true, html: textoDoVideo('…e vê o *teu* site.', { tamanho: 100 }) },
    'nome-titulo-3': { largura: 1080, altura: 220, transparente: true, html: textoDoVideo('Três propostas, *só tuas*.', { tamanho: 100 }) },
    'nome-campo-sem-cursor': { largura: 1080, altura: 230, transparente: true, html: campoDoNome(NOME_DO_VIDEO, false) },
    'nome-fecho': {
      ...STORY,
      html: `<div class="peca peca--pinho video-ecra">${anelGrande({ x: 560, y: -170, largura: 620 })}${logotipo({ escuro: true, largura: 560 })}<h1 class="titulo" style="font-size:140px">${realcar('Experimenta com o *teu nome*.', { traco: false })}</h1>${botao('Na página principal: ligação na bio', { claro: true })}</div>`,
    },
  };
  // O campo do nome, letra a letra
  for (let letras = 0; letras <= NOME_DO_VIDEO.length; letras++) {
    camadas[`nome-campo-${letras}`] = { largura: 1080, altura: 230, transparente: true, html: campoDoNome(NOME_DO_VIDEO.slice(0, letras)) };
  }
  // As fichas das famílias, com a da família à vista escolhida
  for (const [familia] of FAMILIAS_DO_VIDEO) {
    camadas[`familias-fichas-${familia}`] = {
      largura: 1080,
      altura: 130,
      transparente: true,
      html: `<div class="peca peca--transparente video-fichas">${FAMILIAS_DO_VIDEO.map(([valor, nome]) => `<span class="video-ficha${valor === familia ? ' video-ficha--ativa' : ''}">${escapar(nome)}</span>`).join('')}</div>`,
    };
  }
  // Para cada telemóvel: a moldura (com o ecrã transparente) e a barra de estado (sem fundo, que o vídeo pinta)
  for (const [nome, { largura, alturaCss }] of Object.entries(TELEMOVEIS)) {
    const g = geometriaDoTelemovel(largura, alturaCss);
    camadas[`moldura-${nome}`] = {
      largura: largura + 2 * MARGEM_DA_MOLDURA,
      altura: g.altura + 2 * MARGEM_DA_MOLDURA,
      transparente: true,
      html: `<div class="peca peca--transparente"><div class="telemovel" style="left:${MARGEM_DA_MOLDURA}px;top:${MARGEM_DA_MOLDURA}px;width:${largura}px;height:${g.altura}px;border-width:${g.moldura}px;border-radius:${g.raio}px">${ilha(g)}</div></div>`,
    };
    camadas[`barra-${nome}`] = { largura: g.ecra, altura: g.barra, transparente: true, html: `<div class="peca peca--transparente">${barraDeEstado(g, 'transparent')}</div>` };
  }
  // Com as horas e os ícones em claro, para o «Hoje» da app (story 4)
  const daApp = geometriaDoTelemovel(TELEMOVEIS.vagas.largura, TELEMOVEIS.vagas.alturaCss);
  camadas['barra-vagas-clara'] = { largura: daApp.ecra, altura: daApp.barra, transparente: true, html: `<div class="peca peca--transparente">${barraDeEstado(daApp, 'transparent', true)}</div>` };
  return camadas;
}

// ---------- A página de cada peça ----------

const CSS = `
@font-face { font-family: 'Instrument Serif'; src: url('/letras/instrument-serif.woff2') format('woff2'); font-weight: 400; font-style: normal; }
@font-face { font-family: 'Instrument Serif'; src: url('/letras/instrument-serif-italico.woff2') format('woff2'); font-weight: 400; font-style: italic; }
@font-face { font-family: 'Instrument Sans'; src: url('/letras/instrument-sans.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { overflow: hidden; background: transparent; }
body { font-family: 'Instrument Sans', system-ui, sans-serif; color: #14352D; -webkit-font-smoothing: antialiased; }
ul { list-style: none; }

.peca { position: relative; overflow: hidden; display: flex; flex-direction: column; padding: 88px; }
.peca--pinho { background: #14352D; color: #FAF7F2; }
.peca--papel { background: #FAF7F2; }
.peca--linho { background: #F1ECE3; }
.peca--transparente { background: transparent; padding: 0; }

.topo { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; min-height: 52px; }
.contador { font-size: 26px; font-weight: 600; letter-spacing: 0.12em; color: #4D5A54; font-variant-numeric: tabular-nums; }
.peca--pinho .contador { color: rgba(250, 247, 242, 0.8); }
.simbolo { display: block; }
.capa__simbolo { margin-bottom: 40px; }
.capa__simbolos { display: flex; gap: 34px; margin-bottom: 56px; }

/* As peças de uma profissão (naCorDa): a cor dela no lugar do pinho, o tom claro no lugar do linho, os destaques na cor dela */
.peca--cor { background: var(--cor); color: #fff; }
.peca--clara { background: var(--cor-clara); }
.peca--cor .etiqueta, .peca--cor .contador { color: rgba(255, 255, 255, 0.88); }
.peca--cor .etiqueta::before { background: #fff; }
.peca--profissao:not(.peca--cor) .etiqueta::before { background: var(--cor); }
.peca--cor .titulo em { color: var(--cor-clara); }
.peca--cor .texto, .peca--cor .capa__sub { color: rgba(255, 255, 255, 0.9); }
.peca--cor .anel path { stroke: rgba(255, 255, 255, 0.14); }
.peca--cor .story__marca { color: rgba(255, 255, 255, 0.88); }
.peca--profissao .sublinhado svg { color: var(--cor); }
.peca--profissao .lista__icone { background: var(--cor-clara); color: var(--cor-texto); }
.peca--clara .lista__icone { background: var(--cor); color: #fff; }
.peca--profissao .botao { background: var(--cor-texto); }
.peca--profissao .deslizar { background: #fff; color: var(--cor-texto); }
.peca--cor .story__foto .veu { background: linear-gradient(to bottom, color-mix(in srgb, var(--cor) 96%, transparent) 0%, color-mix(in srgb, var(--cor) 86%, transparent) 30%, color-mix(in srgb, var(--cor) 30%, transparent) 58%, color-mix(in srgb, var(--cor) 20%, transparent) 78%, color-mix(in srgb, var(--cor) 60%, transparent) 100%); }

/* Pílulas e o arco com a fotografia (stories das profissões) */
.pilulas { position: absolute; left: 50%; bottom: -46px; z-index: 3; transform: translateX(-50%); display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; width: 940px; margin: 0; padding: 0; list-style: none; }
.pilulas li { padding: 20px 32px; border-radius: 999px; background: #fff; color: var(--cor-texto, #14352D); font-size: 34px; font-weight: 600; box-shadow: 0 18px 34px -20px rgba(0, 0, 0, 0.5); }
.pilulas--soltas { position: relative; left: auto; bottom: auto; transform: none; justify-content: flex-start; width: auto; margin-top: 56px; }
.arco { position: absolute; left: 170px; top: 800px; z-index: 1; width: 740px; height: 640px; }
.arco__foto { position: absolute; inset: 0; overflow: hidden; border-radius: 370px 370px 44px 44px; box-shadow: 0 60px 100px -50px rgba(0, 0, 0, 0.55); }
.story--arco .story__marca { top: 1640px; }

/* As quatro cores (a sondagem da story 41) */
.desenhos-fila { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-top: 60px; }
.desenhos-fila__item { display: grid; gap: 16px; justify-items: center; }
.desenhos-fila__ecra { width: 100%; height: 560px; overflow: hidden; border: 5px solid #14352D; border-radius: 30px; background: #fff; }
.desenhos-fila__ecra img { display: block; width: 100%; }
.desenhos-fila__item span { font-size: 34px; font-weight: 600; }

/* Uma situação: o emoji num círculo, a frase grande */
.situacao__corpo { position: relative; z-index: 2; margin: auto 0; }
/* O ícone num arco branco, a forma da porta da marca */
.situacao__icone { display: grid; place-items: center; width: 200px; height: 236px; margin-top: 34px; padding-top: 14px; border-radius: 100px 100px 30px 30px; background: #fff; color: #14352D; box-shadow: 0 30px 50px -30px rgba(20, 53, 45, 0.45); }
.situacao__titulo { margin-top: 48px; font-size: 96px; max-width: 900px; }
.situacao__texto { margin-top: 30px; max-width: 860px; }

/* Um autocolante rodado */
.autocolante { position: absolute; z-index: 4; padding: 22px 38px; border-radius: 999px; background: #F2A65A; color: #14352D; font-size: 40px; font-weight: 700; white-space: nowrap; box-shadow: 0 22px 40px -22px rgba(0, 0, 0, 0.55); }
.autocolante--claro { background: #FAF7F2; }

/* As notas do telemóvel */
.nota-slide { justify-content: flex-start; }
.notas { position: relative; z-index: 2; margin-top: 36px; overflow: hidden; border-radius: 44px; background: #fff; box-shadow: 0 50px 90px -50px rgba(20, 53, 45, 0.5); }
.notas__barra { display: flex; justify-content: space-between; margin: 0; padding: 34px 44px 10px; font-size: 34px; font-weight: 600; color: #D99A06; }
.notas__titulo { margin: 14px 0 0; padding: 0 48px; font-size: 50px; font-weight: 700; line-height: 1.12; color: #111; }
.notas__data { margin: 12px 0 0; padding: 0 48px; font-size: 26px; color: #8A8F9C; }
.notas ul { display: grid; gap: 8px; margin: 24px 0 36px; padding: 0 28px; list-style: none; }
.notas li { display: flex; align-items: flex-start; gap: 22px; padding: 12px 20px; border-radius: 24px; font-size: 35px; line-height: 1.3; color: #111; }
.notas__bola { flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin-top: 3px; border-radius: 50%; background: #E0A40B; }
.notas__bola svg { width: 28px; height: 28px; }
.notas__novo { background: #FFF4D2; }
.notas__novo .notas__bola { background: transparent; border: 3px solid #C7C7CC; }

/* O tweet */
.tweet-slide { justify-content: center; }
.tweet { position: relative; z-index: 2; padding: 60px; border-radius: 48px; background: #fff; border: 1px solid #E5DFD4; box-shadow: 0 50px 90px -50px rgba(20, 53, 45, 0.45); }
.tweet__topo { display: flex; align-items: center; gap: 26px; }
.tweet__avatar { display: grid; place-items: center; width: 104px; height: 104px; border-radius: 50%; background: #14352D; }
.tweet__nome { margin: 0; font-size: 40px; font-weight: 700; color: #14352D; }
.tweet__nome small { display: block; font-size: 30px; font-weight: 500; color: #4D5A54; }
.tweet__texto { margin: 40px 0 0; font-size: 60px; font-weight: 500; line-height: 1.24; color: #14352D; text-wrap: pretty; }
.tweet-slide .tweet__texto:only-of-type { font-size: 60px; }
.tweet__rodape { display: flex; gap: 52px; margin: 44px 0 0; padding-top: 30px; border-top: 1px solid #ECE6DB; font-size: 30px; color: #4D5A54; }
.tweet__rodape span { display: inline-flex; align-items: center; gap: 12px; }
.tweet__rodape svg { width: 36px; height: 36px; }
.deslizar--solto { position: absolute; right: 88px; bottom: 88px; }

/* POV: as etiquetas tortas */
.etiquetas { position: relative; z-index: 2; display: grid; justify-items: start; gap: 22px; margin-top: 60px; }
.etiquetas__item { display: inline-flex; align-items: center; gap: 22px; padding: 26px 40px; border-radius: 999px; background: #fff; border: 2px solid #14352D; font-size: 46px; font-weight: 600; color: #14352D; box-shadow: 0 18px 30px -22px rgba(20, 53, 45, 0.5); }
/* Em pinho, não em alperce: o pormenor alperce dos ícones nunca vai sobre alperce */
.etiquetas__item:nth-child(2n) { margin-left: 120px; background: #14352D; border-color: #14352D; color: #FAF7F2; }
.icone-marca { flex: none; display: block; }

/* O bingo */
.bingo { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 50px; }
.bingo__casa { display: grid; place-items: center; aspect-ratio: 1; padding: 18px; border-radius: 30px; background: #fff; border: 4px solid #14352D; text-align: center; font-size: 33px; font-weight: 600; line-height: 1.18; color: #14352D; }
.bingo__casa--livre { gap: 8px; background: #14352D; border-color: #14352D; color: #FAF7F2; }
.bingo__casa--livre small { font-size: 28px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
.bingo__pedido { margin-top: 40px; text-align: center; }

/* Termina a frase: as aspas em grande; a agenda com os ícones da marca */
.aspas { position: relative; z-index: 1; margin: 30px 0 0; font-family: 'Instrument Serif', Georgia, serif; font-size: 520px; line-height: 0.7; color: #F2A65A; }
.agenda-icones { position: relative; z-index: 2; display: flex; gap: 22px; margin-top: 70px; }
.agenda-icones span { flex: 1; display: grid; justify-items: center; gap: 14px; padding: 40px 10px 34px; border-radius: 110px 110px 36px 36px; background: #fff; border: 1px solid #E5DFD4; color: #14352D; }
.agenda-icones small { font-size: 32px; font-weight: 600; }

/* Uma conversa de mensagens */
.conversa { position: relative; z-index: 2; display: grid; gap: 24px; margin-top: 70px; }
.bolha { justify-self: start; max-width: 720px; margin: 0; padding: 30px 38px 22px; border-radius: 44px 44px 44px 12px; background: #fff; border: 1px solid #E5DFD4; font-size: 42px; line-height: 1.3; color: #14352D; box-shadow: 0 24px 40px -28px rgba(20, 53, 45, 0.35); }
.bolha small { display: block; margin-top: 10px; font-size: 26px; color: #4D5A54; text-align: right; }
.bolha--eu { justify-self: end; border-radius: 44px 44px 12px 44px; background: #DCE6D5; border-color: transparent; }

/* Um facto: o número grande, a frase e a fonte, com um arco por trás */
.facto__corpo { position: relative; z-index: 2; margin: auto 0; }
.facto__valor { margin: 30px 0 18px; font-family: 'Instrument Serif', Georgia, serif; font-size: 290px; line-height: 0.9; letter-spacing: -0.03em; color: #14352D; }
.peca--profissao .facto__valor { color: var(--cor-texto); }
.peca--pinho .facto__valor { color: #F2A65A; }
.peca--cor .facto__valor { color: #fff; }
.facto__titulo { font-size: 82px; max-width: 880px; }
.facto__texto { margin-top: 30px; max-width: 860px; }
.facto__fonte { position: relative; z-index: 2; margin: 0; font-size: 26px; color: #4D5A54; }
.peca--pinho .facto__fonte, .peca--cor .facto__fonte { color: rgba(255, 255, 255, 0.78); }
.facto__arco { position: absolute; right: -50px; bottom: -40px; z-index: 0; width: 440px; color: var(--cor, #14352D); opacity: 0.16; }
.peca--pinho .facto__arco, .peca--cor .facto__arco { color: #fff; opacity: 0.12; }

/* Isto ou aquilo: duas fotografias, uma em cima e outra em baixo, com a pergunta ao meio */
.story--dupla { padding: 0; }
.dupla__foto { position: absolute; left: 0; right: 0; height: 960px; overflow: hidden; }
.dupla__foto--cima { top: 0; }
.dupla__foto--baixo { bottom: 0; }
.dupla__rotulo { position: absolute; left: 88px; padding: 18px 34px; border-radius: 999px; background: #FAF7F2; color: #14352D; font-size: 40px; font-weight: 600; }
.dupla__foto--cima .dupla__rotulo { top: 280px; }
.dupla__foto--baixo .dupla__rotulo { bottom: 300px; }
.dupla__meio { position: absolute; left: 60px; right: 60px; top: 50%; z-index: 2; transform: translateY(-50%); padding: 54px 60px; border-radius: 48px; background: #14352D; text-align: center; }
.dupla__meio .etiqueta { justify-content: center; }
.dupla__meio .titulo { margin-top: 22px; }
.etiqueta { position: relative; z-index: 3; display: inline-flex; align-items: center; gap: 16px; font-size: 26px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #4D5A54; }
.etiqueta::before { content: ''; flex: none; width: 14px; height: 14px; border-radius: 50%; background: #F2A65A; }
.peca--pinho .etiqueta { color: rgba(250, 247, 242, 0.8); }

.titulo { position: relative; z-index: 2; font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; line-height: 1.02; letter-spacing: -0.018em; text-wrap: balance; }
.titulo em { font-style: italic; }
.peca--pinho .titulo em { color: #F2A65A; }
.sublinhado { position: relative; white-space: nowrap; }
.sublinhado svg { position: absolute; z-index: -1; left: -3%; bottom: 0.03em; width: 106%; height: 0.17em; color: #F2A65A; overflow: visible; }

.texto { position: relative; z-index: 2; font-size: 40px; line-height: 1.42; color: #4D5A54; text-wrap: pretty; }
.junto { white-space: nowrap; }
.peca--pinho .texto { color: rgba(250, 247, 242, 0.82); }
.conteudo__corpo { display: flex; flex-direction: column; align-items: stretch; }
.conteudo__corpo--centrado { flex: 1; justify-content: center; padding-bottom: 52px; }
.conteudo__corpo > .etiqueta { align-self: flex-start; }
.conteudo__corpo--centrado > :first-child { margin-top: 0; }
.conteudo__titulo { margin-top: 76px; }
.conteudo__etiqueta { margin-top: 72px; }
.conteudo__titulo--etiqueta { margin-top: 28px; }
.conteudo__texto { margin-top: 32px; }

.anel { position: absolute; z-index: 0; }
.foto { display: block; width: 100%; height: 100%; object-fit: cover; }
.veu { position: absolute; inset: 0; }
.capa__foto { position: absolute; left: 0; right: 0; top: 0; z-index: 0; height: 940px; }
.capa__foto .veu { background: linear-gradient(to bottom, rgba(20, 53, 45, 0.5) 0%, rgba(20, 53, 45, 0) 20%, rgba(20, 53, 45, 0) 40%, rgba(20, 53, 45, 0.78) 74%, #14352D 100%); }
.capa--foto .capa__meio { justify-content: flex-end; padding-bottom: 52px; }
.capa--foto .etiqueta { padding: 14px 26px 14px 22px; border-radius: 999px; background: rgba(20, 53, 45, 0.88); color: #FAF7F2; }
.story__foto { position: absolute; inset: 0; z-index: 0; }
.story__foto .veu { background: linear-gradient(to bottom, rgba(20, 53, 45, 0.94) 0%, rgba(20, 53, 45, 0.82) 30%, rgba(20, 53, 45, 0.3) 58%, rgba(20, 53, 45, 0.2) 78%, rgba(20, 53, 45, 0.55) 100%); }
.story__foto--pintura .veu { background: linear-gradient(to bottom, rgba(12, 38, 32, 0.55) 0%, rgba(12, 38, 32, 0.3) 40%, rgba(12, 38, 32, 0) 50%); }
.cartao-foto { position: absolute; z-index: 1; overflow: hidden; border-radius: 36px; box-shadow: 0 50px 90px -45px rgba(20, 53, 45, 0.6), 0 20px 40px -24px rgba(20, 53, 45, 0.25); }
.capa__meio { position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; }
.capa__sub { margin-top: 44px; font-size: 44px; line-height: 1.32; color: rgba(250, 247, 242, 0.82); }
.rodape { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; }
.logotipo { display: block; }
.deslizar { display: grid; place-items: center; width: 92px; height: 92px; border-radius: 50%; background: #F2A65A; color: #14352D; }
.deslizar svg { width: 42px; height: 42px; }
.endereco { font-size: 28px; font-weight: 600; color: #4D5A54; }

.final__meio { position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; }
.final__meio .texto { margin-top: 36px; }
.botao { position: relative; z-index: 2; display: inline-flex; align-items: center; gap: 18px; margin-top: 56px; padding: 30px 46px; border-radius: 999px; background: #14352D; color: #FAF7F2; font-size: 36px; font-weight: 600; box-shadow: 0 24px 44px -26px rgba(20, 53, 45, 0.9); }
.botao svg { width: 36px; height: 36px; }
.botao--alperce { background: #F2A65A; color: #14352D; box-shadow: none; }
.nota { margin-top: 36px; font-size: 28px; line-height: 1.45; color: #4D5A54; }

.telemovel { position: absolute; border-style: solid; border-color: #0E1311; background: transparent; box-shadow: 0 0 0 3px #2D3532, 0 70px 120px -55px rgba(20, 53, 45, 0.7), 0 30px 60px -30px rgba(20, 53, 45, 0.3); }
.telemovel__ecra { position: relative; overflow: hidden; background: #FAF7F2; }
.telemovel__barra { position: relative; display: flex; align-items: center; justify-content: space-between; font-weight: 600; color: #111; letter-spacing: -0.01em; }
.telemovel__barra svg { display: block; }
.telemovel__ilha { position: absolute; left: 50%; transform: translateX(-50%); border-radius: 999px; background: #0E1311; }
.telemovel__conteudo { overflow: hidden; }
.telemovel__conteudo img { display: block; width: 100%; }

.janela { position: absolute; overflow: hidden; border-radius: 22px; background: #fff; box-shadow: 0 0 0 1px rgba(20, 53, 45, 0.08), 0 50px 80px -40px rgba(20, 53, 45, 0.55), 0 20px 40px -20px rgba(20, 53, 45, 0.25); }
.janela img { display: block; width: 100%; }
.janela__barra { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 0 26px; background: #EDE7DD; border-bottom: 1px solid #E0D9CD; }
.janela__pontos { display: flex; gap: 10px; }
.janela__pontos i { width: 14px; height: 14px; border-radius: 50%; background: #D3CBBE; }
.janela__pontos--vazio { visibility: hidden; }
.janela__endereco { display: flex; align-items: center; justify-content: center; gap: 10px; width: 44%; border-radius: 999px; background: #FAF7F2; color: #4D5A54; font-weight: 500; }
.janela__endereco svg { width: 1em; height: 1em; }

.cartao-captura { position: absolute; overflow: hidden; box-shadow: 0 0 0 1px rgba(20, 53, 45, 0.06), 0 60px 110px -50px rgba(20, 53, 45, 0.55), 0 24px 48px -28px rgba(20, 53, 45, 0.25); }
.cartao-captura img { display: block; width: 100%; }
.papel { position: absolute; background: #fff; box-shadow: 0 50px 90px -45px rgba(20, 53, 45, 0.6), 0 2px 8px rgba(20, 53, 45, 0.1); }
.papel img { display: block; width: 100%; }

.lista { position: relative; z-index: 2; display: grid; gap: 18px; }
.lista__item { display: flex; align-items: center; gap: 28px; padding: 26px 34px; border-radius: 32px; background: #fff; border: 1px solid #E5DFD4; font-size: 40px; font-weight: 600; color: #14352D; }
.lista__icone { flex: none; display: grid; place-items: center; width: 60px; height: 60px; border-radius: 50%; background: #DCE6D5; color: #14352D; }
.lista__icone svg { width: 32px; height: 32px; }
.lista__item--nao { background: transparent; color: #4D5A54; }
.lista__item--nao .lista__icone { background: #ECEAE6; color: #4A4E59; }

.cedula-cartao { position: relative; z-index: 2; display: flex; align-items: center; gap: 28px; margin-top: 80px; padding: 36px 40px; border-radius: 32px; background: #fff; border: 1px solid #E5DFD4; font-size: 38px; font-weight: 600; line-height: 1.3; }
.cedula-cartao small { display: block; margin-bottom: 6px; font-size: 26px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #4D5A54; }
.facebook { padding: 0; align-items: center; justify-content: center; text-align: center; }
.facebook__meio { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 36px; }
/* Em duas linhas, dentro da faixa do meio: no telemóvel, o Facebook corta os lados da capa */
.facebook__frase { font-size: 88px; max-width: 1080px; line-height: 1.1; }
.facebook__nota { font-size: 30px; font-weight: 600; color: rgba(250, 247, 242, 0.75); }
.partilha { padding: 0 80px; align-items: center; justify-content: center; text-align: center; }
.partilha__meio { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center; gap: 28px; }
.partilha__frase { font-size: 68px; max-width: 900px; line-height: 1.1; }
.partilha__nota { font-size: 24px; font-weight: 600; color: rgba(250, 247, 242, 0.75); }
.citacao { position: relative; z-index: 2; margin-top: 56px; padding: 44px 50px; border-radius: 32px; font-size: 42px; line-height: 1.42; }
.citacao--antes { background: #ECEAE6; color: #4A4E59; }
.citacao--depois { background: #DCE6D5; color: #14352D; font-weight: 500; }
.selo { position: relative; z-index: 3; align-self: flex-start; display: inline-flex; align-items: center; gap: 14px; margin-top: 72px; padding: 14px 28px; border-radius: 999px; font-size: 30px; font-weight: 700; }
.selo::before { content: ''; width: 16px; height: 16px; border-radius: 50%; background: currentColor; }
.selo--mito { background: #ECEAE6; color: #4A4E59; }
.selo--verdade { background: #E3F0E3; color: #2F5D31; }
.selo + .titulo { margin-top: 30px; }
.vagas-fichas { position: relative; z-index: 2; display: flex; flex-direction: column; align-items: flex-start; gap: 20px; margin-top: 64px; }
.vagas-ficha { display: inline-flex; align-items: center; gap: 20px; padding: 24px 36px; border-radius: 999px; font-size: 40px; font-weight: 600; }
.vagas-ficha::before { content: ''; width: 24px; height: 24px; border-radius: 50%; background: var(--ponto); }
.destaque { position: relative; z-index: 2; display: flex; align-items: center; gap: 28px; margin-top: 64px; padding: 36px 40px; border-radius: 32px; background: #DCE6D5; font-size: 40px; line-height: 1.35; font-weight: 600; }
.destaque svg { flex: none; width: 60px; height: 60px; padding: 12px; border-radius: 50%; background: #14352D; color: #FAF7F2; }
.conta { position: relative; z-index: 2; margin-top: 44px; padding: 36px 40px; border-radius: 32px; background: #fff; border: 1px solid #E5DFD4; }
.conta__rotulo { font-size: 32px; line-height: 1.4; color: #4D5A54; }
.conta__linha { margin-top: 16px; font-size: 40px; font-weight: 500; font-variant-numeric: tabular-nums; }
.conta__linha strong { font-weight: 700; }

.barra-irs { position: relative; z-index: 2; display: flex; gap: 6px; height: 132px; margin-top: 64px; }
.barra-irs__parte { display: flex; align-items: center; justify-content: center; border-radius: 28px; background: #DCE6D5; font-size: 36px; font-weight: 600; }
.barra-irs__parte--conta { justify-content: flex-start; padding: 0 40px; background: #14352D; color: #FAF7F2; }

.grafico { position: relative; z-index: 2; display: flex; gap: 14px; align-items: flex-end; height: 470px; margin-top: 44px; }
.grafico__grupo { display: flex; flex-direction: column; justify-content: flex-end; height: 100%; }
.grafico__valor { padding-bottom: 14px; font-size: 38px; font-weight: 700; text-align: center; }
.grafico__barras { display: flex; gap: 14px; align-items: flex-end; border-bottom: 3px solid #14352D; }
.grafico__barras i { flex: 1; border-radius: 12px 12px 0 0; background: #14352D; }
.grafico__grupo:nth-child(n + 2) .grafico__barras i { background: #1F4A3F; }
.grafico__anos { display: flex; gap: 14px; padding-top: 14px; }
.grafico__anos span { flex: 1; text-align: center; font-size: 26px; font-weight: 600; color: #4D5A54; }
.grafico__legenda { position: relative; z-index: 2; margin-top: 26px; font-size: 28px; line-height: 1.4; color: #4D5A54; }

.pesquisa { display: flex; align-items: center; gap: 26px; width: 100%; height: 132px; margin-bottom: 72px; padding: 0 46px; border-radius: 999px; background: #FAF7F2; color: #14352D; font-size: 44px; box-shadow: 0 40px 70px -40px rgba(0, 0, 0, 0.6); }
.pesquisa svg { flex: none; width: 50px; height: 50px; color: #4D5A54; }
.pesquisa__cursor { width: 4px; height: 56px; margin-left: -18px; border-radius: 2px; background: #F2A65A; }

.aviso { position: relative; z-index: 2; display: flex; gap: 30px; align-items: flex-start; margin-top: 72px; padding: 40px 44px; border-radius: 32px; background: #fff; border: 1px solid #E5DFD4; font-size: 40px; line-height: 1.4; color: #4D5A54; }
.aviso strong { display: block; margin-bottom: 8px; color: #14352D; font-weight: 600; }
.aviso__icone { flex: none; display: grid; place-items: center; width: 64px; height: 64px; border-radius: 50%; background: #F2A65A; color: #14352D; font-size: 40px; font-weight: 700; }

.endereco-web { position: relative; z-index: 2; display: flex; align-items: center; gap: 22px; margin-top: 52px; padding: 30px 42px; border-radius: 999px; background: #fff; border: 1px solid #E5DFD4; font-size: 42px; font-weight: 600; box-shadow: 0 40px 70px -45px rgba(20, 53, 45, 0.45); }
.endereco-web svg { flex: none; width: 48px; height: 48px; color: #4D5A54; }
.ficha-mapa { position: relative; z-index: 2; margin-top: 48px; overflow: hidden; border-radius: 34px; background: #fff; border: 1px solid #E5DFD4; box-shadow: 0 50px 90px -50px rgba(20, 53, 45, 0.45); }
.ficha-mapa__fotos { display: flex; gap: 6px; height: 104px; }
.ficha-mapa__fotos i { flex: 1; background: #DCE6D5; }
.ficha-mapa__fotos i:nth-child(2) { background: #E9E2D6; }
.ficha-mapa__fotos i:nth-child(3) { background: #CFDCC6; }
.ficha-mapa__nome { padding: 26px 40px 4px; font-family: 'Instrument Serif', Georgia, serif; font-size: 48px; line-height: 1.1; }
.ficha-mapa ul { padding: 2px 40px 16px; }
.ficha-mapa li { display: flex; align-items: center; gap: 24px; padding: 12px 0; border-top: 1px solid #EFEAE2; font-size: 31px; color: #14352D; }
.ficha-mapa li:first-child { border-top: 0; }
.ficha-mapa li > span:nth-child(2) { flex: 1; }
.ficha-mapa small { display: block; font-size: 22px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #4D5A54; }
.ficha-mapa__icone { flex: none; display: grid; place-items: center; width: 52px; height: 52px; border-radius: 50%; background: #F1ECE3; }
.ficha-mapa__icone svg { width: 28px; height: 28px; }
.ficha-mapa__certo { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: #3F8F45; color: #fff; }
.ficha-mapa__certo svg { width: 26px; height: 26px; }

.preco p { display: flex; flex-direction: column; }
.preco p + p { margin-top: 44px; padding-top: 44px; border-top: 2px solid #E0D8CA; }
.preco strong { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: 196px; line-height: 0.95; letter-spacing: -0.02em; }
.preco p + p strong { font-size: 128px; }
.preco span { margin-top: 12px; font-size: 40px; line-height: 1.35; color: #4D5A54; }

.story { padding: 300px 88px 0; }
.story .etiqueta { align-self: flex-start; }
.story__titulo { margin-top: 36px; }
.story__texto { margin-top: 40px; font-size: 44px; }
.story__marca { position: absolute; left: 0; right: 0; top: 1590px; z-index: 3; display: flex; align-items: center; justify-content: center; gap: 16px; font-size: 28px; font-weight: 600; color: #4D5A54; }
.peca--pinho .story__marca { color: rgba(250, 247, 242, 0.75); }
.story--cheia { justify-content: center; padding-top: 250px; padding-bottom: 380px; }
.resposta { position: relative; z-index: 2; display: grid; gap: 22px; margin-top: 96px; }
.resposta__legenda { display: flex; align-items: center; gap: 14px; margin: 0; font-size: 32px; font-weight: 600; color: #4D5A54; }
.peca--pinho .resposta__legenda { color: rgba(250, 247, 242, 0.78); }
.resposta__legenda svg { width: 34px; height: 34px; transform: rotate(90deg); color: #F2A65A; }
.resposta__campo { display: flex; align-items: center; justify-content: space-between; margin: 0; padding: 28px 40px 28px 48px; border-radius: 999px; border: 3px solid #14352D; background: #fff; font-size: 52px; font-weight: 700; letter-spacing: 0.04em; color: #14352D; }
.peca--pinho .resposta__campo { border-color: rgba(250, 247, 242, 0.85); background: rgba(250, 247, 242, 0.06); color: #FAF7F2; }
.resposta__cursor { display: inline-block; width: 4px; height: 58px; margin-left: 8px; vertical-align: -10px; background: #F2A65A; }
.resposta__enviar { display: grid; place-items: center; }
.resposta__enviar svg { width: 50px; height: 50px; }
.desvanecer { position: absolute; z-index: 1; overflow: hidden; -webkit-mask-image: linear-gradient(to bottom, #000 72%, transparent 100%); mask-image: linear-gradient(to bottom, #000 72%, transparent 100%); }
.capa-video .titulo { margin-top: 36px; }

.video-ecra { align-items: center; justify-content: center; text-align: center; gap: 56px; }
.video-ecra .titulo { max-width: 900px; }
.video-ecra .botao { margin-top: 0; }
.video-texto { align-items: center; justify-content: center; text-align: center; padding: 0 70px; }
.video-legenda { align-items: center; justify-content: center; }
.video-legenda p { padding: 26px 46px; border-radius: 999px; background: #14352D; color: #FAF7F2; font-size: 40px; font-weight: 600; }
.video-texto .botao { margin-top: 0; }
.video-fichas { flex-direction: row; align-items: center; justify-content: center; gap: 16px; }
.video-ficha { padding: 20px 32px; border: 3px solid rgba(20, 53, 45, 0.18); border-radius: 999px; background: #FFFFFF; color: #14352D; font-size: 34px; font-weight: 600; }
.video-ficha--ativa { border-color: #14352D; background: #14352D; color: #FAF7F2; }
.video-campo { justify-content: center; padding: 0 110px; }
.video-campo__rotulo { margin: 0 0 16px 6px; font-size: 32px; font-weight: 600; color: #14352D; }
.video-campo__caixa { display: flex; align-items: center; height: 124px; padding: 0 40px; border: 3px solid #14352D; border-radius: 34px; background: #FFFFFF; color: #14352D; font-size: 54px; box-shadow: 0 0 0 9px rgba(242, 166, 90, 0.5); white-space: pre; }
.video-campo__vazio { color: #8A938E; }
.video-campo__cursor { display: inline-block; width: 4px; height: 62px; margin-left: 6px; background: #14352D; }
`;

const paginaHtml = ({ largura, altura, html }) =>
  `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><style>${CSS}
html, body, .peca { width: ${largura}px; height: ${altura}px; }</style></head><body>${html}</body></html>`;

/** Todas as peças: { id, largura, altura, transparente, destino, html }. O destino das camadas dos vídeos é null. */
function todasAsPecas() {
  const pecas = [];
  for (const { pasta, slides, profissao } of PUBLICACOES) {
    slides.forEach((slide, i) => pecas.push({ id: `${pasta}-${i + 1}`, ...POST, destino: `posts/${pasta}/${i + 1}.png`, html: naCorDa(profissao, slide(i + 1, slides.length)) }));
  }
  pecas.push({ id: 'capa-do-video', ...STORY, destino: 'posts/3-um-site-em-3-minutos/capa.png', html: CAPA_DO_VIDEO });
  pecas.push({ id: 'capa-facebook', largura: 1640, altura: 856, destino: 'imagens/capa-facebook.png', html: CAPA_FACEBOOK });
  // As imagens de partilha da página principal vão direitas para a app (app/public)
  pecas.push({ id: 'partilha-principal', largura: 1200, altura: 630, destino: '../app/public/partilha.png', html: PARTILHA });
  pecas.push({ id: 'partilha-clinicas', largura: 1200, altura: 630, destino: '../app/public/partilha-clinicas.png', html: PARTILHA_CLINICAS });
  pecas.push({ id: 'partilha-psicologos', largura: 1200, altura: 630, destino: '../app/public/partilha-psicologos.png', html: PARTILHA_PSICOLOGOS });
  pecas.push({ id: 'partilha-clinicas-psicologia', largura: 1200, altura: 630, destino: '../app/public/partilha-clinicas-psicologia.png', html: PARTILHA_CLINICAS_PSICOLOGIA });
  for (const { ficheiro, html } of STORIES) pecas.push({ id: ficheiro, ...STORY, destino: `stories/${ficheiro}.png`, html });
  for (const [id, camada] of Object.entries(camadasDosVideos())) pecas.push({ id, transparente: false, destino: null, ...camada });
  return pecas;
}

module.exports = { MARGEM_DA_MOLDURA, TELEMOVEIS, geometriaDoTelemovel, paginaHtml, todasAsPecas };
