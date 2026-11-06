// A imagem das vagas para o Instagram e o WhatsApp (componentes/app/ImagemParaPartilhar.js), desenhada no telemóvel com o
// desenho do site: a família, as cores, o monograma, os padrões e as letras (lib/sites/pecas.js). Cada família tem a
// sua composição, como no site: a Editorial é uma página de revista, o Atelier tem o retrato num arco, o Mosaico os
// blocos de cor e os azulejos, e a Essencial é limpa, com o monograma num quadrado. Só no browser (canvas).

// livre: o espaço que fica livre em baixo (nas stories, a caixa de resposta do Instagram tapa os últimos 250 px); topo:
// o de cima (nas stories, o nome da conta)
export const FORMATOS = {
  publicacao: { nome: 'Publicação', largura: 1080, altura: 1350, topo: 76, livre: 76, escala: 1 },
  story: { nome: 'Story', largura: 1080, altura: 1920, topo: 170, livre: 270, escala: 1.08 },
};

const MARGEM = 80;

// A mensagem, com a parte em destaque (o itálico da Editorial, o sublinhado do Atelier, a cor nas outras)
const MENSAGENS = {
  sim: (clinica) => [{ texto: clinica ? 'Temos vagas para ' : 'Tenho vagas para ' }, { texto: 'novos pacientes', destaque: true }, { texto: '.' }],
  poucas: (clinica) => [{ texto: clinica ? 'Temos as ' : 'Tenho as ' }, { texto: 'últimas vagas', destaque: true }, { texto: ' para novos pacientes.' }],
  nao: () => [{ texto: 'Agenda cheia. ' }, { texto: 'A lista de espera está aberta', destaque: true }, { texto: '.' }],
};
const ESTADOS = { sim: 'Com vagas para novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };
const COR_DO_ESTADO = { sim: 'vagasSim', poucas: 'vagasPoucas', nao: 'vagasNao' };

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

// Letras maiúsculas espaçadas (os sobretítulos), letra a letra (nem todos os browsers têm letterSpacing no canvas)
function espacado(c, texto, x, y, espaco) {
  let cx = x;
  for (const letra of texto) {
    c.fillText(letra, cx, y);
    cx += c.measureText(letra).width + espaco;
  }
  return cx - x - espaco;
}
const larguraEspacada = (c, texto, espaco) => [...texto].reduce((soma, letra) => soma + c.measureText(letra).width + espaco, 0) - espaco;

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

// O que todas as composições escrevem
function textosDaImagem(dados) {
  const onde = dados.cidade ? (dados.online ? `${dados.cidade} e online` : dados.cidade) : dados.online ? 'Online' : '';
  return {
    rotulo: [dados.titulo, onde].filter(Boolean).join(' · '),
    mensagem: (MENSAGENS[dados.vagas] ?? MENSAGENS.sim)(dados.clinica),
    estado: ESTADOS[dados.vagas] ?? ESTADOS.sim,
    areas: (dados.areas ?? []).filter((area) => area.length <= 28).slice(0, 3),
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

// As áreas em pílulas, numa linha (as que couberem)
function pilulas(c, areas, x, y, largura, { letra, altura = 60, fundo, cor, raios = () => altura / 2 }) {
  c.font = fonte(letra, 27, { peso: 600 });
  let cx = x;
  areas.forEach((area, i) => {
    const w = c.measureText(area).width + 48;
    if (cx + w > x + largura) return;
    c.fillStyle = fundo;
    c.beginPath();
    c.roundRect(cx, y, w, altura, raios(i));
    c.fill();
    c.fillStyle = cor;
    c.fillText(area, cx + 24, y + altura / 2 + 10);
    cx += w + 14;
  });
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

async function editorial(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto } = desenho;
  const util = f.largura - MARGEM * 2;
  const tamanho = 94 * f.escala;
  const fontes = { normal: fonte(titulos, tamanho), destaque: fonte(titulos, tamanho, { italico: true }) };
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const lugar = disporComEspaco(f, [
    { id: 'cabecalho', altura: 70 },
    { id: 'visual', antes: 40, altura: 'resto' },
    { id: 'mensagem', antes: 56, altura: mensagem.length * tamanho * 1.04 },
    { id: 'assinatura', antes: 30, altura: 112 },
    { id: 'legal', antes: 26, altura: linhasLegais.length * 44 },
  ]);

  c.fillStyle = cores.fundo;
  c.fillRect(0, 0, f.largura, f.altura);

  // O cabeçalho: um filete, o sobretítulo em versaletes e o monograma
  const { y: yc } = lugar.cabecalho;
  c.fillStyle = cores.texto;
  c.fillRect(MARGEM, yc, util, 2);
  const alturaMonograma = 46;
  const larguraMonograma = alturaMonograma * proporcao(desenho.monograma);
  await desenharSvg(c, desenho.monograma, f.largura - MARGEM - larguraMonograma, yc + 18, larguraMonograma, alturaMonograma);
  const rotulo = t.rotulo.toUpperCase();
  let tamanhoRotulo = 24;
  c.font = fonte(texto, tamanhoRotulo, { peso: 600 });
  while (tamanhoRotulo > 16 && larguraEspacada(c, rotulo, 3) > util - larguraMonograma - 30) c.font = fonte(texto, (tamanhoRotulo -= 1), { peso: 600 });
  c.fillStyle = cores.acentoTexto;
  espacado(c, rotulo, MARGEM, yc + 50, 3);

  // A imagem: o retrato à esquerda, com o monograma gigante em contorno por trás; à direita, as áreas como um índice
  const { y: yv, h: hv } = lugar.visual;
  const coluna = foto ? util * 0.62 : util * 0.58;
  const ladoDireito = MARGEM + coluna + 40;
  const larguraDireita = f.largura - MARGEM - ladoDireito;
  const razao = proporcao(desenho.contorno);
  if (foto) {
    const alturaContorno = Math.min(hv * 0.62, (util * 0.62) / razao);
    await desenharSvg(c, desenho.contorno, f.largura - MARGEM - alturaContorno * razao + 30, yv + hv - alturaContorno, alturaContorno * razao, alturaContorno);
    c.save();
    c.beginPath();
    c.rect(MARGEM, yv, coluna, hv);
    c.clip();
    cobrir(c, foto, MARGEM, yv, coluna, hv);
    c.restore();
  } else {
    // Sem retrato, o monograma ocupa a largura toda, assente no fundo (as áreas ficam por cima, à direita)
    const ocupadoPelasAreas = t.areas.length ? 52 + t.areas.length * 60 : 0;
    const alturaContorno = Math.min(hv - ocupadoPelasAreas - 16, util / razao);
    await desenharSvg(c, desenho.contorno, MARGEM, yv + hv - alturaContorno, alturaContorno * razao, alturaContorno);
  }
  if (t.areas.length && larguraDireita > 160) {
    c.fillStyle = cores.acentoTexto;
    c.font = fonte(texto, 20, { peso: 600 });
    espacado(c, 'ÁREAS', ladoDireito, yv + 22, 3);
    let ya = yv + 52;
    for (const area of t.areas) {
      const tamanhoArea = caber(c, area, titulos, 34, larguraDireita, {}, 24);
      if (ya + tamanhoArea * 2 > yv + hv * (foto ? 0.42 : 0.95)) break;
      c.fillStyle = cores.linha;
      c.fillRect(ladoDireito, ya, larguraDireita, 1.5);
      c.fillStyle = cores.texto;
      c.font = fonte(titulos, tamanhoArea);
      c.fillText(area, ladoDireito, ya + tamanhoArea + 14);
      ya += tamanhoArea + 34;
    }
  }

  // A mensagem, com o destaque em itálico na cor do acento
  escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.86, tamanho * 1.04, { fontes, cor: cores.texto, corDestaque: cores.acentoTexto });

  // A assinatura: um filete, o nome e o endereço do site
  const { y: ya } = lugar.assinatura;
  c.fillStyle = cores.linha;
  c.fillRect(MARGEM, ya, util, 1.5);
  const tamanhoNome = caber(c, dados.nome, titulos, 46, util);
  c.fillStyle = cores.texto;
  c.font = fonte(titulos, tamanhoNome);
  c.fillText(dados.nome, MARGEM, ya + 58);
  c.font = fonte(texto, 30, { peso: 600 });
  c.fillStyle = cores.acentoTexto;
  c.fillText(`→  ${dados.endereco}`, MARGEM, ya + 104);

  escreverLegal(c, linhasLegais, lugar.legal.y, texto, cores.textoSuave);
}

async function atelier(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto } = desenho;
  const util = f.largura - MARGEM * 2;
  const tamanho = 88 * f.escala;
  const fontes = { normal: fonte(titulos, tamanho), destaque: fonte(titulos, tamanho) };
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const lugar = disporComEspaco(f, [
    { id: 'cabecalho', altura: 88 },
    { id: 'visual', antes: 40, altura: 'resto' },
    { id: 'mensagem', antes: 48, altura: mensagem.length * tamanho * 1.08 },
    ...(t.areas.length ? [{ id: 'areas', antes: 30, altura: 60, opcional: true }] : []),
    { id: 'rodape', antes: 40, altura: 88 },
    { id: 'legal', antes: 24, altura: linhasLegais.length * 44 },
  ]);

  c.fillStyle = cores.fundo;
  c.fillRect(0, 0, f.largura, f.altura);

  // O cabeçalho: o monograma na forma orgânica, o nome e o sobretítulo
  const { y: yc } = lugar.cabecalho;
  const alturaMonograma = 84;
  const larguraMonograma = alturaMonograma * proporcao(desenho.monograma);
  await desenharSvg(c, desenho.monograma, MARGEM - 14, yc + 2, larguraMonograma, alturaMonograma);
  const x = MARGEM - 14 + larguraMonograma + 18;
  const tamanhoNome = caber(c, dados.nome, titulos, 44, f.largura - MARGEM - x);
  c.fillStyle = cores.texto;
  c.font = fonte(titulos, tamanhoNome);
  c.fillText(dados.nome, x, yc + 40);
  const tamanhoRotulo = caber(c, t.rotulo, texto, 26, f.largura - MARGEM - x);
  c.fillStyle = cores.textoSuave;
  c.font = fonte(texto, tamanhoRotulo);
  c.fillText(t.rotulo, x, yc + 78);

  // A imagem: o retrato num arco, sobre uma forma orgânica gerada (sem retrato, o monograma dentro do arco)
  const { y: yv, h: hv } = lugar.visual;
  const largura = Math.min(util * 0.84, hv * 0.8);
  const xa = (f.largura - largura) / 2;
  await desenharSvg(c, desenho.forma, xa + largura * 0.38, yv + hv * 0.1, largura * 0.9, hv * 0.86);
  c.save();
  c.beginPath();
  c.roundRect(xa, yv, largura, hv, [largura / 2, largura / 2, 28, 28]);
  c.clip();
  if (foto) cobrir(c, foto, xa, yv, largura, hv);
  else {
    c.fillStyle = cores.acentoClaro;
    c.fillRect(xa, yv, largura, hv);
    const alturaGrande = Math.min(hv * 0.32, (largura * 0.7) / proporcao(desenho.monogramaGrande));
    const larguraGrande = alturaGrande * proporcao(desenho.monogramaGrande);
    await desenharSvg(c, desenho.monogramaGrande, xa + (largura - larguraGrande) / 2, yv + hv * 0.56 - alturaGrande / 2, larguraGrande, alturaGrande);
  }
  c.restore();

  // A mensagem, com o destaque sublinhado como que à mão
  const destaques = escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.86, tamanho * 1.08, { fontes, cor: cores.texto });
  for (const { x: xd, largura: ld, y: yd } of destaques) await desenharSvg(c, desenho.sublinhado, xd - 4, yd + 8, ld + 8, 26);

  // As áreas em seixos (cada um com os cantos um pouco diferentes)
  if (lugar.areas) {
    const RAIOS = [[30, 22, 30, 18], [22, 30, 18, 30], [30, 18, 26, 30]];
    pilulas(c, t.areas, MARGEM, lugar.areas.y, util, { letra: texto, fundo: cores.acentoClaro, cor: cores.sobreAcentoClaro, raios: (i) => RAIOS[i % 3] });
  }

  botao(c, `Marque em ${dados.endereco}`, MARGEM, lugar.rodape.y, { letra: texto, fundo: cores.acento, cor: cores.sobreAcento });
  escreverLegal(c, linhasLegais, lugar.legal.y, texto, cores.textoSuave);
}

async function mosaico(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto } = desenho;
  const util = f.largura - MARGEM * 2;
  const tamanho = 86 * f.escala;
  const fontes = { normal: fonte(titulos, tamanho, { peso: 700 }), destaque: fonte(titulos, tamanho, { peso: 700 }) };
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const lugar = disporComEspaco(f, [
    { id: 'cabecalho', altura: 40 },
    { id: 'visual', antes: 30, altura: 'resto' },
    { id: 'mensagem', antes: 52, altura: mensagem.length * tamanho * 1.02 },
    ...(t.areas.length ? [{ id: 'areas', antes: 28, altura: 60, opcional: true }] : []),
    { id: 'rodape', antes: 36, altura: 150 },
    { id: 'legal', antes: 22, altura: linhasLegais.length * 44 },
  ]);

  c.fillStyle = cores.fundo;
  c.fillRect(0, 0, f.largura, f.altura);

  // O bloco de cor de cima, até ao fundo da imagem, com uma faixa de azulejos gerados
  const { y: yv, h: hv } = lugar.visual;
  const fimDoBloco = yv + hv;
  c.fillStyle = cores.bloco1;
  c.fillRect(0, 0, f.largura, fimDoBloco);
  const alturaDaFaixa = (f.largura / proporcao(desenho.azulejos));
  await desenharSvg(c, desenho.azulejos, 0, fimDoBloco - alturaDaFaixa, f.largura, alturaDaFaixa);

  // O sobretítulo, com o quadrado como separador
  const rotulo = t.rotulo.toUpperCase().replace(' · ', '  ■  ');
  let tamanhoRotulo = 24;
  c.font = fonte(texto, tamanhoRotulo, { peso: 600 });
  while (tamanhoRotulo > 16 && larguraEspacada(c, rotulo, 2.5) > util) c.font = fonte(texto, (tamanhoRotulo -= 1), { peso: 600 });
  c.fillStyle = cores.sobreBloco1;
  espacado(c, rotulo, MARGEM, lugar.cabecalho.y + 28, 2.5);

  // O retrato num azulejo redondo, com uma moldura da cor do fundo (sem retrato, o monograma nos azulejos dele)
  const diametro = Math.min(hv - 10, util * 0.82);
  const cx = f.largura / 2;
  const cy = fimDoBloco - diametro / 2 - 5;
  c.fillStyle = cores.fundo;
  c.beginPath();
  c.arc(cx, cy, diametro / 2 + 14, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.beginPath();
  c.arc(cx, cy, diametro / 2, 0, Math.PI * 2);
  c.clip();
  if (foto) cobrir(c, foto, cx - diametro / 2, cy - diametro / 2, diametro, diametro);
  else {
    c.fillStyle = cores.bloco3;
    c.fillRect(cx - diametro / 2, cy - diametro / 2, diametro, diametro);
    const larguraGrande = diametro * 0.6;
    const alturaGrande = larguraGrande / proporcao(desenho.monogramaGrande);
    await desenharSvg(c, desenho.monogramaGrande, cx - larguraGrande / 2, cy - alturaGrande / 2, larguraGrande, alturaGrande);
  }
  c.restore();

  escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.84, tamanho * 1.02, { fontes, cor: cores.texto, corDestaque: cores.acentoTexto });

  // As áreas em azulejos pequenos
  if (lugar.areas) pilulas(c, t.areas, MARGEM, lugar.areas.y, util, { letra: texto, fundo: cores.bloco3, cor: cores.sobreBloco3, raios: () => 6 });

  // O nome e o endereço num bloco da segunda cor
  const { y: yr, h: hr } = lugar.rodape;
  c.fillStyle = cores.bloco2;
  c.beginPath();
  c.roundRect(MARGEM, yr, util, hr, 8);
  c.fill();
  const tamanhoNome = caber(c, dados.nome, titulos, 40, util - 72, { peso: 700 });
  c.fillStyle = cores.sobreBloco2;
  c.font = fonte(titulos, tamanhoNome, { peso: 700 });
  c.fillText(dados.nome, MARGEM + 36, yr + 64);
  const tamanhoEndereco = caber(c, `→  ${dados.endereco}`, texto, 30, util - 72, { peso: 600 });
  c.font = fonte(texto, tamanhoEndereco, { peso: 600 });
  c.fillText(`→  ${dados.endereco}`, MARGEM + 36, yr + 116);

  escreverLegal(c, linhasLegais, lugar.legal.y, texto, cores.textoSuave);
}

async function essencial(c, f, dados, t, foto) {
  const { desenho } = dados;
  const { cores, titulos, texto } = desenho;
  const util = f.largura - MARGEM * 2;
  const tamanho = 82 * f.escala;
  const fontes = { normal: fonte(titulos, tamanho, { peso: 800 }), destaque: fonte(titulos, tamanho, { peso: 800 }) };
  const mensagem = quebrar(c, t.mensagem, util, fontes);
  const linhasLegais = legal(c, dados, texto);
  const lugar = disporComEspaco(f, [
    { id: 'cabecalho', altura: 84 },
    { id: 'visual', antes: 40, altura: 'resto' },
    { id: 'estado', antes: 36, altura: 64 },
    { id: 'mensagem', antes: 28, altura: mensagem.length * tamanho * 1.06 },
    ...(t.areas.length ? [{ id: 'areas', antes: 16, altura: 40, opcional: true }] : []),
    { id: 'rodape', antes: 36, altura: 88 },
    { id: 'legal', antes: 24, altura: linhasLegais.length * 44 },
  ]);

  c.fillStyle = cores.fundo;
  c.fillRect(0, 0, f.largura, f.altura);

  // O cabeçalho: o monograma no quadrado do acento, o nome e o título
  const { y: yc } = lugar.cabecalho;
  await desenharSvg(c, desenho.monograma, MARGEM, yc + 2, 80, 80);
  const x = MARGEM + 100;
  const tamanhoNome = caber(c, dados.nome, titulos, 38, f.largura - MARGEM - x, { peso: 700 });
  c.fillStyle = cores.texto;
  c.font = fonte(titulos, tamanhoNome, { peso: 700 });
  c.fillText(dados.nome, x, yc + 38);
  const tamanhoRotulo = caber(c, t.rotulo, texto, 26, f.largura - MARGEM - x);
  c.fillStyle = cores.textoSuave;
  c.font = fonte(texto, tamanhoRotulo);
  c.fillText(t.rotulo, x, yc + 76);

  // A imagem num cartão de cantos redondos (sem retrato, o monograma grande)
  const { y: yv, h: hv } = lugar.visual;
  c.save();
  c.beginPath();
  c.roundRect(MARGEM, yv, util, hv, 36);
  c.clip();
  if (foto) cobrir(c, foto, MARGEM, yv, util, hv);
  else {
    c.fillStyle = cores.superficie;
    c.fillRect(MARGEM, yv, util, hv);
    const lado = Math.min(hv, util) * 0.46;
    await desenharSvg(c, desenho.monogramaGrande, f.largura / 2 - lado / 2, yv + hv / 2 - lado / 2, lado, lado);
  }
  c.restore();

  // O estado das vagas, como no site: um ponto da cor e o texto
  const { y: ye, h: he } = lugar.estado;
  c.font = fonte(texto, 28, { peso: 600 });
  const larguraEstado = c.measureText(t.estado).width + 96;
  c.fillStyle = cores.superficie;
  c.beginPath();
  c.roundRect(MARGEM, ye, larguraEstado, he, he / 2);
  c.fill();
  c.fillStyle = cores[COR_DO_ESTADO[dados.vagas] ?? 'vagasSim'];
  c.beginPath();
  c.arc(MARGEM + 38, ye + he / 2, 10, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = cores.texto;
  c.fillText(t.estado, MARGEM + 64, ye + he / 2 + 10);

  escreverLinhas(c, mensagem, MARGEM, lugar.mensagem.y + tamanho * 0.86, tamanho * 1.06, { fontes, cor: cores.texto, corDestaque: cores.acentoTexto });

  if (lugar.areas) {
    c.fillStyle = cores.textoSuave;
    c.font = fonte(texto, caber(c, t.areas.join(' · '), texto, 30, util));
    c.fillText(t.areas.join(' · '), MARGEM, lugar.areas.y + 30);
  }

  botao(c, `Marcar em ${dados.endereco}`, MARGEM, lugar.rodape.y, { letra: texto, fundo: cores.acento, cor: cores.sobreAcento, raio: 18 });
  escreverLegal(c, linhasLegais, lugar.legal.y, texto, cores.textoSuave);
}

const COMPOSICOES = { editorial, atelier, mosaico, essencial };

/**
 * A imagem das vagas, em PNG. dados: { nome, titulo, cidade, online, areas, fotografia (o endereço da imagem, ou ''), foco,
 * vagas, clinica, endereco, identificacao, desenho (lib/sites/pecas.js, desenhoDasPecas) }.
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
  await (COMPOSICOES[dados.desenho.familia] ?? essencial)(c, f, dados, textosDaImagem(dados), foto);
  return new Promise((resolver) => tela.toBlob(resolver, 'image/png'));
}
