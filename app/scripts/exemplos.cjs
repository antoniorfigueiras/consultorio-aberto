// As imagens dos quatro exemplos na página principal (a secção "Os desenhos", em modelos/principal/index.html): o
// primeiro ecrã de cada /exemplos/<nome> num telemóvel, e a miniatura do topo para a secção "Experimenta"
// (<nome>-pequena), mais o retrato da Inês para o topo da página (ines-retrato), em WebP, em modelos/principal/exemplos/
// (servidas em /recursos/principal/exemplos/). Corre de novo quando uma família ou um exemplo mudar:
//   npm test -- pwa            (compila a app para .next-testes)
//   node scripts/exemplos.cjs
// Arranca a app de testes (com dados temporários) e o Edge ou o Chrome sem janela, como o teste de contraste.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const a = require('../testes/ajudas.cjs');
const { abrirNavegador, esperar } = require(path.join(a.APP, '..', 'marketing', 'fonte', 'navegador.cjs'));

const EXEMPLOS = ['ines', 'rita', 'nutricao', 'teresa'];
const DESTINO = path.join(a.APP, 'modelos', 'principal', 'exemplos');
// O ecrã de um telemóvel comum, com o dobro dos pixéis (para ecrãs nítidos)
const TELEMOVEL = { largura: 390, altura: 844, escala: 2, movel: true };

// O ponto de foco e as medidas das fotografias dos exemplos ("<nome>.json" ao lado de cada uma), como as dos clientes
// (lib/fotografias.js, infoDe, com as mesmas contas): os cortes do site centram-se na cara, e não no meio
async function focoDasFotografias() {
  for (const nome of EXEMPLOS) {
    const exemplo = JSON.parse(fs.readFileSync(path.join(a.APP, 'modelos', 'exemplos', `${nome}.json`), 'utf8'));
    const { dados } = exemplo;
    const fotografias = [dados.fotografia, ...(dados.galeria ?? []), ...(dados.equipa ?? []).map((membro) => membro.fotografia)].filter(Boolean);
    for (const fotografia of fotografias) {
      const ficheiro = path.join(a.APP, 'modelos', exemplo.imagens, fotografia);
      const bytes = fs.readFileSync(ficheiro);
      const { width, height } = await sharp(bytes).metadata();
      const { data: pequena, info: medidas } = await sharp(bytes).resize(512, 512, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true });
      const escala = Math.max(256 / medidas.width, 256 / medidas.height);
      const { info } = await sharp(pequena).resize(256, 256, { fit: 'cover', position: sharp.strategy.attention }).toBuffer({ resolveWithObject: true });
      const percentagem = (valor, total) => Math.round(Math.min(100, Math.max(0, (valor / (total * escala)) * 100)));
      const bruto = [percentagem(info.attentionX, medidas.width), percentagem(info.attentionY, medidas.height)];
      // Nas do espaço, a meio caminho do centro (sem uma cara, o mais importante é incerto)
      const foco = (dados.galeria ?? []).includes(fotografia) ? bruto.map((valor) => Math.round(50 + (valor - 50) / 2)) : bruto;
      fs.writeFileSync(`${ficheiro}.json`, JSON.stringify({ largura: width, altura: height, foco }));
      console.log(`${exemplo.imagens}/${fotografia}: foco em ${foco.join('% ')}%`);
    }
  }
}

a.executar(async () => {
  fs.mkdirSync(DESTINO, { recursive: true });
  await focoDasFotografias();
  const app = await a.arrancarApp();
  let navegador;
  try {
    navegador = await abrirNavegador({ porta: 9341 });
    // Sem movimento: as aberturas animadas saem já no sítio
    await navegador.pedir('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    for (const nome of EXEMPLOS) {
      await navegador.abrir(`${a.BASE}/exemplos/${nome}`, TELEMOVEL);
      // Sem a faixa "Este é um site de exemplo": na página principal, a legenda já o diz
      await navegador.avaliar(`(document.querySelector('.faixa-exemplo')?.remove(), true)`);
      await esperar(200);
      const png = await navegador.capturar();
      const ficheiro = path.join(DESTINO, `${nome}.webp`);
      await sharp(png).webp({ quality: 80 }).toFile(ficheiro);
      // E a miniatura da secção "Experimenta" (o cartão de cada família): o topo, com o nome e o título, pequeno
      const pequena = path.join(DESTINO, `${nome}-pequena.webp`);
      await sharp(png)
        .extract({ left: 0, top: 0, width: TELEMOVEL.largura * TELEMOVEL.escala, height: 330 * TELEMOVEL.escala })
        .resize({ width: 240 })
        .webp({ quality: 78 })
        .toFile(pequena);
      for (const gravado of [ficheiro, pequena]) console.log(`  ${path.relative(a.APP, gravado)} (${Math.round(fs.statSync(gravado).size / 1024)} KB)`);
    }
    // O retrato da Inês, pequeno, para o site no topo da página principal (a "vitrine"; o original tem mais de 1000 px)
    const { fotografia } = JSON.parse(fs.readFileSync(path.join(a.APP, 'modelos', 'exemplo.json'), 'utf8'));
    const retrato = path.join(DESTINO, 'ines-retrato.webp');
    await sharp(path.join(a.APP, 'modelos', 'exemplo', fotografia)).resize({ width: 360, height: 450, fit: 'cover', position: 'attention' }).webp({ quality: 78 }).toFile(retrato);
    console.log(`  ${path.relative(a.APP, retrato)} (${Math.round(fs.statSync(retrato).size / 1024)} KB)`);
  } finally {
    await navegador?.fechar();
    await app.parar();
  }
});
