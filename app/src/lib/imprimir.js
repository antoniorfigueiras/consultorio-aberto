import QRCode from 'qrcode';
import { comPredefinicoes, dataPorExtenso, ler, preencher, profissoes } from './modelo';
import { enderecoCompleto, enderecoCurto } from './rede';

// Documentos, cartões e cartaz que o cliente imprime ou guarda em PDF (/meu/imprimir/[peca]). Os modelos estão em modelos/imprimir/.
const INSTRUCOES = {
  documento: 'Revê o texto e muda o que quiseres antes de imprimir: carrega no texto e escreve. As mudanças não ficam guardadas.',
  cartoes: 'Imprime em papel grosso (250 g ou mais), frente e verso, e corta pelas linhas.',
  grafica: 'Para enviar à gráfica: na janela de impressão, escolhe «Guardar como PDF» e margens «Nenhuma». O cartão tem 85 × 55 mm e 3 mm de sangria.',
  cartaz: 'Para a porta ou a sala de espera. Imprime em A4.',
};

const PECAS = {
  consentimento: { titulo: 'Consentimento informado', tipo: 'documento' },
  contrato: { titulo: 'Contrato terapêutico', tipo: 'documento' },
  'privacidade-pacientes': { titulo: 'Aviso de privacidade para os pacientes', tipo: 'documento' },
  'registo-tratamentos': { titulo: 'Registo de atividades de tratamento', tipo: 'documento' },
  cartoes: { titulo: 'Cartões de visita', tipo: 'cartoes' },
  'cartao-grafica': { titulo: 'Cartão de visita para a gráfica', tipo: 'grafica', pagina: 'size: 91mm 61mm; margin: 0;' },
  'cartaz-qr': { titulo: 'Cartaz com código QR', tipo: 'cartaz' },
};

export const pecaExiste = (peca) => Object.hasOwn(PECAS, peca);

const CARTOES_POR_FOLHA = 10;

/**
 * Página pronta a imprimir, com os dados do cliente.
 * origem: o endereço da app, para o código QR quando o cliente ainda não tem domínio. voltar: para onde leva o botão "Voltar".
 */
export async function paginaParaImprimir(peca, cliente, { origem, voltar }) {
  const { titulo: tituloPeca, tipo, pagina = 'size: A4; margin: 0;' } = PECAS[peca];
  const dados = comPredefinicoes(cliente.dados);
  const profissao = profissoes()[dados.profissao] ?? profissoes().psicologia;
  const endereco = enderecoCompleto(cliente, origem);
  const online = dados.online !== 'nao';

  const valores = {
    ...dados,
    ordem: profissao.ordem,
    cor: profissao.cor,
    corClara: profissao.corClara,
    corTexto: profissao.corTexto,
    moradaTexto: dados.morada || 'Consultas online',
    hoje: dataPorExtenso(new Date().toISOString()),
    enderecoCurto: enderecoCurto(endereco),
    servicosTexto: online ? 'por exemplo, de email, de faturação e de videochamada' : 'por exemplo, de email e de faturação',
    blocoOnline: online
      ? `<h2>Consultas online</h2>\n  <p>As consultas online são feitas por videochamada. Para proteger a sua privacidade, deve estar num sítio onde possa falar à vontade. As consultas não são gravadas, nem por mim nem por si, sem acordo das duas partes.</p>`
      : '',
    qrSvg: await QRCode.toString(endereco, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1F2A44', light: '#0000' } }),
  };
  const modelo = (ficheiro) => preencher(ler(`imprimir/${ficheiro}`), valores, `modelos/imprimir/${ficheiro}`);

  let corpo;
  if (tipo === 'cartoes') {
    const folha = (lado) => `<section class="folha folha--cartoes">${modelo(`cartao-${lado}.html`).repeat(CARTOES_POR_FOLHA)}</section>`;
    corpo = folha('frente') + folha('verso');
  } else if (tipo === 'grafica') {
    corpo = ['frente', 'verso'].map((lado) => `<section class="cartao-grafica cartao-grafica--${lado}">${modelo(`cartao-${lado}.html`)}</section>`).join('\n');
  } else {
    corpo = modelo(`${peca}.html`);
  }

  const revistos = JSON.parse(ler('imprimir/config.json')).documentosRevistos;
  return preencher(
    ler('imprimir/pagina.html'),
    {
      ...valores,
      tituloPeca,
      tipo,
      paginaCss: pagina,
      instrucoes: INSTRUCOES[tipo],
      voltar,
      corpo,
      editavel: tipo === 'documento' ? ' contenteditable="true" spellcheck="true"' : '',
      avisoHtml:
        tipo === 'documento' && !revistos
          ? `<p class="aviso-revisao nao-imprimir"><strong>Modelo por rever.</strong> Este documento ainda não foi revisto por um jurista. Lê com atenção e adapta-o ao teu consultório antes de o usares.</p>`
          : '',
    },
    'modelos/imprimir/pagina.html',
  );
}

// Para a app e para o painel: as peças que se podem abrir
export const listaDePecas = () => Object.entries(PECAS).map(([peca, { titulo }]) => ({ peca, titulo }));
