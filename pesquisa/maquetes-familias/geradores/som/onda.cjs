// A onda de um nome: as sílabas (a divisão silábica do português), a sílaba tónica de cada palavra e um grupo de barras
// por sílaba, com a altura tirada dos sons (as vogais altas, as consoantes baixas). Determinística: o mesmo nome dá
// sempre a mesma onda (a pequena variação vem de um número tirado do próprio nome).

const VOGAIS = 'aeiouáàâãéêíóôõúüy';
const ehVogal = (c) => VOGAIS.includes(c);
const COM_ACENTO = 'áàâéêíóôú';
const COM_TIL = 'ãõ';
const SEM_ACENTO = { á: 'a', à: 'a', â: 'a', ã: 'a', é: 'e', ê: 'e', í: 'i', ó: 'o', ô: 'o', õ: 'o', ú: 'u', ü: 'u' };
const base = (c) => SEM_ACENTO[c] ?? c;

// As partículas, que se dizem coladas à palavra seguinte, sem acento próprio
const PARTICULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'd', 'del', 'van', 'von', 'di', 'du', 'la', 'le']);
// As palavras genéricas no início do nome de uma clínica
const GENERICAS = new Set(['clínica', 'centro', 'consultório', 'espaço', 'gabinete', 'instituto', 'casa']);

// Os pares de consoantes que não se separam (a segunda é l ou r): pr, br, tr, dr, cr, gr, fr, vr, pl, bl, cl, gl, fl
const ehGrupo = (a, b) => /^[pbtdcgfvk]$/.test(a) && /^[lr]$/.test(b) && !(a === 'd' && b === 'l') && !(a === 'v' && b === 'l');

// Parte a palavra em unidades: as vogais, uma a uma, e as consoantes (ch, lh, nh e qu/gu antes de vogal contam como uma)
function unidades(palavra) {
  const p = palavra.toLowerCase();
  const u = [];
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    const d = p.slice(i, i + 2);
    if (['ch', 'lh', 'nh'].includes(d)) { u.push({ t: d, v: false }); i++; continue; }
    if ((d === 'qu' || d === 'gu') && i + 2 < p.length && ehVogal(p[i + 2]) && 'eéêiíao'.includes(p[i + 2])) {
      // qu e gu antes de e/i: o u não se diz (que, gui); antes de a/o diz-se, mas fica colado (qua, guo)
      u.push({ t: d, v: false }); i++; continue;
    }
    u.push({ t: c, v: ehVogal(c) });
  }
  return u;
}

// Duas vogais seguidas ficam na mesma sílaba (ditongo)?
function ditongo(v1, v2, depois) {
  if (COM_ACENTO.includes(v2)) return false; // saúde, Luís: hiato
  if ((v1 === 'ã' && (v2 === 'o' || v2 === 'e' || v2 === 'i')) || (v1 === 'õ' && v2 === 'e')) return true; // ão, ãe, ãi, õe
  if (!'iu'.includes(v2)) return false; // ia, io, ua, ea, oa...: hiato na divisão escrita (So-fi-a, Jo-a-na)
  if (v1 === v2) return false;
  // i/u antes de m ou n com consoante a seguir, de nh, ou de r, l, z, m, n no fim da palavra: hiato (Co-im-bra, ra-i-nha, sa-ir)
  const [a, b] = depois;
  if (a && !a.v && a.t === 'nh') return false;
  if (a && !a.v && 'mn'.includes(a.t) && b && !b.v) return false;
  if (a && !a.v && 'rlzmn'.includes(a.t) && !b) return false;
  return true; // ai, ei, oi, ui, au, eu, iu, ou
}

// A divisão silábica de uma palavra (a das regras da escrita: o mesmo que se ensina na escola)
function silabas(palavra) {
  const u = unidades(palavra);
  // Os núcleos: grupos de vogais seguidas, já partidos nos hiatos
  const nucleos = []; // [inicio, fim] em índices de u
  for (let i = 0; i < u.length; i++) {
    if (!u[i].v) continue;
    let j = i;
    while (j + 1 < u.length && u[j + 1].v && j - i < 1 && ditongo(u[j].t, u[j + 1].t, [u[j + 2], u[j + 3]])) j++;
    nucleos.push([i, j]);
    i = j;
  }
  if (!nucleos.length) return [palavra];
  // As fronteiras: entre dois núcleos, as consoantes do meio dividem-se
  const cortes = [];
  for (let k = 0; k + 1 < nucleos.length; k++) {
    const a = nucleos[k][1] + 1;
    const b = nucleos[k + 1][0];
    const n = b - a; // consoantes entre os dois
    if (n === 0) cortes.push(a);
    else if (n === 1) cortes.push(a);
    else if (ehGrupo(u[b - 2].t, u[b - 1].t)) cortes.push(b - 2);
    else cortes.push(b - 1);
  }
  const res = [];
  let ini = 0;
  for (const c of cortes) { res.push(u.slice(ini, c)); ini = c; }
  res.push(u.slice(ini));
  // Devolve com as letras como estão escritas (com maiúsculas)
  let pos = 0;
  return res.map((s) => {
    const n = s.reduce((t, x) => t + x.t.length, 0);
    const texto = palavra.slice(pos, pos + n);
    pos += n;
    return texto;
  });
}

// A sílaba tónica: a do acento; senão, a penúltima nas palavras acabadas em a, e, o, as, es, os, am, em, ens; senão, a última
function tonica(sils) {
  const baixas = sils.map((s) => s.toLowerCase());
  let i = baixas.findIndex((s) => [...s].some((c) => COM_ACENTO.includes(c)));
  if (i >= 0) return i;
  i = baixas.findIndex((s) => [...s].some((c) => COM_TIL.includes(c)));
  if (i >= 0) return i;
  if (sils.length === 1) return 0;
  const p = baixas.join('');
  return /(a|e|o|as|es|os|am|em|ens)$/.test(p) ? sils.length - 2 : sils.length - 1;
}

const AMPLITUDE = {
  oclusiva: 0.26, 'oclusiva-sonora': 0.34, fricativa: 0.22, 'fricativa-sonora': 0.32, nasal: 0.46, liquida: 0.5, semivogal: 0.42,
};
function classe(t, seguinte) {
  if (['p', 't', 'k', 'q', 'qu'].includes(t)) return 'oclusiva';
  if (t === 'c') return seguinte && 'eéêií'.includes(seguinte) ? 'fricativa' : 'oclusiva';
  if (t === 'g') return seguinte && 'eéêií'.includes(seguinte) ? 'fricativa-sonora' : 'oclusiva-sonora';
  if (['b', 'd', 'gu'].includes(t)) return 'oclusiva-sonora';
  if (['f', 's', 'ç', 'x', 'ch'].includes(t)) return 'fricativa';
  if (['v', 'z', 'j'].includes(t)) return 'fricativa-sonora';
  if (['m', 'n', 'nh'].includes(t)) return 'nasal';
  if (['l', 'lh', 'r', 'rr'].includes(t)) return 'liquida';
  if (t === 'w') return 'semivogal';
  return null; // o h não se ouve
}
const VOGAL = { a: 1, e: 0.9, o: 0.9, i: 0.74, u: 0.74, y: 0.74 };

// Um número entre 0 e 1, sempre o mesmo para o mesmo nome e a mesma posição
function hash(s) {
  let h = 2166136261;
  for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function aleatorio(semente) {
  let a = semente;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// As barras de uma sílaba (amplitudes de 0 a 1)
function barrasDaSilaba(sil, { tonica: eTonica, peso }, nucleoCurto = false) {
  const u = unidades(sil);
  const iv = u.findIndex((x) => x.v);
  if (iv < 0) return u.map((x) => (AMPLITUDE[classe(x.t)] ?? 0.3) * peso);
  let fv = iv;
  while (fv + 1 < u.length && u[fv + 1].v) fv++;
  const ataque = u.slice(0, iv);
  const vogais = u.slice(iv, fv + 1).map((x) => x.t);
  const coda = u.slice(fv + 1);
  const nasal = vogais.some((v) => COM_TIL.includes(v)) || (coda[0] && 'mn'.includes(coda[0].t));
  const barras = [];
  for (const [k, x] of ataque.entries()) {
    const c = classe(x.t, (ataque[k + 1] ?? { t: vogais[0] }).t[0]);
    if (c) barras.push(AMPLITUDE[c] * (0.9 + 0.1 * peso));
  }
  const av = VOGAL[base(vogais[0])] ?? 0.8;
  const forma = nucleoCurto ? [0.86, 1] : eTonica ? [0.78, 0.96, 1, 0.86] : [0.82, 1, 0.88];
  for (const f of forma) barras.push(av * f * peso * (nasal ? 0.9 : 1));
  if (vogais.length > 1) barras.push(av * 0.7 * peso); // a semivogal do ditongo
  for (const x of coda) {
    const c = classe(x.t);
    if (c) barras.push(AMPLITUDE[c] * 0.85);
  }
  return barras;
}

// Escolhe as palavras: até 9 sílabas, o nome todo; acima, numa pessoa o primeiro e o último nome, numa clínica sem a
// palavra genérica do início (e a partícula a seguir)
function palavrasDoNome(nome, { clinica = false } = {}) {
  let palavras = nome.trim().split(/\s+/);
  const conta = (ps) => ps.reduce((t, p) => t + silabas(p.replace(/[^\p{L}]/gu, '')).length, 0);
  if (conta(palavras) > 6) {
    if (clinica && GENERICAS.has(palavras[0].toLowerCase())) {
      palavras = palavras.slice(1);
      while (palavras.length > 1 && PARTICULAS.has(palavras[0].toLowerCase())) palavras = palavras.slice(1);
    } else if (!clinica) {
      const nomes = palavras.filter((p) => !PARTICULAS.has(p.toLowerCase()));
      palavras = [nomes[0], nomes[nomes.length - 1]];
    }
  }
  return palavras;
}

// A onda inteira: as palavras, as sílabas (com a tónica) e as barras
function onda(nome, opcoes = {}) {
  const palavras = palavrasDoNome(nome, opcoes);
  const rnd = aleatorio(hash(palavras.join(' ').toLowerCase()));
  const res = [];
  const totalSil = palavras.reduce((t, p) => t + silabas(p.replace(/[^\p{L}]/gu, '')).length, 0);
  const nucleoCurto = totalSil > 11;
  for (const p of palavras) {
    const limpa = p.replace(/[^\p{L}]/gu, '');
    const sils = silabas(limpa);
    const particula = PARTICULAS.has(limpa.toLowerCase());
    const it = particula ? -1 : tonica(sils);
    const grupos = sils.map((s, i) => {
      const eTonica = i === it;
      const peso = particula ? 0.52 : eTonica ? 1 : i > it ? 0.62 : 0.76;
      const barras = barrasDaSilaba(s, { tonica: eTonica, peso }, nucleoCurto).map((a) => Math.min(1, a * (0.92 + 0.16 * rnd())));
      return { silaba: s.toLowerCase(), tonica: eTonica, barras };
    });
    res.push({ palavra: p, particula, grupos });
  }
  return res;
}

// A geometria: as barras centradas numa linha, com a largura que houver (encolhe o passo se não couber)
// x0: onde começa; largura: o espaço; meia: a meia altura máxima; cy: a linha do meio
function geometria(o, { x0 = 0, largura = 220, meia = 50, cy = 0, w = 4, passo = 7, entreSilabas = 5, entrePalavras = 18, minimo } = {}) {
  let natural = 0;
  o.forEach((p, ip) => {
    p.grupos.forEach((g, ig) => {
      natural += g.barras.length * passo - (passo - w);
      if (ig < p.grupos.length - 1) natural += passo - w + entreSilabas;
    });
    if (ip < o.length - 1) natural += passo - w + entrePalavras;
  });
  const k = Math.min(1, largura / natural);
  const W = w * k;
  const barras = [];
  const grupos = [];
  let x = x0;
  let i = 0;
  o.forEach((p, ip) => {
    p.grupos.forEach((g, ig) => {
      const ini = x;
      for (const a of g.barras) {
        const h = Math.max(minimo ?? W, Math.round(a * meia) * 2);
        barras.push({ x: +x.toFixed(2), y: +(cy - h / 2).toFixed(2), w: +W.toFixed(2), h, tonica: g.tonica, i: i++ });
        x += passo * k;
      }
      x -= (passo - w) * k;
      grupos.push({ silaba: g.silaba, tonica: g.tonica, x0: +ini.toFixed(2), x1: +x.toFixed(2), palavra: ip, primeiraDaPalavra: ig === 0 });
      if (ig < p.grupos.length - 1) x += (passo - w + entreSilabas) * k;
    });
    if (ip < o.length - 1) x += (passo - w + entrePalavras) * k;
  });
  return { barras, grupos, fim: x, k, natural };
}

// A onda que cabe no espaço. Primeiro, o nome todo; se o passo tivesse de encolher para menos de 70 %:
// - numa pessoa, o primeiro e o último nome; se ainda não couber, as vogais com duas barras em vez de três ou quatro;
// - numa clínica, o nome todo com as vogais de duas barras (o nome é a marca); só depois sem a palavra genérica.
// O que faltar, encolhe o passo.
function ondaQueCabe(nome, opcoes = {}, medidas = {}) {
  const tentar = (encurtar, curto) => ({ o: ondaCompleta(nome, opcoes, encurtar, curto), get g() { return geometria(this.o, medidas); } });
  const ordem = opcoes.clinica ? [[false, false], [false, true], [true, true]] : [[false, false], [true, false], [true, true]];
  // Numa clínica, o nome todo com as vogais de duas barras chega a encolher até 55 %
  const minimo = (i) => (opcoes.clinica && i === 1 ? 0.55 : 0.7);
  let r;
  for (const [i, [encurtar, curto]] of ordem.entries()) {
    r = tentar(encurtar, curto);
    r = { o: r.o, g: r.g };
    if (r.g.k >= minimo(i)) break;
  }
  return r;
}
function ondaCompleta(nome, opcoes, encurtar, curto) {
  const palavras = encurtar ? palavrasDoNome(nome, opcoes) : nome.trim().split(/\s+/);
  const rnd = aleatorio(hash(nome.trim().toLowerCase()));
  return palavras.map((p) => {
    const limpa = p.replace(/[^\p{L}]/gu, '');
    const sils = silabas(limpa);
    const particula = PARTICULAS.has(limpa.toLowerCase());
    const it = particula ? -1 : tonica(sils);
    const grupos = sils.map((s, i) => {
      const eTonica = i === it;
      const peso = particula ? 0.52 : eTonica ? 1 : i > it ? 0.62 : 0.76;
      const barras = barrasDaSilaba(s, { tonica: eTonica, peso }, curto).map((a) => Math.min(1, a * (0.92 + 0.16 * rnd())));
      return { silaba: s.toLowerCase(), tonica: eTonica, barras };
    });
    return { palavra: p, particula, grupos };
  });
}

module.exports = { silabas, tonica, onda, geometria, palavrasDoNome, ondaQueCabe, hash };
