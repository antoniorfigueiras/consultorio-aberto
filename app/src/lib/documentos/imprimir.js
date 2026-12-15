import QRCode from 'qrcode';
import { comPredefinicoes, dataPorExtenso, escapar, ler, preencher, profissoes } from '../sites/modelo';
import { comMaiuscula, daProfissao } from '../pedido/profissao';
import { enderecoCompleto, enderecoCurto } from '../publico/rede';
import { desenhoParaPapel } from '../sites/pecas';

// Documentos, cartões e cartaz que o cliente imprime ou guarda em PDF (/meu/imprimir/[peca]). Os modelos estão em modelos/imprimir/.
// Nos documentos, a frase depende de quem edita (edicao): o cliente na app (as mudanças guardam-se), quem usa a
// ferramenta grátis (não se guardam: é a diferença para quem tem o serviço) ou tu, no painel (só para ver)
const INSTRUCOES_DOS_DOCUMENTOS = {
  app: 'Muda o que quiseres antes de imprimir: carrega no texto e escreve, ou usa a barra. As tuas mudanças ficam guardadas na tua app.',
  gratis:
    'Muda o que quiseres antes de imprimir. Na versão grátis, as mudanças não ficam guardadas: imprime ou guarda em PDF antes de sair. Com o Consultório Aberto, ficam guardadas na tua app.',
  painel: 'Estás a ver o documento do cliente, com as mudanças que ele guardou. O que mudares aqui não fica guardado.',
};

// A barra de formatação dos documentos (o script é modelos/imprimir/editor.js). Na app, data-guardar diz onde se guardam
// as mudanças; data-editado diz que já há uma versão guardada (e o "Repor o texto original" aparece logo).
function barraDeFormatacao({ peca, edicao, membro, guardado }) {
  const icone = (caminho) =>
    `<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="${caminho}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const botao = (comando, rotulo, conteudo, valor = '') =>
    `<button type="button" class="editor__botao" data-comando="${comando}"${valor ? ` data-valor="${valor}"` : ''} aria-label="${rotulo}" title="${rotulo}"${['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList'].includes(comando) ? ' aria-pressed="false"' : ''}>${conteudo}</button>`;
  const guardar = edicao === 'app' ? ` data-guardar="/api/meu/documentos/${peca}" data-membro="${escapar(membro)}"` : '';
  return `<div class="editor nao-imprimir" role="toolbar" aria-label="Formatar o texto" data-editor${guardar}${guardado ? ' data-editado' : ''}>
  <div class="editor__grupo">${botao('bold', 'Negrito (Ctrl+B)', '<strong>N</strong>')}${botao('italic', 'Itálico (Ctrl+I)', '<em>I</em>')}${botao('underline', 'Sublinhado (Ctrl+U)', '<u>S</u>')}</div>
  <div class="editor__grupo">${botao('formatBlock', 'Título', 'Título', 'h2')}${botao('formatBlock', 'Texto normal', 'Texto', 'p')}</div>
  <div class="editor__grupo">${botao('insertUnorderedList', 'Lista', icone('M8 5h9M8 10h9M8 15h9M3.5 5h.01M3.5 10h.01M3.5 15h.01'))}${botao('insertOrderedList', 'Lista numerada', icone('M9 5h8M9 10h8M9 15h8M3 4.5l1.5-1v4M3 9.5h2l-2 3h2M3 14h2v3H3'))}</div>
  <div class="editor__grupo">${botao('undo', 'Desfazer (Ctrl+Z)', icone('M7.5 6 4 9.5 7.5 13M4.5 9.5H12a4 4 0 0 1 0 8h-1'))}${botao('redo', 'Refazer (Ctrl+Y)', icone('M12.5 6 16 9.5 12.5 13M15.5 9.5H8a4 4 0 0 0 0 8h1'))}</div>
  <button type="button" class="editor__repor" data-repor hidden>Repor o texto original</button>
  <span class="editor__estado" role="status" aria-live="polite"></span>
</div>`;
}

const INSTRUCOES = {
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

// O endereço do site parte depois da barra; o que vem a seguir, se for curto, fica inteiro na linha de baixo (senão,
// o browser preferia partir num hífen do nome: "marta-papel-" e "silva")
function enderecoParaPartir(endereco) {
  const [dominio, ...resto] = endereco.split('/');
  const caminho = resto.join('/');
  if (!caminho) return escapar(dominio);
  return `${escapar(dominio)}/<wbr>${caminho.length <= 24 ? `<span class="sem-partir">${escapar(caminho)}</span>` : escapar(caminho)}`;
}

// A decoração de cada família nos cartões e no cartaz, como no site (lib/sites/pecas.js, desenhoParaPapel): na
// Editorial, o monograma gigante em contorno nos cartões (no cartaz, só o filete duplo de uma capa); no Atelier, a forma orgânica e a onda; no Mosaico, os azulejos; a
// Essencial fica limpa, com o monograma no quadrado
function decoracoes({ familia, monograma, padroes }) {
  const contorno = `<div class="contorno">${monograma}</div>`;
  return {
    editorial: { frente: contorno, verso: contorno, cartaz: '' },
    atelier: { frente: padroes.forma, verso: padroes.onda, cartaz: padroes.forma + padroes.onda },
    mosaico: { frente: padroes.coluna, verso: '', cartaz: padroes.faixa },
    essencial: { frente: '', verso: '', cartaz: '' },
    // O Caderno, por agora, limpo como a Essencial, com o monograma no post-it (as peças com o desenho de cada família
    // seguem os primeiros ecrãs novos mais tarde: pesquisa/maquetes-familias/caderno.md, "No motor")
    caderno: { frente: '', verso: '', cartaz: '' },
    // A Sala também, com o monograma na placa de latão (pesquisa/maquetes-familias/sala.md, "No motor")
    sala: { frente: '', verso: '', cartaz: '' },
  }[familia];
}

// Os documentos (não os cartões nem o cartaz) editam-se com a barra, e na app guardam-se (lib/documentos/documentos.js)
export const pecaEditavel = (peca) => pecaExiste(peca) && PECAS[peca].tipo === 'documento';

// Numa clínica, o profissional para quem são os documentos (por omissão, o primeiro da equipa); fora delas, ''
export function membroDosDocumentos(cliente, membro) {
  const equipa = cliente.dados.tipo === 'clinica' ? cliente.dados.equipa ?? [] : [];
  return equipa.some((pessoa) => pessoa.id === membro) ? String(membro) : equipa[0]?.id ?? '';
}

const CARTOES_POR_FOLHA = 10;

/**
 * Página pronta a imprimir, com os dados do cliente.
 * origem: o endereço da app, para o código QR quando o cliente ainda não tem domínio. voltar: para onde leva o botão "Voltar".
 * edicao: quem edita os documentos (app, gratis ou painel: INSTRUCOES_DOS_DOCUMENTOS); na app, as mudanças guardam-se.
 * guardado: o HTML da versão que o cliente guardou (lib/documentos/documentos.js), no lugar do modelo.
 */
// membro: numa clínica, o id do profissional para quem são os documentos (por omissão, o primeiro da equipa)
export async function paginaParaImprimir(peca, cliente, { origem, voltar, membro = '', edicao = 'painel', guardado = null }) {
  const { titulo: tituloPeca, tipo, pagina = 'size: A4; margin: 0;' } = PECAS[peca];
  const daClinica = comPredefinicoes(cliente.dados);
  const clinica = daClinica.tipo === 'clinica';
  const equipa = clinica ? daClinica.equipa ?? [] : [];
  const escolhido = equipa.find((pessoa) => pessoa.id === membro) ?? equipa[0];
  // Numa clínica, os documentos são do profissional escolhido (nome, título, cédula e profissão), com os contactos da
  // clínica; os cartões e o cartaz são da clínica
  const dados =
    clinica && tipo === 'documento' && escolhido
      ? { ...daClinica, nome: escolhido.nome, titulo: escolhido.titulo, cedula: escolhido.cedula, profissao: escolhido.profissao || daClinica.profissao }
      : daClinica;
  const profissao = profissoes()[dados.profissao] ?? profissoes().psicologia;
  // "consulta" ou "sessão", "psicólogo" ou "fisioterapeuta", nos documentos
  const { profissional, sessao, sessoes } = daProfissao(dados.profissao);
  const consultas = sessoes.toLowerCase();
  const endereco = enderecoCompleto(cliente, origem);
  const online = dados.online !== 'nao';

  // Os cartões e o cartaz têm o desenho do site (a família, as cores, as letras e o monograma); os documentos, não
  const desenho = tipo === 'documento' ? null : desenhoParaPapel(cliente);
  const decoracao = desenho ? decoracoes(desenho) : null;

  // A identificação nos cartões e no cartaz. A cédula: numa clínica não há (as cédulas estão no site), e a linha fica
  // escondida. O registo: a publicidade em saúde pede o registo na ERS ou, sem ele, o NIF (Regulamento da ERS
  // n.º 1058/2016). A morada: a do consultório ou, só com consultas online, a morada profissional.
  // Os sítios que não podem partir: o «n.º» fica colado ao número e o código postal fica inteiro (o hífen com um
  // separador invisível de cada lado) e colado à localidade.
  const colado = (texto) =>
    texto
      .replace(/n\.º /g, 'n.º ')
      .replace(/(\d{4})-(\d{3}) /, '$1⁠-⁠$2 ')
      .replace(/^NIF /, 'NIF ');
  const cedulaTexto = clinica ? '' : colado(`Cédula n.º ${dados.cedula} · ${profissao.ordem}`);
  const registoTexto = colado(dados.ers ? `Registo ERS n.º ${dados.ers}` : dados.nif ? `NIF ${dados.nif}` : '');
  const moradaPapel = colado(dados.morada || dados.moradaProfissional || '');

  const valores = {
    ...dados,
    ordem: profissao.ordem,
    // A identificação nos documentos: membro da Ordem ou, na terapia da fala, a cédula emitida pela ACSS
    membroTexto:
      profissao.regulador === 'acss'
        ? `com a cédula profissional n.º ${dados.cedula}, emitida pela ${profissao.ordem}`
        : `membro da ${profissao.ordem} com a cédula profissional n.º ${dados.cedula}`,
    consulta: sessao,
    consultas,
    Consultas: sessoes,
    outroProfissional: `outro ${profissional.masculino}`,
    cor: profissao.cor,
    corClara: profissao.corClara,
    corTexto: profissao.corTexto,
    moradaTexto: dados.morada || dados.moradaProfissional || 'Consultas online',
    // O local das assinaturas ("Leiria, ___ de ___ de ___"): a cidade do consultório ou, sem ela, uma linha para escrever
    localDaAssinatura: dados.cidade ? escapar(dados.cidade) : '<span class="linha linha--local"></span>',
    // Quem trata os dados dos pacientes (aviso de privacidade e registo de tratamentos): o psicólogo, ou a clínica
    responsavelTexto: clinica
      ? `${daClinica.entidade || daClinica.nome}${daClinica.nif ? `, NIF ${daClinica.nif}` : ''}`
      : `${dados.nome}, ${dados.titulo}, com a cédula profissional n.º ${dados.cedula}`,
    cedulaTexto,
    moradaPapel,
    registoTexto,
    // No cartaz, os três num só parágrafo seguido: com os 30 pontos que a ERS pede, em linhas separadas ficavam linhas
    // meio vazias e a identificação pesava tanto como o resto
    identificacaoDoCartaz: [cedulaTexto, registoTexto, moradaPapel].filter(Boolean).join(' · '),
    hoje: dataPorExtenso(new Date().toISOString()),
    enderecoCurto: enderecoCurto(endereco),
    servicosTexto: online ? 'por exemplo, de email, de faturação e de videochamada' : 'por exemplo, de email e de faturação',
    qrSvg: await QRCode.toString(endereco, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#1F2A44', light: '#0000' } }),
    // Numa linha que não chega, o email parte antes do @ e o endereço depois da barra (não a meio de uma palavra)
    emailParaPartir: escapar(dados.email ?? '').replace('@', '<wbr>@'),
    enderecoParaPartir: enderecoParaPartir(enderecoCurto(endereco)),
    monogramaSvg: desenho?.monograma ?? '',
    decoracaoDaFrente: decoracao?.frente ?? '',
    decoracaoDoVerso: decoracao?.verso ?? '',
    decoracaoDoCartaz: decoracao?.cartaz ?? '',
  };
  // Os textos de cada profissão nos documentos (o acompanhamento, o sigilo, a conservação, os menores), em
  // modelos/site/profissoes.json; podem usar os outros campos, como {{duracao}}
  for (const [chave, texto] of Object.entries(profissao.documentos ?? {})) valores[chave] = preencher(texto, valores, `documentos.${chave} de ${dados.profissao}`);
  valores.Acompanhamento = comMaiuscula(valores.acompanhamento ?? '');
  // A secção das consultas online (o texto de cada profissão), só para quem as dá
  valores.blocoOnline = online ? valores.onlineHtml ?? '' : '';
  const modelo = (ficheiro) => preencher(ler(`imprimir/${ficheiro}`), valores, `modelos/imprimir/${ficheiro}`);

  let corpo;
  if (tipo === 'cartoes') {
    const folha = (lado) => `<section class="folha folha--cartoes">${modelo(`cartao-${lado}.html`).repeat(CARTOES_POR_FOLHA)}</section>`;
    corpo = folha('frente') + folha('verso');
  } else if (tipo === 'grafica') {
    corpo = ['frente', 'verso'].map((lado) => `<section class="cartao-grafica cartao-grafica--${lado}">${modelo(`cartao-${lado}.html`)}</section>`).join('\n');
  } else {
    corpo = guardado ?? modelo(`${peca}.html`);
  }

  // documentosRevistos: para cada profissão, true (todos) ou a lista dos documentos já revistos, que deixam de ter o
  // aviso "Modelo por rever"
  const revistos = JSON.parse(ler('imprimir/config.json')).documentosRevistos?.[dados.profissao] ?? [];
  const revisto = revistos === true || (Array.isArray(revistos) && revistos.includes(peca));
  return preencher(
    ler('imprimir/pagina.html'),
    {
      ...valores,
      tituloPeca,
      tipo,
      // Nos documentos, as cores da profissão; nos cartões e no cartaz, as do site (e as letras dele)
      estiloDoHtml: desenho ? '' : ` style="--acento: ${valores.cor}; --acento-claro: ${valores.corClara}; --acento-texto: ${valores.corTexto};"`,
      estiloDoDesenho: desenho ? `<style>${desenho.css}</style>` : '',
      classeDoDesenho: desenho ? ` desenho desenho--${desenho.familia}` : '',
      paginaCss: pagina,
      instrucoes: tipo === 'documento' ? INSTRUCOES_DOS_DOCUMENTOS[edicao] : INSTRUCOES[tipo],
      voltar,
      corpo,
      editavel: tipo === 'documento' ? ' contenteditable="true" spellcheck="true"' : '',
      // A barra de formatação e o script dela, só nos documentos
      editorHtml: tipo === 'documento' ? barraDeFormatacao({ peca, edicao, membro: clinica && escolhido ? escolhido.id : '', guardado: Boolean(guardado) }) : '',
      scriptEditor: tipo === 'documento' ? `<script>\n${ler('imprimir/editor.js')}</script>` : '',
      // Os cartões e o cartaz, no ecrã, como vão sair no papel (encolhidos para caber)
      scriptEscala: tipo === 'documento' ? '' : `<script>\n${ler('imprimir/escala.js')}</script>`,
      avisoHtml:
        (tipo === 'documento' && !revisto
          ? `<p class="aviso-revisao nao-imprimir"><strong>Modelo por rever.</strong> Este documento ainda vai ter uma última revisão. Lê com atenção e adapta-o ao teu consultório antes de o usares.</p>`
          : '') +
        // Numa clínica, escolhe-se para que profissional são os documentos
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
export const listaDePecas = () => Object.entries(PECAS).map(([peca, { titulo, tipo }]) => ({ peca, titulo, tipo }));
