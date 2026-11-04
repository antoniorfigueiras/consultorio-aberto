import { escapar, ler } from './modelo';
import { hexParaRgb, rgbParaOklch } from './sites/identidade/cor.js';
import { APRESENTACAO, FAMILIAS_DAS_PROPOSTAS } from './sites/identidade/propostas.js';

// A secção "Experimenta" da página principal (modelos/principal/index.html): quem visita escreve o nome, escolhe a
// família e a cor, e vê o site a sério a mudar num telemóvel (modelos/principal/experimenta.js). As famílias são as das
// propostas do /comecar, cada uma num cartão com a miniatura do topo do seu exemplo (scripts/exemplos.cjs); cada cor
// leva o tom e o croma (OKLCH) da identidade. O site começa na Editorial, com as fotografias do consultório do site de
// exemplo.
const FAMILIA_INICIAL = 'editorial';
// O exemplo de cada família (os de /exemplos, e os da secção "Os desenhos")
const EXEMPLO_DA_FAMILIA = { editorial: 'ines', atelier: 'rita', mosaico: 'nutricao', essencial: 'teresa' };
const CORES = [
  { nome: 'Violeta', hex: '#6E5BA8' },
  { nome: 'Verde-pinho', hex: '#2F6B57' },
  { nome: 'Azul', hex: '#2C6E9E' },
  { nome: 'Petróleo', hex: '#1D7373' },
  { nome: 'Terracota', hex: '#B0503A' },
  { nome: 'Framboesa', hex: '#B2456E' },
  { nome: 'Oliva', hex: '#5A7329' },
  { nome: 'Areia', hex: '#B08D57' },
];
const COR_INICIAL = 'Terracota';

export function valoresDaExperiencia() {
  const familias = FAMILIAS_DAS_PROPOSTAS.map(
    (familia) =>
      `<label class="experimenta__desenho"><input type="radio" name="familia" value="${familia}"${familia === FAMILIA_INICIAL ? ' checked' : ''}><img src="/recursos/principal/exemplos/${EXEMPLO_DA_FAMILIA[familia]}-pequena.webp" alt="" width="240" height="203" loading="lazy" decoding="async"><span>${escapar(APRESENTACAO[familia].titulo)}</span></label>`,
  ).join('\n            ');
  const cores = CORES.map((cor) => {
    const [, croma, matiz] = rgbParaOklch(hexParaRgb(cor.hex));
    return `<label class="experimenta__cor" style="--amostra: ${cor.hex}" title="${escapar(cor.nome)}"><input type="radio" name="cor" value="${Math.round(matiz)}" data-croma="${Math.round(croma * 1000) / 1000}"${cor.nome === COR_INICIAL ? ' checked' : ''}><span class="escondido">${escapar(cor.nome)}</span></label>`;
  }).join('\n            ');
  return {
    experimentaFamiliasHtml: familias,
    experimentaCoresHtml: cores,
    // Vai na página, como o script da origem da visita (lib/origens.js)
    scriptExperimenta: `<script>\n${ler('principal/experimenta.js')}</script>`,
  };
}
