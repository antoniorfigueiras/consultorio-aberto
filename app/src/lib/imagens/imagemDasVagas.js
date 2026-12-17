// A imagem das vagas para o Instagram e o WhatsApp (componentes/app/ImagemParaPartilhar.js), desenhada no telemóvel com o
// desenho do site: a família, as cores, o monograma e as letras (lib/sites/pecas.js). Como no site, cada família arruma
// a fotografia, a mensagem e o nome à sua maneira, sem enfeites (desde 17/12/2026; pesquisa/08). Só no browser (canvas).

// livre: o espaço que fica livre em baixo (nas stories, a caixa de resposta do Instagram tapa os últimos 250 px); topo:
// o de cima (nas stories, o nome da conta)
export const FORMATOS = {
  publicacao: { nome: 'Publicação', largura: 1080, altura: 1350, topo: 76, livre: 76, escala: 1 },
  story: { nome: 'Story', largura: 1080, altura: 1920, topo: 170, livre: 270, escala: 1.08 },
};

const MARGEM = 80;

// A mensagem (destaque: a parte principal, que não leva a pontuação colada)
const MENSAGENS = {
  sim: (clinica) => [{ texto: clinica ? 'Temos vagas para ' : 'Tenho vagas para ' }, { texto: 'novos pacientes', destaque: true }, { texto: '.' }],
  poucas: (clinica) => [{ texto: clinica ? 'Temos as ' : 'Tenho as ' }, { texto: 'últimas vagas', destaque: true }, { texto: ' para novos pacientes.' }],
  nao: () => [{ texto: 'Agenda cheia. ' }, { texto: 'A lista de espera está aberta', destaque: true }, { texto: '.' }],
};

// ---------- Letras e imagens ----------

const carregadas = new Map();
// As letras do site, uma vez por página (cada ficheiro é uma parte dos caracteres: o português e o resto)
async function carregarLetras(letras) {
  await Promise.all(
    letras.map((letra) => {
      const chave = `${letra.familia}|${letra.url}`;
      if (!carregadas.has(chave)) {
        const face = new FontFace(letra.familia, `url(${letra.url}) format('woff2')`, { weight: letra.peso, style: letra.estilo, ...(letra.intervalo ? { unicodeRange: letra.intervalo } : {}) });
        document.fonts.add(face);
        carregadas.set(chave, face.load());
      }
      return carregadas.get(chave);
    }),
  );
}

async function imagem(src) {
  const resultado = new Image();
  resultado.src = src;
  await resultado.decode();
  return resultado;
}

const proporcao = (svg) => {
  const [, , largura, altura] = /viewBox="([^"]+)"/.exec(svg)[1].split(/[\s,]+/).map(Number);
  return largura / altura;
};

// Um SVG desenhado já no tamanho em que vai ficar (senão, alguns browsers desenham-no pequeno e esticam-no)
const deSvg = (svg, largura, altura) => imagem(`data:image/svg+xml,${encodeURIComponent(svg.replace(/^<svg/, `<svg width="${Math.round(largura)}" height="${Math.round(altura)}"`))}`);

async function desenharSvg(c, svg, x, y, largura, altura) {
  if (!svg || largura < 1 || altura < 1) return;
  c.drawImage(await deSvg(svg, largura, altura), x, y, largura, altura);
}

// A fotografia a cobrir a área, com o recorte a seguir o foco dela (lib/imagens/fotografias.js), como o object-position do site;
// sem foco, puxado para cima (onde costuma estar a cara)
function cobrir(c, foto, x, y, largura, altura) {
  const escala = Math.max(largura / foto.width, altura / foto.height);
  const w = foto.width * escala;
  const h = foto.height * escala;
  const [fx, fy] = (foto.foco ?? [50, 30]).map((valor) => valor / 100);
  c.drawImage(foto, x + (largura - w) * fx, y + (altura - h) * fy, w, h);
}

// ---------- Texto ----------

const fonte = (familia, tamanho, { peso = 400, italico = false } = {}) => `${italico ? 'italic ' : ''}${peso} ${Math.round(tamanho)}px "${familia}"`;

// O tamanho (até ao mínimo) a que o texto cabe na largura
function caber(c, texto, familia, tamanho, largura, opcoes = {}, minimo = tamanho * 0.6) {
  let atual = tamanho;
  c.font = fonte(familia, atual, opcoes);
  while (atual > minimo && c.measureText(texto).width > largura) {
    atual -= 2;
    c.font = fonte(familia, atual, opcoes);
  }
  return atual;
}

// Parte o texto em linhas que caibam na largura (para as linhas da identificação)
function linhas(c, texto, largura) {
  const resultado = [];
  let linha = '';
  for (const palavra of texto.split(' ')) {
    const tentativa = linha ? `${linha} ${palavra}` : palavra;
    if (c.measureText(tentativa).width > largura && linha) {
      resultado.push(linha);
      linha = palavra;
    } else {
      linha = tentativa;
    }
  }
  return [...resultado, linha];
}

/**
 * Parte pedaços de texto ({ texto, destaque }) em linhas que caibam na largura; o destaque pode ter outra letra.
 * A pontuação colada a uma palavra (o ponto depois do destaque) nunca passa sozinha para a linha seguinte.
 * Devolve as linhas, cada uma uma lista de { texto, destaque, largura }.
 */
function quebrar(c, pedacos, largura, fontes) {
  const medir = (texto, destaque) => {
    c.font = destaque ? fontes.destaque : fontes.normal;
    return c.measureText(texto).width;
  };
  // Grupos que não se separam: uma palavra e a pontuação colada a ela, mesmo que com outra letra
  const grupos = [];
  let colado = false;
  for (const { texto, destaque = false } of pedacos) {
    for (const parte of texto.match(/\S+\s*|\s+/g) ?? []) {
      const segmento = { texto: parte, destaque, largura: medir(parte, destaque) };
      if (colado && grupos.length && !/^\s/.test(parte)) grupos.at(-1).push(segmento);
      else grupos.push([segmento]);
      colado = !/\s$/.test(parte);
    }
  }
  const resultado = [[]];
  let ocupado = 0;
  for (const grupo of grupos) {
    const total = grupo.reduce((soma, segmento) => soma + segmento.largura, 0);
    const semEspaco = total - (medir(grupo.at(-1).texto, grupo.at(-1).destaque) - medir(grupo.at(-1).texto.trimEnd(), grupo.at(-1).destaque));
    if (ocupado + semEspaco > largura && resultado.at(-1).length) {
      resultado.push([]);
      ocupado = 0;
    }
    resultado.at(-1).push(...grupo);
    ocupado += total;
  }
  return resultado;
}

/**
 * Escreve as linhas de quebrar(), a começar na linha de base y. Devolve, para cada linha, onde ficou o destaque
 * ([{ x, largura, y }]), para o sublinhado do Atelier.
 */
function escreverLinhas(c, linhasDeTexto, x, y, alturaDaLinha, { fontes, cor, corDestaque = cor }) {
  const destaques = [];
  linhasDeTexto.forEach((linha, i) => {
    let cx = x;
    const base = y + i * alturaDaLinha;
    linha.forEach((segmento, j) => {
      const texto = j === linha.length - 1 ? segmento.texto.trimEnd() : segmento.texto;
      c.font = segmento.destaque ? fontes.destaque : fontes.normal;
      c.fillStyle = segmento.destaque ? corDestaque : cor;
      c.fillText(texto, cx, base);
      const largura = c.measureText(texto.trimEnd()).width;
      if (segmento.destaque) {
        const anterior = destaques.at(-1);
        if (anterior && anterior.y === base && Math.abs(anterior.x + anterior.largura - cx) < 30) anterior.largura = cx + largura - anterior.x;
        else destaques.push({ x: cx, largura, y: base });
      }
      cx += c.measureText(texto).width;
    });
  });
  return destaques;
}

// Uma cor entre duas (o texto mais suave em cima de um bloco escuro)
function misturar(hex, outra, parte) {
  const canal = (cor, i) => parseInt(cor.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(canal(hex, i) * (1 - parte) + canal(outra, i) * parte).toString(16).padStart(2, '0')).join('')}`;
}

// ---------- A composição ----------

/**
 * Põe os blocos uns por baixo dos outros, a começar no topo do formato: cada um com a altura dele e o espaço antes;
 * o bloco com altura 'resto' (a imagem) fica com o que sobra. Devolve { id: { y, h } }.
 */
function dispor(formato, blocos) {
  const fixos = blocos.reduce((soma, { antes = 0, altura }) => soma + antes + (altura === 'resto' ? 0 : altura), 0);
  const resto = formato.altura - formato.livre - formato.topo - fixos;
  const lugar = { resto };
  let y = formato.topo;
  for (const { id, antes = 0, altura } of blocos) {
    y += antes;
    const h = altura === 'resto' ? Math.max(resto, 0) : altura;
    lugar[id] = { y, h };
    y += h;
  }
  return lugar;
}

// Dispõe; se a imagem ficar pequena demais, tira os blocos opcionais (as áreas) e volta a dispor
function disporComEspaco(formato, blocos, minimo = 380) {
  const lugar = dispor(formato, blocos);
  if (lugar.resto >= minimo) return lugar;
  return dispor(
    formato,
    blocos.filter((bloco) => !bloco.opcional),
  );
}

// As áreas numa frase: «Ansiedade, luto e relações» (só com vírgulas, se alguma já tiver um «e»: «Luto, stress e burnout»)
function emFrase(areas) {
  const lista = areas.map((area, i) => (i && area[1] === area[1]?.toLowerCase() ? area[0].toLowerCase() + area.slice(1) : area)).join(', ');
  return areas.some((area) => / e /.test(area)) ? lista : lista.replace(/, ([^,]*)$/, ' e $1');
}

// O que todas as composições escrevem
function textosDaImagem(dados) {
  const onde = dados.cidade ? (dados.online ? `${dados.cidade} e online` : dados.cidade) : dados.online ? 'online' : '';
  const areas = (dados.areas ?? []).filter((area) => area.length <= 28).slice(0, 3);
  return {
    rotulo: [dados.titulo, onde].filter(Boolean).join(', '),
    mensagem: (MENSAGENS[dados.vagas] ?? MENSAGENS.sim)(dados.clinica),
    listaDeAreas: areas,
    areas: emFrase(areas),
  };
}

// A identificação (a cédula e o registo na ERS), que a publicidade em saúde pede em cada publicação. Com 34 px numa
// imagem de 1080, a letra fica com uns 12 px no ecrã do telemóvel (os 9 pontos que a ERS pede).
function legal(c, dados, letra) {
  c.font = fonte(letra, 34);
  return (dados.identificacao ?? []).flatMap((texto) => linhas(c, texto, 1080 - MARGEM * 2));
}
function escreverLegal(c, linhasLegais, y, letra, cor) {
  c.font = fonte(letra, 34);
  c.fillStyle = cor;
  linhasLegais.forEach((linha, i) => c.fillText(linha, MARGEM, y + 34 + i * 44));
}

// Um botão com o endereço do site
function botao(c, texto, x, y, { letra, fundo, cor, altura = 88, raio = 44, largura: maximo = 1080 - MARGEM * 2 }) {
  const tamanho = caber(c, texto, letra, 32, maximo - 72, { peso: 700 }, 22);
  const largura = Math.min(maximo, c.measureText(texto).width + 72);
  c.fillStyle = fundo;
  c.beginPath();
  c.roundRect(x, y, largura, altura, raio);
  c.fill();
  c.fillStyle = cor;
  c.font = fonte(letra, tamanho, { peso: 700 });
  c.fillText(texto, x + 36, y + altura / 2 + tamanho * 0.35);
}

// ---------- As famílias ----------

// O que muda na composição comum de cada família: o peso e o tamanho da mensagem, a forma da fotografia e os cantos. A
// Editorial começa pela mensagem, como um título de revista; no Atelier, a fotografia vai num arco; no Mosaico, de lado a
// lado, com a faixa dos azulejos. A Lado, a Tarde e a Índice têm a composição delas, mais abaixo.
const ESTILOS = {
  editorial: { peso: 400, tamanho: 108, entrelinha: 1, raio: 2, primeiro: 'mensagem', filete: true },
  atelier: { peso: 400, tamanho: 92, entrelinha: 1.06, raio: 44, arco: true },
  mosaico: { peso: 700, tamanho: 88, entrelinha: 1.02, raio: 6, cheia: true },
  essencial: { peso: 700, tamanho: 84, entrelinha: 1.06, raio: 6 },
  caderno: { peso: 600, tamanho: 84, entrelinha: 1.08, raio: 8 },
  sala: { peso: 400, tamanho: 92, entrelinha: 1.06, raio: 2 },
};

const letrasDaMensagem = (titulos, tamanho, peso) => ({ normal: fonte(titulos, tamanho, { peso }), destaque: fonte(titulos, tamanho, { peso }) });

// O nome e, por baixo, o título e a cidade. Devolve onde acaba
function escreverNome(c, dados, t, x, y, largura, { peso, cor, corSuave, tamanho = 44 }) {
  const { titulos, texto } = dados.desenho;
  const doNome = caber(c, dados.nome, titulos, tamanho, largura, { peso });
  c.fillStyle = cor;
  c.font = fonte(titulos, doNome, { peso });
  c.fillText(dados.nome, x, y + tamanho * 0.86);
  const doRotulo = caber(c, t.rotulo, texto, 29, largura);
  c.fillStyle = corSuave;
  c.font = fonte(texto, doRotulo);
  c.fillText(t.rotulo, x, y + tamanho + 34);
}

// As áreas, numa linha de texto
function escreverAreas(c, areas, y, letra, cor) {
  c.fillStyle = cor;
  c.font = fonte(letra, caber(c, areas, letra, 34, 1080 - MARGEM * 2));
  c.fillText(areas, MARGEM, y + 34);
}

async function comum(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto, familia } = desenho;
  const estilo = ESTILOS[familia] ?? ESTILOS.essencial;
  const util = f.largura - MARGEM * 2;
  const tamanho = estilo.tamanho * f.escala;
  const fontes = letrasDaMensagem(titulos, tamanho, estilo.peso);
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const daMensagem = { id: 'mensagem', antes: estilo.primeiro ? 44 : 52, altura: mensagem.length * tamanho * estilo.entrelinha };
  const visual = { id: 'visual', antes: 44, altura: 'resto' };
  const lugar = disporComEspaco(f, [
    { id: 'cabecalho', altura: 88 },
    ...(estilo.primeiro ? [daMensagem, visual] : [visual, daMensagem]),
    ...(t.areas ? [{ id: 'areas', antes: 28, altura: 40, opcional: true }] : []),
    { id: 'rodape', antes: 34, altura: 88 },
    { id: 'legal', antes: 26, altura: linhasLegais.length * 44 },
  ]);

  c.fillStyle = cores.fundo;
  c.fillRect(0, 0, f.largura, f.altura);

  // O cabeçalho: o monograma (faz de logótipo), o nome e o título; na Editorial, por cima de um filete
  const { y: yc } = lugar.cabecalho;
  const alturaMonograma = 80;
  const larguraMonograma = Math.min(200, alturaMonograma * proporcao(desenho.monograma));
  await desenharSvg(c, desenho.monograma, MARGEM, yc + 2, larguraMonograma, larguraMonograma / proporcao(desenho.monograma));
  const x = MARGEM + larguraMonograma + 24;
  escreverNome(c, dados, t, x, yc, f.largura - MARGEM - x, { peso: estilo.peso, cor: cores.texto, corSuave: cores.textoSuave });
  if (estilo.filete) {
    c.fillStyle = cores.texto;
    c.fillRect(MARGEM, yc + 108, util, 2);
  }

  // A fotografia; sem ela, o monograma grande no mesmo sítio (no Mosaico, os azulejos)
  const { y: yv, h: hv } = lugar.visual;
  const quadro = estilo.cheia ? { x: 0, w: f.largura } : estilo.arco ? { w: Math.min(util, hv * 0.9), x: (f.largura - Math.min(util, hv * 0.9)) / 2 } : { x: MARGEM, w: util };
  const azulejos = estilo.cheia && desenho.azulejos ? f.largura / proporcao(desenho.azulejos) / 2 : 0;
  c.save();
  c.beginPath();
  c.roundRect(quadro.x, yv, quadro.w, hv, estilo.arco ? [quadro.w / 2, quadro.w / 2, 0, 0] : estilo.cheia || familia === 'editorial' ? 0 : 6);
  c.clip();
  if (foto) cobrir(c, foto, quadro.x, yv, quadro.w, hv);
  else {
    c.fillStyle = estilo.cheia ? cores.bloco1 : estilo.arco ? cores.acentoClaro : cores.superficie;
    c.fillRect(quadro.x, yv, quadro.w, hv);
    const alturaGrande = Math.min(hv * 0.4, (quadro.w * 0.6) / proporcao(desenho.monogramaGrande));
    const larguraGrande = alturaGrande * proporcao(desenho.monogramaGrande);
    await desenharSvg(c, desenho.monogramaGrande, quadro.x + (quadro.w - larguraGrande) / 2, yv + (hv - azulejos) * (estilo.arco ? 0.56 : 0.5) - alturaGrande / 2, larguraGrande, alturaGrande);
  }
  if (azulejos) await desenharSvg(c, desenho.azulejos, 0, yv + hv - azulejos, f.largura * 2, azulejos * 2);
  c.restore();

  escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.86, tamanho * estilo.entrelinha, { fontes, cor: cores.texto });
  if (lugar.areas) escreverAreas(c, t.areas, lugar.areas.y, texto, cores.textoSuave);
  botao(c, `Marcar em ${dados.endereco}`, MARGEM, lugar.rodape.y, { letra: texto, fundo: cores.acento, cor: cores.sobreAcento, raio: estilo.raio });
  escreverLegal(c, linhasLegais, lugar.legal.y, texto, cores.textoSuave);
}

// A Lado: a fotografia de lado a lado em cima e, por baixo, o bloco escuro da ficha com o nome e a mensagem
async function lado(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto } = desenho;
  const util = f.largura - MARGEM * 2;
  const tamanho = (foto ? 88 : 120) * f.escala;
  const fontes = letrasDaMensagem(titulos, tamanho, 500);
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const lugar = disporComEspaco({ ...f, topo: foto ? 0 : f.topo }, [
    { id: 'visual', altura: 'resto' },
    { id: 'nome', antes: 52, altura: 84 },
    { id: 'mensagem', antes: 40, altura: mensagem.length * tamanho * 1.03 },
    ...(t.areas ? [{ id: 'areas', antes: 26, altura: 40, opcional: true }] : []),
    { id: 'rodape', antes: 38, altura: 88 },
    { id: 'legal', antes: 28, altura: linhasLegais.length * 44 },
  ]);
  c.fillStyle = cores.bloco3;
  c.fillRect(0, 0, f.largura, f.altura);
  if (foto) {
    c.save();
    c.beginPath();
    c.rect(0, 0, f.largura, lugar.visual.h);
    c.clip();
    // Numa faixa larga, o recorte sobe um pouco: a cara ficava sem a testa
    const [fx, fy] = foto.foco ?? [50, 30];
    cobrir(c, Object.assign(foto, { foco: dados.espaco ? [fx, fy] : [fx, fy * 0.55] }), 0, 0, f.largura, lugar.visual.h);
    c.restore();
  }
  const suave = misturar(cores.sobreBloco3, cores.bloco3, 0.18);
  escreverNome(c, dados, t, MARGEM, lugar.nome.y, util, { peso: 600, cor: cores.sobreBloco3, corSuave: suave, tamanho: 48 });
  escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.84, tamanho * 1.03, { fontes, cor: cores.sobreBloco3 });
  if (lugar.areas) escreverAreas(c, t.areas, lugar.areas.y, texto, suave);
  botao(c, `Marcar em ${dados.endereco}`, MARGEM, lugar.rodape.y, { letra: texto, fundo: cores.sobreBloco3, cor: cores.bloco3, raio: 4 });
  escreverLegal(c, linhasLegais, lugar.legal.y, texto, suave);
}

// A Tarde: o texto na parede e, em baixo, a sala a aparecer dela, até ao fim da imagem (nas stories, é a fotografia que
// fica por trás da caixa de resposta). Um retrato não leva o esbatido, que lhe apagava o cabelo
async function tarde(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto } = desenho;
  const util = f.largura - MARGEM * 2;
  const tamanho = (foto ? 104 : 132) * f.escala;
  const fontes = letrasDaMensagem(titulos, tamanho, 500);
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const lugar = dispor({ ...f, livre: foto ? 0 : f.livre }, [
    { id: 'nome', altura: 84 },
    { id: 'mensagem', antes: 56, altura: mensagem.length * tamanho },
    ...(t.areas ? [{ id: 'areas', antes: 30, altura: 40 }] : []),
    { id: 'rodape', antes: 38, altura: 88 },
    { id: 'legal', antes: 26, altura: linhasLegais.length * 44 },
    { id: 'visual', antes: 10, altura: 'resto' },
  ]);
  c.fillStyle = cores.fundo;
  c.fillRect(0, 0, f.largura, f.altura);
  if (foto) {
    const antes = dados.espaco ? 0 : 34;
    const y = lugar.visual.y + antes;
    const h = f.altura - y;
    c.save();
    c.beginPath();
    c.rect(0, y, f.largura, h);
    c.clip();
    cobrir(c, foto, 0, y, f.largura, h);
    c.restore();
    if (dados.espaco) {
      const parede = c.createLinearGradient(0, y, 0, y + h * 0.5);
      parede.addColorStop(0, cores.fundo);
      parede.addColorStop(1, `${cores.fundo}00`);
      c.fillStyle = parede;
      c.fillRect(0, y - 1, f.largura, h * 0.5 + 1);
    }
  }
  escreverNome(c, dados, t, MARGEM, lugar.nome.y, util, { peso: 600, cor: cores.texto, corSuave: cores.textoSuave });
  escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.84, tamanho, { fontes, cor: cores.texto });
  if (lugar.areas) escreverAreas(c, t.areas, lugar.areas.y, texto, cores.texto);
  botao(c, `Marcar em ${dados.endereco}`, MARGEM, lugar.rodape.y, { letra: texto, fundo: cores.acento, cor: cores.sobreAcento, raio: 0 });
  escreverLegal(c, linhasLegais, lugar.legal.y, texto, cores.textoSuave);
}

// A Índice: o bloco escuro com a fotografia no canto e a mensagem e, no tom de água, as áreas em linhas
async function indice(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto } = desenho;
  const util = f.largura - MARGEM * 2;
  const tamanho = 98 * f.escala;
  const fontes = letrasDaMensagem(titulos, tamanho, 500);
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const areas = t.listaDeAreas;
  const lugar = disporComEspaco({ ...f, topo: 0 }, [
    { id: 'visual', altura: 'resto' },
    { id: 'mensagem', antes: 56, altura: mensagem.length * tamanho * 1.05 },
    { id: 'fimDoBloco', antes: 48, altura: 0 },
    ...(areas.length ? [{ id: 'areas', antes: 14, altura: areas.length * 78, opcional: true }] : []),
    { id: 'rodape', antes: 40, altura: 88 },
    { id: 'legal', antes: 26, altura: linhasLegais.length * 44 },
  ]);
  c.fillStyle = cores.superficie;
  c.fillRect(0, 0, f.largura, f.altura);
  c.fillStyle = cores.bloco3;
  c.fillRect(0, 0, f.largura, lugar.fimDoBloco.y);
  const h = lugar.visual.h;
  const larguraDaFoto = foto ? Math.round(f.largura * 0.5) : 0;
  if (foto) {
    c.save();
    c.beginPath();
    c.rect(f.largura - larguraDaFoto, 0, larguraDaFoto, h);
    c.clip();
    cobrir(c, foto, f.largura - larguraDaFoto, 0, larguraDaFoto, h);
    c.restore();
  }
  const suave = misturar(cores.sobreBloco3, cores.bloco3, 0.16);
  escreverNome(c, dados, t, MARGEM, h - 84, f.largura - larguraDaFoto - MARGEM - (foto ? 36 : MARGEM), { peso: 600, cor: cores.sobreBloco3, corSuave: suave, tamanho: 46 });
  escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.82, tamanho * 1.05, { fontes, cor: cores.sobreBloco3 });
  if (lugar.areas) {
    areas.forEach((area, i) => {
      const y = lugar.areas.y + i * 78;
      c.fillStyle = cores.texto;
      c.font = fonte(texto, 36, { peso: 600 });
      c.fillText(area, MARGEM, y + 52);
      c.fillStyle = cores.linha;
      c.fillRect(MARGEM, y + 76, util, 2);
    });
  }
  botao(c, `Marcar em ${dados.endereco}`, MARGEM, lugar.rodape.y, { letra: texto, fundo: cores.acento, cor: cores.sobreAcento, raio: 3 });
  escreverLegal(c, linhasLegais, lugar.legal.y, texto, cores.textoSuave);
}

const COMPOSICOES = { lado, tarde, indice };

/**
 * A imagem das vagas, em PNG. dados: { nome, titulo, cidade, online, areas, fotografia (o endereço da imagem, ou ''), foco,
 * espaco (se a fotografia é do espaço, e não de uma pessoa), vagas, clinica, endereco, identificacao, desenho (lib/sites/pecas.js, desenhoDasPecas) }.
 */
export async function desenharImagemDasVagas(formato, dados) {
  const f = FORMATOS[formato];
  await carregarLetras(dados.desenho.letras);
  const foto = dados.fotografia ? Object.assign(await imagem(dados.fotografia), { foco: dados.foco }) : null;
  const tela = document.createElement('canvas');
  tela.width = f.largura;
  tela.height = f.altura;
  const c = tela.getContext('2d');
  c.textBaseline = 'alphabetic';
  await (COMPOSICOES[dados.desenho.familia] ?? comum)(c, f, dados, textosDaImagem(dados), foto);
  return new Promise((resolver) => tela.toBlob(resolver, 'image/png'));
}
