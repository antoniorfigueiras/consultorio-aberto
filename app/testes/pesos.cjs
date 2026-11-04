// Os limites de peso dos sites publicados (pesquisa/08, "Limites de peso e velocidade"), nas quatro famílias, num
// consultório e numa clínica completos, com fotografias verdadeiras (testes/sitesCompletos.cjs): o HTML, o CSS e o
// JavaScript comprimidos (como o Caddy os serve), as letras e a imagem do topo que um telemóvel de 390 px escolhe (com o
// dobro dos pixéis, o mais comum). A velocidade a sério (LCP e CLS, num browser com 4G lento) é o npm run test:velocidade.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { arrancarApp, executar, verificar } = require('./ajudas.cjs');
const { FAMILIAS, prepararSitesCompletos, publicarEm } = require('./sitesCompletos.cjs');

const KB = 1024;
const LIMITES = { html: 15 * KB, css: 12 * KB, js: 5 * KB, letras: 90 * KB, topo: 150 * KB };
const comprimido = (texto) => zlib.gzipSync(Buffer.from(texto)).length;
const emKb = (bytes) => `${(bytes / KB).toFixed(1)} KB`;

// A imagem do topo (a da abertura, com fetchpriority="high") que um telemóvel de 390 px com o dobro dos pixéis escolhe
// no srcset, como o browser: a mais pequena que cobre o espaço dela (pelo sizes), ou a maior que houver
function imagemDoTopo(html, pasta) {
  const topo = /<source type="image\/webp" srcset="([^"]+)" sizes="([^"]+)">\s*<img[^>]*fetchpriority="high"/.exec(html);
  if (!topo) return { peso: 0, versao: 'sem fotografia no topo' };
  const versoes = topo[1]
    .split(', ')
    .map((versao) => {
      const [ficheiro, largura] = versao.split(' ');
      return { ficheiro, largura: parseInt(largura, 10) };
    })
    .sort((a, b) => a.largura - b.largura);
  const vw = /(\d+)vw\s*$/.exec(topo[2]);
  const espaco = (vw ? (390 * Number(vw[1])) / 100 : 390) * 2;
  const escolhida = versoes.find((versao) => versao.largura >= espaco) ?? versoes.at(-1);
  return { peso: fs.statSync(path.join(pasta, escolhida.ficheiro)).size, versao: `${escolhida.largura}w` };
}

executar(async () => {
  const app = await arrancarApp();
  try {
    const { admin, base, casos } = await prepararSitesCompletos(app);
    for (const caso of casos) {
      for (const familia of FAMILIAS) {
        const cliente = await publicarEm(admin, base, caso, familia);
        const pasta = path.join(app.publicar, cliente.slug);
        const html = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
        const css = fs.readFileSync(path.join(pasta, 'base.css'), 'utf8') + fs.readFileSync(path.join(pasta, 'familias', `${familia}.css`), 'utf8');
        const js = [...html.matchAll(/<script>([^]*?)<\/script>/g)].map((bloco) => bloco[1]).join('');
        // As letras que se carregam para um texto em português (as "-ext", com os outros alfabetos, só se forem precisas)
        const letras = fs.readdirSync(path.join(pasta, 'letras')).filter((nome) => nome.endsWith('.woff2') && !nome.includes('-ext'));
        const pesos = {
          html: comprimido(html),
          css: comprimido(css),
          js: comprimido(js),
          letras: letras.reduce((soma, nome) => soma + fs.statSync(path.join(pasta, 'letras', nome)).size, 0),
          topo: imagemDoTopo(html, pasta),
        };
        const passam = ['html', 'css', 'js', 'letras'].every((parte) => pesos[parte] <= LIMITES[parte]) && pesos.topo.peso <= LIMITES.topo;
        verificar(
          `${familia}, ${caso.descricao}: dentro dos limites`,
          passam,
          `HTML ${emKb(pesos.html)} (até 15), CSS ${emKb(pesos.css)} (até 12), JS ${emKb(pesos.js)} (até 5), letras ${emKb(pesos.letras)} (até 90), topo ${emKb(pesos.topo.peso)} na de ${pesos.topo.versao} (até 150)`,
        );
      }
    }
    base.fechar();
  } finally {
    await app.parar();
  }
});
