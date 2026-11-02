import QRCode from 'qrcode';
import { comPredefinicoes, dataPorExtenso, escapar, ler, preencher, profissoes } from './modelo';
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
// membro: numa clínica, o id do psicólogo para quem são os documentos (por omissão, o primeiro da equipa)
export async function paginaParaImprimir(peca, cliente, { origem, voltar, membro = '' }) {
  const { titulo: tituloPeca, tipo, pagina = 'size: A4; margin: 0;' } = PECAS[peca];
  const daClinica = comPredefinicoes(cliente.dados);
  const clinica = daClinica.tipo === 'clinica';
  const equipa = clinica ? daClinica.equipa ?? [] : [];
  const escolhido = equipa.find((pessoa) => pessoa.id === membro) ?? equipa[0];
  // Numa clínica, os documentos são do psicólogo escolhido (nome, título e cédula), com os contactos da clínica;
  // os cartões e o cartaz são da clínica
  const dados = clinica && tipo === 'documento' && escolhido ? { ...daClinica, nome: escolhido.nome, titulo: escolhido.titulo, cedula: escolhido.cedula } : daClinica;
  const profissao = profissoes()[dados.profissao] ?? profissoes().psicologia;
  const endereco = enderecoCompleto(cliente, origem);
  const online = dados.online !== 'nao';

  const valores = {
    ...dados,
    ordem: profissao.ordem,
    cor: profissao.cor,
    corClara: profissao.corClara,
    corTexto: profissao.corTexto,
    moradaTexto: dados.morada || dados.moradaProfissional || 'Consultas online',
    // Quem trata os dados dos pacientes (aviso de privacidade e registo de tratamentos): o psicólogo, ou a clínica
    responsavelTexto: clinica
      ? `${daClinica.entidade || daClinica.nome}${daClinica.nif ? `, NIF ${daClinica.nif}` : ''}`
      : `${dados.nome}, ${dados.titulo}, com a cédula profissional n.º ${dados.cedula}`,
    // A cédula nos cartões e no cartaz: numa clínica não há (as cédulas estão no site), e a linha fica escondida
    cedulaTexto: clinica ? '' : `Cédula n.º ${dados.cedula} · ${profissao.ordem}`,
    // Nos cartões e no cartaz: a morada do consultório ou, só com consultas online, a morada profissional
    moradaPapel: dados.morada || dados.moradaProfissional || '',
    // Nos cartões e no cartaz, a publicidade em saúde pede o registo na ERS ou, sem ele, o NIF (Regulamento da ERS n.º 1058/2016)
    registoTexto: dados.ers ? `Registo ERS n.º ${dados.ers}` : dados.nif ? `NIF ${dados.nif}` : '',
    hoje: dataPorExtenso(new Date().toISOString()),
    enderecoCurto: enderecoCurto(endereco),
    servicosTexto: online ? 'por exemplo, de email, de faturação e de videochamada' : 'por exemplo, de email e de faturação',
    blocoOnline: online
      ? `<h2>Consultas online</h2>\n  <p>As consultas online são feitas por videochamada. Têm limites: a ligação pode falhar, perde-se parte do que se vê numa conversa ao vivo e nenhum meio digital é totalmente seguro. Se a ligação cair, tentamos outra vez ou continuamos por telefone. Para proteger a sua privacidade, deve estar num sítio onde possa falar à vontade.</p>\n  <p>As consultas não são gravadas, nem por mim nem por si. Se alguma vez fizer sentido gravar, só com o seu acordo por escrito.</p>`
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

  // documentosRevistos: true (todos) ou a lista dos documentos já revistos, que deixam de ter o aviso "Modelo por rever"
  const revistos = JSON.parse(ler('imprimir/config.json')).documentosRevistos;
  const revisto = revistos === true || (Array.isArray(revistos) && revistos.includes(peca));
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
        (tipo === 'documento' && !revisto
          ? `<p class="aviso-revisao nao-imprimir"><strong>Modelo por rever.</strong> Este documento ainda vai ter uma última revisão. Lê com atenção e adapta-o ao teu consultório antes de o usares.</p>`
          : '') +
        // Numa clínica, escolhe-se para que psicólogo são os documentos
        (tipo === 'documento' && equipa.length > 1
          ? `<p class="aviso-revisao nao-imprimir"><strong>Para quem:</strong> ${equipa
              .map((pessoa) => (pessoa.id === escolhido.id ? `<strong>${escapar(pessoa.nome)}</strong>` : `<a href="?membro=${escapar(pessoa.id)}${voltar.startsWith('/painel/') ? `&amp;cliente=${cliente.id}` : ''}">${escapar(pessoa.nome)}</a>`))
              .join(' · ')}</p>`
          : ''),
    },
    'modelos/imprimir/pagina.html',
  );
}

// Para a app e para o painel: as peças que se podem abrir
export const listaDePecas = () => Object.entries(PECAS).map(([peca, { titulo }]) => ({ peca, titulo }));
