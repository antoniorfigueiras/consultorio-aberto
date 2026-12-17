// O monograma de cada site: as iniciais desenhadas com os glifos da fonte da família (modelos/sites/glifos/, gerados
// por scripts/glifos.cjs), em SVG. Como são caminhos e não texto, ficam iguais no site, no favicon, na imagem de
// partilha e nos cartões. Nunca Ψ, anéis, texto em círculo nem formas de selo (regras da ERS e da Ordem: nada que
// pareça um selo oficial). Corre no browser e no servidor: os glifos chegam como objetos.

// Palavras que não contam para as iniciais: as partículas dos nomes e, nas clínicas, as palavras genéricas
const PARTICULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'd', 'del', 'van', 'von']);
const GENERICAS = new Set([
  'clinica', 'centro', 'consultorio', 'consultorios', 'gabinete', 'espaco', 'instituto', 'casa', 'saude', 'clinico', 'unidade',
  // As palavras das profissões (lib/pedido/profissao.js)
  'psicologia', 'psicologica', 'psicologico', 'mental', 'nutricao', 'nutricional', 'dietetica', 'fisioterapia', 'reabilitacao', 'terapia', 'terapias', 'fala',
]);

const semAcentos = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** As iniciais de um nome (até duas letras de A a Z): a do primeiro nome e a do último */
export function iniciaisDe(nome, { clinica = false } = {}) {
  const palavras = semAcentos(String(nome ?? ''))
    .replace(/[^A-Za-z\s'-]/g, ' ')
    .split(/[\s'-]+/)
    .filter((palavra) => palavra && !PARTICULAS.has(palavra.toLowerCase()) && !(clinica && GENERICAS.has(palavra.toLowerCase())));
  const escolhidas = palavras.length ? palavras : semAcentos(String(nome ?? '')).split(/\s+/).filter(Boolean);
  if (!escolhidas.length) return 'A';
  const primeira = escolhidas[0][0];
  const ultima = escolhidas.length > 1 ? escolhidas[escolhidas.length - 1][0] : '';
  return (primeira + ultima).toUpperCase().replace(/[^A-Z]/g, '') || 'A';
}

const numero = (n) => Math.round(n * 10) / 10;

// As famílias com o monograma num quadrado, e os cantos dele
const CANTOS = { essencial: 22, lado: 8, indice: 0 };

// Uma letra em posição: o caminho do glifo, deslocado e à escala
const letra = (glifos, caracter, x, y, escala) => {
  const glifo = glifos.letras[caracter] ?? glifos.letras.A;
  return { glifo, svg: `<path transform="translate(${numero(x)} ${numero(y)}) scale(${escala})" d="${glifo.d}"/>` };
};

// A largura desenhada de uma letra (a caixa do glifo, sem o espaço à volta), à escala
const larguraDe = (glifos, caracter, escala) => {
  const [x1, , x2] = (glifos.letras[caracter] ?? glifos.letras.A).caixa;
  return (x2 - x1) * escala;
};

/**
 * O monograma em SVG. estilo: 'editorial' (a segunda letra em itálico, a sobrepor ligeiramente a primeira),
 * 'atelier' (as letras dentro de um arco), 'mosaico' (cada letra num azulejo) ou
 * 'essencial' (as letras num quadrado de cantos redondos), 'caderno' (as letras num post-it) ou 'sala' (as
 * letras gravadas numa placa de latão, com o filete); 'lado' e 'indice' usam o quadrado da Essencial, com os cantos quase
 * ou mesmo direitos, e 'tarde' as letras sem mais nada.
 * glifos: { normal, italico? } com os objetos de modelos/sites/glifos/. cores: { letras, fundo, fundo2, filete } em
 * hexadecimal (para o favicon) ou em var(--…) (no site).
 * Devolve { svg, largura, altura } com o SVG sem tamanho fixo (viewBox), escondido dos leitores de ecrã.
 */
export function monogramaSvg({ iniciais, estilo = 'editorial', glifos, cores = {}, titulo = '' }) {
  const normal = glifos.normal;
  const italico = glifos.italico ?? normal;
  const altura = 100;
  const escala = 62 / normal.alturaMaiusculas;
  const corLetras = cores.letras ?? 'currentColor';
  const caracteres = [...iniciais.slice(0, 2)];
  const acessivel = titulo ? ` role="img" aria-label="${titulo.replace(/"/g, '&quot;')}"` : ' aria-hidden="true" focusable="false"';

  if (estilo === 'mosaico') {
    // Um azulejo por letra, lado a lado, com um quarto de círculo num canto de cada um
    const lado = 100;
    const pecas = caracteres.map((caracter, i) => {
      const x0 = i * lado;
      const fundo = i === 0 ? cores.fundo ?? 'var(--bloco-1)' : cores.fundo2 ?? 'var(--bloco-2)';
      const tinta = i === 0 ? cores.letras ?? 'var(--sobre-bloco-1)' : cores.letras2 ?? cores.letras ?? 'var(--sobre-bloco-2)';
      const escalaAzulejo = 56 / normal.alturaMaiusculas;
      const largura = larguraDe(normal, caracter, escalaAzulejo);
      const [x1, y1] = (normal.letras[caracter] ?? normal.letras.A).caixa;
      const x = x0 + (lado - largura) / 2 - x1 * escalaAzulejo;
      const y = (lado - normal.alturaMaiusculas * escalaAzulejo) / 2 - y1 * escalaAzulejo;
      const canto = i === 0 ? `M${x0} ${lado}A${lado * 0.42} ${lado * 0.42} 0 0 1 ${x0 + lado * 0.42} ${lado - lado * 0.42}L${x0 + lado * 0.42} ${lado}Z` : `M${x0 + lado} 0A${lado * 0.42} ${lado * 0.42} 0 0 1 ${x0 + lado - lado * 0.42} ${lado * 0.42}L${x0 + lado} ${lado * 0.42}Z`;
      return `<rect x="${x0}" y="0" width="${lado}" height="${lado}" fill="${fundo}"/><path d="${canto}" fill="${tinta}" opacity=".18"/><g fill="${tinta}">${letra(normal, caracter, x, y, escalaAzulejo).svg}</g>`;
    });
    const largura = lado * caracteres.length;
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${lado}"${acessivel}>${pecas.join('')}</svg>`, largura, altura: lado };
  }

  if (Object.hasOwn(CANTOS, estilo)) {
    // As letras juntas, ao centro de um quadrado (os cantos são os de cada família); duas letras largas
    // (WM) encolhem para caberem
    const lado = 100;
    const espaco = 3;
    let escalaLetra = 44 / normal.alturaMaiusculas;
    const larguraTotal = (escala) => caracteres.reduce((soma, caracter) => soma + larguraDe(normal, caracter, escala), 0) + espaco * (caracteres.length - 1);
    if (larguraTotal(escalaLetra) > 76) escalaLetra *= 76 / larguraTotal(escalaLetra);
    let x = (lado - larguraTotal(escalaLetra)) / 2;
    const partes = caracteres.map((caracter) => {
      const [x1, y1] = (normal.letras[caracter] ?? normal.letras.A).caixa;
      const parte = letra(normal, caracter, x - x1 * escalaLetra, (lado - normal.alturaMaiusculas * escalaLetra) / 2 - y1 * escalaLetra, escalaLetra).svg;
      x += larguraDe(normal, caracter, escalaLetra) + espaco;
      return parte;
    });
    const fundo = `<rect width="${lado}" height="${lado}" rx="${CANTOS[estilo]}" fill="${cores.fundo ?? 'var(--acento)'}"/>`;
    return {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}"${acessivel}>${fundo}<g fill="${cores.letras ?? 'var(--sobre-acento)'}">${partes.join('')}</g></svg>`,
      largura: lado,
      altura: lado,
    };
  }

  if (estilo === 'atelier') {
    // As letras dentro de um arco, a forma da família (a porta do site); duas letras largas encolhem para caberem
    const largura = 88;
    const espaco = 2;
    let escalaLetra = 36 / normal.alturaMaiusculas;
    const larguraTotal = (escala) => caracteres.reduce((soma, caracter) => soma + larguraDe(normal, caracter, escala), 0) + espaco * (caracteres.length - 1);
    if (larguraTotal(escalaLetra) > 66) escalaLetra *= 66 / larguraTotal(escalaLetra);
    let x = (largura - larguraTotal(escalaLetra)) / 2;
    const partes = caracteres.map((caracter) => {
      const [x1, y1] = (normal.letras[caracter] ?? normal.letras.A).caixa;
      const parte = letra(normal, caracter, x - x1 * escalaLetra, 58 - (normal.alturaMaiusculas * escalaLetra) / 2 - y1 * escalaLetra, escalaLetra).svg;
      x += larguraDe(normal, caracter, escalaLetra) + espaco;
      return parte;
    });
    const arco = `<path d="M0 ${altura}V${largura / 2}A${largura / 2} ${largura / 2} 0 0 1 ${largura} ${largura / 2}V${altura}Z" fill="${cores.fundo ?? 'var(--acento-claro)'}"/>`;
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}"${acessivel}>${arco}<g fill="${corLetras}">${partes.join('')}</g></svg>`, largura, altura };
  }

  if (estilo === 'caderno') {
    // As letras escritas a caneta num post-it; duas letras largas
    // encolhem para caberem
    const lado = 100;
    const espaco = 3;
    let escalaLetra = 42 / normal.alturaMaiusculas;
    const larguraTotal = (escala) => caracteres.reduce((soma, caracter) => soma + larguraDe(normal, caracter, escala), 0) + espaco * (caracteres.length - 1);
    if (larguraTotal(escalaLetra) > 62) escalaLetra *= 62 / larguraTotal(escalaLetra);
    let x = (lado - larguraTotal(escalaLetra)) / 2;
    const partes = caracteres.map((caracter) => {
      const [x1, y1] = (normal.letras[caracter] ?? normal.letras.A).caixa;
      const parte = letra(normal, caracter, x - x1 * escalaLetra, (lado - normal.alturaMaiusculas * escalaLetra) / 2 + 2 - y1 * escalaLetra, escalaLetra).svg;
      x += larguraDe(normal, caracter, escalaLetra) + espaco;
      return parte;
    });
    const papel = `<rect x="9" y="9" width="82" height="82" rx="2" fill="${cores.fundo ?? 'var(--post-it)'}"/>`;
    return {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lado} ${lado}"${acessivel}><g>${papel}<g fill="${cores.letras ?? 'var(--acento-texto)'}">${partes.join('')}</g></g></svg>`,
      largura: lado,
      altura: lado,
    };
  }

  if (estilo === 'sala') {
    // As letras gravadas numa pequena placa de latão, com o filete por dentro (como a placa da entrada do site); a placa
    // alarga com as letras, até ao dobro da altura
    const espaco = 5;
    const escalaLetra = 40 / normal.alturaMaiusculas;
    const larguraDasLetras = caracteres.reduce((soma, caracter) => soma + larguraDe(normal, caracter, escalaLetra), 0) + espaco * (caracteres.length - 1);
    const largura = Math.max(altura, Math.min(altura * 2, numero(larguraDasLetras + 52)));
    let x = (largura - larguraDasLetras) / 2;
    const partes = caracteres.map((caracter) => {
      const [x1, y1] = (normal.letras[caracter] ?? normal.letras.A).caixa;
      const parte = letra(normal, caracter, x - x1 * escalaLetra, (altura - normal.alturaMaiusculas * escalaLetra) / 2 - y1 * escalaLetra, escalaLetra).svg;
      x += larguraDe(normal, caracter, escalaLetra) + espaco;
      return parte;
    });
    const placa = `<rect width="${largura}" height="${altura}" rx="4" fill="${cores.fundo ?? 'var(--latao)'}"/><rect x="8" y="8" width="${largura - 16}" height="${altura - 16}" rx="2" fill="none" stroke="${cores.filete ?? 'var(--latao-escuro)'}" stroke-width="2.5"/>`;
    return {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}"${acessivel}>${placa}<g fill="${cores.letras ?? 'var(--texto)'}">${partes.join('')}</g></svg>`,
      largura,
      altura,
    };
  }

  // Editorial: as letras numa linha; a segunda vem em itálico e sobrepõe-se um pouco
  let x = 0;
  const partes = [];
  caracteres.forEach((caracter, i) => {
    const fonte = [normal, italico][i];
    const escalaLetra = 62 / fonte.alturaMaiusculas;
    const [x1, y1] = (fonte.letras[caracter] ?? fonte.letras.A).caixa;
    const larguraLetra = larguraDe(fonte, caracter, escalaLetra);
    // Sem itálico (na Tarde), as letras ficam lado a lado, sem se tocarem
    if (i > 0) x += glifos.italico ? -larguraLetra * 0.12 : 4;
    partes.push(letra(fonte, caracter, x - x1 * escalaLetra, (altura - 62) / 2 - y1 * escalaLetra, escalaLetra).svg);
    x += larguraLetra;
  });
  const largura = Math.max(altura * 0.8, x);
  const margem = 6;
  const caixa = [-margem, -margem * 0.6, largura + margem * 2, altura + margem * 1.2].map(numero);
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caixa.join(' ')}"${acessivel}><g fill="${corLetras}">${partes.join('')}</g></svg>`,
    largura: caixa[2],
    altura: caixa[3],
  };
}
