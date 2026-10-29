import { CORES, ESTILOS } from './aspeto';
import { escapar, ler } from './modelo';

// A secção "Experimenta" da página principal (modelos/principal/index.html): quem visita escreve o nome, escolhe o estilo
// e a cor, e vê o site a sério a mudar num telemóvel (modelos/principal/experimenta.js). Os estilos e as cores são os do
// /comecar (lib/aspeto.js). O site começa no estilo "Fotografia", com as fotografias do consultório do site de exemplo.
const ESTILO_INICIAL = 'fotografia';
const COR_INICIAL = 'violeta';

export function valoresDaExperiencia() {
  const estilos = ESTILOS.map(
    (estilo) =>
      `<label class="experimenta__ficha"><input type="radio" name="estilo" value="${estilo.valor}"${estilo.valor === ESTILO_INICIAL ? ' checked' : ''}>${escapar(estilo.nome)}</label>`,
  ).join('\n            ');
  const cores = CORES.map(
    (cor) =>
      `<label class="experimenta__cor" style="--amostra: ${cor.cor}" title="${escapar(cor.nome)}"><input type="radio" name="cor" value="${cor.valor}"${cor.valor === COR_INICIAL ? ' checked' : ''}><span class="escondido">${escapar(cor.nome)}</span></label>`,
  ).join('\n            ');
  return {
    experimentaEstilosHtml: estilos,
    experimentaCoresHtml: cores,
    // Vai na página, como o script da origem da visita (lib/origens.js)
    scriptExperimenta: `<script>\n${ler('principal/experimenta.js')}</script>`,
  };
}
