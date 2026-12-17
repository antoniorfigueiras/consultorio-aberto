// Campos do questionário e do editor do painel. Este ficheiro também corre no browser: não pode importar módulos do Node.
// Os textos livres (verificar: true) passam pelo verificador (lib/textos/verificador.js): as palavras que os códigos das profissões
// não deixam usar (prometer resultados, cura, comparações, autoelogios) não vão para o site.
import { verificarTexto } from '../textos/verificador';

export const CAMPOS = {
  tipo: {
    rotulo: 'Tipo de site',
    opcoes: [
      { valor: 'individual', nome: 'Um profissional' },
      { valor: 'clinica', nome: 'Uma clínica, com equipa' },
    ],
    ajuda: 'Numa clínica, a cédula é de cada pessoa da equipa (mais abaixo), e o site fala no plural.',
  },
  entidade: { rotulo: 'Denominação social (clínicas)', max: 120, ajuda: 'O nome da empresa, por exemplo Mente Serena, Lda. Aparece no fundo do site e no aviso de privacidade.' },
  licenca: {
    rotulo: 'Licença de funcionamento',
    max: 40,
    ajuda: 'Das clínicas e, na fisioterapia e na terapia da fala, de quem tem espaço próprio (Portaria 88/2024/1). Aparece no fundo do site.',
  },
  nome: { rotulo: 'Nome profissional', obrigatorio: true, max: 80, ajuda: 'Como queres aparecer no site. Por exemplo, Joana Silva.', autocomplete: 'name' },
  titulo: { rotulo: 'Título', obrigatorio: true, max: 80, ajuda: 'Por exemplo, Psicóloga clínica, Nutricionista ou Fisioterapeuta.' },
  cedula: { rotulo: 'Número da cédula profissional', obrigatorio: true, max: 20 },
  // A lei pede-os no site (ver pesquisa/06-revisao-juridica.md): sem eles, o painel avisa ao publicar
  ers: {
    rotulo: 'Número de registo na ERS',
    max: 20,
    ajuda: 'Está na certidão de registo da Entidade Reguladora da Saúde (por exemplo, E123456). A lei obriga a mostrá-lo no site.',
  },
  nif: { rotulo: 'NIF', max: 20, tipo: 'nif', ajuda: 'Aparece no fundo do site, como a lei pede. Serve também para as faturas.' },
  email: { rotulo: 'Email', obrigatorio: true, max: 120, tipo: 'email', autocomplete: 'email' },
  telefone: { rotulo: 'Telefone', obrigatorio: true, max: 30, tipo: 'tel', autocomplete: 'tel' },
  whatsapp: { rotulo: 'WhatsApp', max: 30, tipo: 'tel', ajuda: 'Deixa em branco se for o mesmo número do telefone.' },
  consultasOnde: { rotulo: 'Onde dás consultas', obrigatorio: true, max: 160, ajuda: 'Por exemplo, Presenciais em Braga e online por videochamada.' },
  online: {
    rotulo: 'Dás consultas online?',
    obrigatorio: true,
    opcoes: [
      { valor: 'sim', nome: 'Sim' },
      { valor: 'nao', nome: 'Não' },
    ],
    ajuda: 'Se sim, o site explica aos pacientes como funcionam.',
  },
  linguas: {
    rotulo: 'Línguas das consultas',
    escolhas: ['Português', 'Inglês', 'Espanhol', 'Francês', 'Alemão', 'Italiano', 'Língua Gestual Portuguesa'],
    ajuda: 'O site e o diretório mostram as outras línguas além do português, com uma frase em cada uma.',
  },
  horario: { rotulo: 'Horário', lista: true, ajuda: 'Uma linha por período. Por exemplo, Segunda a sexta, das 9h às 20h.' },
  desmarcacao: { rotulo: 'Regra para desmarcar', max: 160, ajuda: 'Aparece nas perguntas frequentes, onde a podes tirar ou mudar de lugar. Por exemplo, Avise com pelo menos 24 horas de antecedência.' },
  morada: { rotulo: 'Morada do consultório', max: 200, ajuda: 'Deixa em branco se só dás consultas online.' },
  moradaProfissional: {
    rotulo: 'Morada profissional',
    max: 200,
    ajuda: 'Só para quem dá consultas apenas online: a lei pede a morada onde está estabelecido (pode ser a do registo na ERS). Fica só no fundo do site, não nos contactos.',
  },
  mapa: { rotulo: 'Link do Google Maps', max: 500, tipo: 'url', ajuda: 'Opcional. No Google Maps, carrega em Partilhar e copia o link.' },
  // O caminho até à consulta (lib/sites/familias/*.js): o primeiro aparece com as fotografias do espaço, o segundo no lugar
  // dos 3 passos online iguais em todos os sites
  comoChegar: {
    rotulo: 'Como chegar ao consultório',
    paragrafos: true,
    maxParagrafos: 3,
    maxParagrafo: 500,
    verificar: true,
    ajuda: 'O andar, se há elevador, onde estacionar, os transportes mais perto. Aparece com as fotografias do espaço. Até 3 parágrafos, separados por uma linha em branco.',
  },
  comoOnline: {
    rotulo: 'Como são as consultas online',
    paragrafos: true,
    maxParagrafos: 3,
    maxParagrafo: 500,
    verificar: true,
    ajuda: 'A plataforma, como chega o link, o que a pessoa precisa de ter (um sítio calmo, auscultadores). Em branco, o site mostra três passos simples. Até 3 parágrafos.',
  },
  duracao: { rotulo: 'Duração da consulta', obrigatorio: true, max: 40, ajuda: 'Por exemplo, 50 minutos.' },
  preco: { rotulo: 'Preço da consulta', obrigatorio: true, max: 40, ajuda: 'Por exemplo, 55 €.' },
  marcacaoOnline: {
    rotulo: 'Link de marcação online',
    max: 500,
    tipo: 'url',
    ajuda: 'Se já usas uma agenda online (Doctoralia, Calendly…). O botão principal do site passa a «Marcar online».',
  },
  pedidoGuiado: {
    rotulo: 'Pedido de marcação em 3 toques',
    opcoes: [
      { valor: 'sim', nome: 'Sim' },
      { valor: 'nao', nome: 'Não: o botão abre logo o WhatsApp' },
    ],
    ajuda:
      'Antes de abrir o WhatsApp, o site pergunta a quem marca se é a primeira consulta, para quem é, onde e a que horas dá jeito, e escreve a mensagem por ele. Recebes logo o que precisas para marcar.',
  },
  frase: { rotulo: 'Frase de abertura', obrigatorio: true, max: 120, verificar: true, ajuda: 'O que fazes, para quem e onde. Por exemplo, Psicologia clínica para adultos, em Braga e online.' },
  apresentacao: { rotulo: 'Apresentação curta', obrigatorio: true, max: 300, multilinha: true, verificar: true, ajuda: 'Duas frases que aparecem logo no início do site.' },
  paraQuem: { rotulo: 'Para quem são as consultas', lista: true, ajuda: 'Um grupo por linha. Por exemplo, Adultos a partir dos 18 anos.' },
  areas: { rotulo: 'Áreas de intervenção', obrigatorio: true, lista: true, ajuda: 'Uma por linha. Por exemplo, Ansiedade.' },
  comoTrabalho: {
    rotulo: 'Como trabalhas',
    paragrafos: true,
    verificar: true,
    ajuda: 'A tua abordagem, em palavras simples. Separa os parágrafos com uma linha em branco. Escreve «especialista» ou «psicoterapia» só se tiveres o título de especialidade atribuído pela tua Ordem.',
  },
  primeiraConsulta: { rotulo: 'Como é a primeira consulta', max: 500, multilinha: true, verificar: true, ajuda: 'Em branco, fica o texto de sempre (o que está em cinzento), nas perguntas frequentes. Contada por ti, ganha uma secção só dela.' },
  sobre: { rotulo: 'Sobre ti', obrigatorio: true, paragrafos: true, verificar: true, ajuda: 'Quem és e como são as consultas. Separa os parágrafos com uma linha em branco.' },
  // A secção "Quando não sou a pessoa certa" (lib/sites/familias/*.js), uma linha cada
  naoAcompanho: {
    rotulo: 'Quando não és a pessoa certa',
    lista: true,
    maxItens: 6,
    maxItem: 160,
    verificar: true,
    ajuda: 'Uma situação por linha, e o que a pessoa pode fazer. Por exemplo, Crianças com menos de 12 anos: indico colegas que as acompanham. Ajuda quem procura a chegar ao sítio certo.',
  },
  // Aparece ao lado do "Sobre", uma linha cada (lib/sites/familias/*.js)
  // O ano em que começou a dar consultas: aparece com a formação, e assim não fica desatualizado (lib/sites/contexto.js)
  desde: { rotulo: 'Dás consultas desde que ano', max: 4, tipo: 'ano', ajuda: 'Por exemplo, 2018. Aparece junto à formação.' },
  formacao: {
    rotulo: 'Formação',
    lista: true,
    maxItens: 6,
    maxItem: 80,
    verificar: true,
    ajuda: 'Uma por linha: os graus, as formações e a Ordem. Por exemplo, Mestrado em Psicologia Clínica. Escreve «especialista» só se tiveres o título de especialidade atribuído pela tua Ordem.',
  },
  vagas: {
    rotulo: 'Vagas',
    obrigatorio: true,
    opcoes: [
      { valor: 'sim', nome: 'Aceito novos pacientes' },
      { valor: 'poucas', nome: 'Poucas vagas' },
      { valor: 'nao', nome: 'Sem vagas' },
      { valor: 'oculto', nome: 'Não mostrar' },
    ],
    ajuda: 'O cliente também muda isto na app O meu consultório. Com «Não mostrar», o site não diz nada sobre as vagas e a app não pergunta por elas.',
  },
  rede: {
    rotulo: 'Rede de colegas',
    obrigatorio: true,
    opcoes: [
      { valor: 'nao', nome: 'Não faz parte' },
      { valor: 'sim', nome: 'Faz parte' },
    ],
    ajuda: 'Só com o acordo do cliente.',
  },
  diretorio: {
    rotulo: 'Diretório',
    obrigatorio: true,
    opcoes: [
      { valor: 'sim', nome: 'Aparece no diretório' },
      { valor: 'nao', nome: 'Não aparece' },
    ],
    ajuda: 'O diretório da profissão (/psicologos, /nutricionistas, /fisioterapeutas ou /terapeutas-da-fala), onde os pacientes procuram por cidade e por área. Só aparecem sites publicados. O cliente também muda isto na app.',
  },
  cidade: { rotulo: 'Cidade', max: 60, ajuda: 'Serve para sugerir colegas da mesma zona e para o diretório.' },
  dominio: { rotulo: 'Domínio do site', max: 120, tipo: 'dominio', ajuda: 'Por exemplo, joanasilva.pt. Deixa em branco enquanto não houver.' },
  notaContacto: { rotulo: 'Nota junto aos contactos', max: 160, verificar: true, ajuda: 'Só aparece se a escreveres. Por exemplo, em quanto tempo respondes às mensagens. Escreve só o que consegues cumprir.' },
  prazoContactos: { rotulo: 'Prazo para apagar contactos sem consulta', max: 40, ajuda: 'Aparece no aviso de privacidade. Por exemplo, 6 meses.' },
  precoLancamento: {
    rotulo: 'Preço de lançamento',
    opcoes: [
      { valor: 'nao', nome: 'Não' },
      { valor: 'sim', nome: 'Sim, estava na lista de lançamento' },
    ],
    ajuda: 'Fica sozinho em "Sim" quando o pedido chega com o email de uma inscrição confirmada na lista. Muda aqui se a pessoa usou outro email.',
  },
  piloto: {
    rotulo: 'Piloto',
    opcoes: [
      { valor: 'nao', nome: 'Não' },
      { valor: 'sim', nome: 'Sim, entrou por um convite do piloto' },
    ],
    ajuda: 'Fica sozinho em "Sim" quando o pedido chega por um convite do piloto, e o pedido fica logo como fundador, com o preço de fundador (em "Mais"). Paga como os outros, depois de aprovar o site.',
  },
};

export const GRUPOS_PEDIDO = [
  { titulo: 'Sobre ti', campos: ['tipo', 'nome', 'titulo', 'cedula', 'ers', 'nif', 'entidade', 'licenca', 'email', 'telefone', 'whatsapp'] },
  // servicos: o grupo onde os editores põem a lista dos serviços (componentes/editar/EditarServicos.js), que leva a duração e o
  // preço da consulta principal (lib/pedido/servicos.js)
  {
    titulo: 'As tuas consultas',
    campos: ['consultasOnde', 'online', 'comoOnline', 'linguas', 'morada', 'moradaProfissional', 'mapa', 'comoChegar', 'horario', 'marcacaoOnline', 'pedidoGuiado', 'desmarcacao'],
    servicos: true,
  },
  // perguntas: o grupo onde os editores põem as perguntas frequentes próprias (componentes/editar/EditarPerguntas.js)
  { titulo: 'O teu trabalho', campos: ['frase', 'apresentacao', 'paraQuem', 'areas', 'comoTrabalho', 'primeiraConsulta', 'sobre', 'desde', 'formacao', 'naoAcompanho'], perguntas: true },
];

export const GRUPOS_EDITOR = [
  ...GRUPOS_PEDIDO,
  { titulo: 'Vagas, rede e diretório', campos: ['vagas', 'rede', 'diretorio', 'cidade'] },
  { titulo: 'Outros', campos: ['dominio', 'notaContacto', 'prazoContactos', 'precoLancamento', 'piloto'] },
];

// O que o cliente muda sozinho na app "O meu consultório" (/meu/site). Ficam de fora o nome, o título, a cédula, o registo
// na ERS e o NIF, que identificam o profissional e passam sempre por ti, e o domínio e o prazo do aviso de privacidade.
export const GRUPOS_CLIENTE = [
  { titulo: 'Contactos', campos: ['telefone', 'whatsapp', 'email'] },
  {
    titulo: 'As tuas consultas',
    campos: ['consultasOnde', 'online', 'comoOnline', 'linguas', 'cidade', 'morada', 'moradaProfissional', 'mapa', 'comoChegar', 'horario', 'marcacaoOnline', 'pedidoGuiado', 'desmarcacao'],
    servicos: true,
  },
  { titulo: 'O teu trabalho', campos: ['frase', 'apresentacao', 'paraQuem', 'areas', 'comoTrabalho', 'primeiraConsulta', 'sobre', 'desde', 'formacao', 'naoAcompanho', 'notaContacto'], perguntas: true },
];

export const NOMES_CLIENTE = GRUPOS_CLIENTE.flatMap((grupo) => grupo.campos);

// Os textos que o site mostra mesmo em branco (com o texto de sempre) e que se podem tirar do site, no editor
// (dados.textosOcultos): o da primeira consulta
export const TEXTOS_OCULTAVEIS = ['primeiraConsulta'];

/** Junta aos textos tirados o que o editor envia ({ primeiraConsulta: true }); devolve a lista nova */
export function textosOcultosDepois(atuais = [], mudanca = {}) {
  const lista = new Set((Array.isArray(atuais) ? atuais : []).filter((nome) => TEXTOS_OCULTAVEIS.includes(nome)));
  if (mudanca && typeof mudanca === 'object' && !Array.isArray(mudanca)) {
    for (const nome of TEXTOS_OCULTAVEIS) {
      if (mudanca[nome] === true) lista.add(nome);
      if (mudanca[nome] === false) lista.delete(nome);
    }
  }
  return TEXTOS_OCULTAVEIS.filter((nome) => lista.has(nome));
}

export const PREDEFINICOES = {
  profissao: 'psicologia',
  online: 'sim',
  vagas: 'sim',
  rede: 'nao',
  pedidoGuiado: 'sim',
  desmarcacao: 'Avise com pelo menos 24 horas de antecedência, por mensagem ou por telefone.',
  primeiraConsulta: 'Na primeira consulta conversamos sobre o que o traz cá e sobre o que espera do acompanhamento. No fim, combinamos juntos os próximos passos.',
  prazoContactos: '6 meses',
};

// Listas e parágrafos chegam como texto (uma área por linha, parágrafos separados por linha em branco)
export const paraTexto = (nome, valor) => {
  if (CAMPOS[nome]?.escolhas) return valor ?? [];
  if (CAMPOS[nome]?.lista) return (valor ?? []).join('\n');
  if (CAMPOS[nome]?.paragrafos) return (valor ?? []).join('\n\n');
  return valor ?? '';
};

/** O erro do ano em que começou a dar consultas (opcional), ou '' se estiver bem */
export function erroDoAno(valor) {
  const ano = String(valor ?? '').trim();
  if (!ano) return '';
  const esteAno = new Date().getFullYear();
  return /^\d{4}$/.test(ano) && Number(ano) >= 1950 && Number(ano) <= esteAno ? '' : `Escreve o ano com quatro algarismos, até ${esteAno}.`;
}

// Lê os campos de um formulário do browser: as caixas de escolha trazem todas as marcadas
export const valoresDoFormulario = (formulario, nomes) =>
  Object.fromEntries(nomes.map((nome) => [nome, CAMPOS[nome]?.escolhas ? formulario.getAll(nome) : (formulario.get(nome) ?? '')]));

// NIF português: 9 algarismos, e o último confere com os outros (módulo 11)
export function nifValido(nif) {
  if (!/^\d{9}$/.test(nif)) return false;
  const soma = [...nif.slice(0, 8)].reduce((total, algarismo, i) => total + Number(algarismo) * (9 - i), 0);
  const resto = soma % 11;
  return Number(nif[8]) === (resto < 2 ? 0 : 11 - resto);
}

// O domínio guarda-se sem https://, sem www. e sem barra no fim. O www. leva ao mesmo site (ver producao/Caddyfile).
const limparDominio = (texto) => texto.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/+$/, '');

// Valida e normaliza os campos de texto. Devolve { dados, erros }. profissao: a do site, para o verificador (os códigos de
// cada profissão proíbem palavras diferentes). Sem ela, os textos não se verificam.
export function normalizar(entrada, nomes, { profissao = '' } = {}) {
  const { dados, erros } = normalizarCampos(entrada, nomes);
  if (!profissao) return { dados, erros };
  for (const nome of nomes) {
    if (!CAMPOS[nome]?.verificar || erros[nome]) continue;
    const texto = Array.isArray(dados[nome]) ? dados[nome].join('\n') : String(dados[nome] ?? '');
    // "especialista" e "psicoterapia" ficam por agora de fora: a pergunta do título de especialidade ainda não existe, e
    // bloqueava quem o tem (a ajuda dos campos avisa)
    const [bloqueio] = verificarTexto(texto, { profissao, especialidade: true }).bloqueios;
    if (bloqueio) erros[nome] = `«${bloqueio.trecho}» não pode ir no site: ${bloqueio.motivo}`;
  }
  return { dados, erros };
}

function normalizarCampos(entrada, nomes) {
  const dados = {};
  const erros = {};

  for (const nome of nomes) {
    const campo = CAMPOS[nome];

    // Várias caixas com o mesmo nome: chegam como lista (ou texto, uma por linha). Ficam pela ordem das opções.
    if (campo.escolhas) {
      const marcadas = (Array.isArray(entrada[nome]) ? entrada[nome] : String(entrada[nome] ?? '').split('\n')).map((valor) => String(valor).trim());
      dados[nome] = campo.escolhas.filter((opcao) => marcadas.includes(opcao));
      continue;
    }

    const bruto = String(entrada[nome] ?? '').replace(/\r\n/g, '\n').trim();

    if (campo.opcoes) {
      const valor = campo.opcoes.some((opcao) => opcao.valor === bruto) ? bruto : '';
      if (campo.obrigatorio && !valor) erros[nome] = 'Escolhe uma opção.';
      dados[nome] = valor;
      continue;
    }

    if (campo.lista) {
      const itens = bruto.split('\n').map((s) => s.trim()).filter(Boolean);
      const [maxItens, maxItem] = [campo.maxItens ?? 12, campo.maxItem ?? 40];
      if (campo.obrigatorio && !itens.length) erros[nome] = 'Escreve pelo menos uma.';
      else if (itens.length > maxItens) erros[nome] = `No máximo ${maxItens}.`;
      else if (itens.some((s) => s.length > maxItem)) erros[nome] = `Cada uma pode ter até ${maxItem} caracteres.`;
      dados[nome] = itens;
      continue;
    }

    if (campo.paragrafos) {
      const paragrafos = bruto.split(/\n\s*\n/).map((s) => s.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
      const [maxParagrafos, maxParagrafo] = [campo.maxParagrafos ?? 6, campo.maxParagrafo ?? 800];
      if (campo.obrigatorio && !paragrafos.length) erros[nome] = 'Preenche este campo.';
      else if (paragrafos.length > maxParagrafos) erros[nome] = `No máximo ${maxParagrafos} parágrafos.`;
      else if (paragrafos.some((s) => s.length > maxParagrafo)) erros[nome] = `Cada parágrafo pode ter até ${maxParagrafo} caracteres.`;
      dados[nome] = paragrafos;
      continue;
    }

    const valor =
      campo.tipo === 'dominio' ? limparDominio(bruto) : campo.tipo === 'nif' ? bruto.replace(/\s+/g, '') : campo.multilinha ? bruto : bruto.replace(/\s+/g, ' ');
    dados[nome] = valor;
    if (!valor) {
      if (campo.obrigatorio) erros[nome] = 'Preenche este campo.';
      continue;
    }
    if (campo.max && valor.length > campo.max) erros[nome] = `No máximo ${campo.max} caracteres.`;
    else if (campo.tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) erros[nome] = 'O email não parece válido.';
    else if (campo.tipo === 'tel' && valor.replace(/\D/g, '').length < 9) erros[nome] = 'Escreve pelo menos 9 algarismos.';
    else if (campo.tipo === 'url' && !/^https:\/\/\S+$/.test(valor)) erros[nome] = 'O link tem de começar por https://.';
    else if (campo.tipo === 'dominio' && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(valor)) erros[nome] = 'Escreve só o domínio, sem https:// nem barras.';
    else if (campo.tipo === 'ano' && erroDoAno(valor)) erros[nome] = erroDoAno(valor);
    else if (campo.tipo === 'nif' && !nifValido(valor)) erros[nome] = 'O NIF não parece válido: confirma os 9 algarismos.';
  }

  return { dados, erros };
}
