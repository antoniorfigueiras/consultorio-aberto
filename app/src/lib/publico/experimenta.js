import { escapar, ler, preLancamento } from '../sites/modelo';
import { APRESENTACAO, propostasPara } from '../sites/identidade/propostas.js';
import { desenhoDasPecas } from '../sites/pecas.js';

// A secção "Experimenta" da página principal (modelos/principal/index.html): quem visita escreve o nome e vê-o virar
// site em três propostas feitas para si, como as do /comecar (identidade/propostas.js): cada uma noutra família,
// com a miniatura do site nessa família (e, enquanto chega, o monograma das iniciais no estilo e nas cores dela).
// Escolhe uma e vê o site a sério a mudar num telemóvel
// (modelos/principal/experimenta.js); "Outras três" passa à ronda seguinte. O mesmo nome dá sempre as mesmas propostas.
// O monograma desenha-se aqui, no servidor (a página principal não leva o motor dos sites): as propostas pedem-se a
// /api/experimenta enquanto se escreve.
export const NOME_DO_EXEMPLO = 'Inês Exemplo';
const MAXIMO_DE_RONDAS = 50;

// A semente das propostas: tirada do nome, para o mesmo nome dar sempre as mesmas (só letras, algarismos e hífenes, até
// 40, como pede normalizarIdentidade)
const sementeDo = (nome) =>
  `e-${
    nome
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || 'nome'
  }`;

/**
 * As três propostas de um nome, já em HTML (os cartões da secção): cada uma com a miniatura do site (o primeiro ecrã,
 * que o script da secção põe num quadro pequeno; até lá, o monograma das iniciais nas cores e no estilo da família), o
 * nome da família e as três palavras, e a identidade (em data-identidade) para a pré-visualização e para o /comecar.
 * A miniatura fica fora do botão (um quadro não pode ir dentro de um botão), mas o botão cobre o cartão inteiro.
 * escolhida: a que fica marcada (por omissão, a primeira).
 */
export function propostasDaExperiencia(nomeEscrito = '', ronda = 0, escolhida = 0) {
  const nome = String(nomeEscrito).replace(/\s+/g, ' ').trim().slice(0, 80) || NOME_DO_EXEMPLO;
  const volta = Math.min(MAXIMO_DE_RONDAS, Math.max(0, Math.floor(Number(ronda) || 0)));
  // Com as fotografias do consultório do site de exemplo, a abertura é a sala (como a pré-visualização da secção).
  // Antes de abrir, só para psicólogos (pesquisa/17): as famílias da psicologia entram, como no /comecar
  // O exemplo com que a secção abre fica nos tons frios, que se destacam do verde da página; um nome escrito, com os seus
  const gosto = nome === NOME_DO_EXEMPLO ? { cores: 'frias' } : {};
  const propostas = propostasPara({ semente: sementeDo(nome), gosto, inicio: 'sala', ronda: volta, profissoes: preLancamento() ? ['psicologia'] : [] });
  return propostas
    .map((identidade, i) => {
      const { cores, monogramaGrande } = desenhoDasPecas({ dados: { nome, tipo: 'individual', identidade } });
      const apresentacao = APRESENTACAO[identidade.familia];
      return `<div class="experimenta__cartao" style="--p-fundo:${cores.fundo};--p-linha:${cores.linha}"><span class="experimenta__miniatura" aria-hidden="true" inert><span class="experimenta__monograma">${monogramaGrande}</span></span><button type="button" class="experimenta__proposta" aria-pressed="${i === escolhida}" data-identidade="${escapar(JSON.stringify(identidade))}"><span class="experimenta__familia"><strong>${escapar(apresentacao.titulo)}</strong><span>${escapar(apresentacao.palavras.join(' · '))}</span></span></button></div>`;
    })
    .join('');
}

export function valoresDaExperiencia() {
  return {
    // As do nome do exemplo, para a secção abrir já com elas (enquanto não se escreve um nome)
    experimentaPropostasHtml: propostasDaExperiencia(NOME_DO_EXEMPLO),
    // Vai na página, como o script da origem da visita (lib/numeros/origens.js)
    scriptExperimenta: `<script>\n${ler('principal/experimenta.js')}</script>`,
  };
}
