// As imagens dos quatro exemplos na página principal (a secção "Os desenhos", em modelos/principal/index.html): o
// primeiro ecrã de cada /exemplos/<nome> num telemóvel, em WebP, em modelos/principal/exemplos/ (servidas em
// /recursos/principal/exemplos/). Corre de novo quando uma família ou um exemplo mudar:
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

a.executar(async () => {
  fs.mkdirSync(DESTINO, { recursive: true });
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
      console.log(`  ${path.relative(a.APP, ficheiro)} (${Math.round(fs.statSync(ficheiro).size / 1024)} KB)`);
    }
  } finally {
    await navegador?.fechar();
    await app.parar();
  }
});
