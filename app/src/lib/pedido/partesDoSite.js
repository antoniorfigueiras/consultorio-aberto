// As partes de «O meu site», na app (app/meu/site): cada uma tem a sua página, com só os seus campos e o seu «Guardar»,
// em vez de uns 30 campos seguidos. O índice (/meu/site) mostra-as com um resumo do que está no site.
// Corre no browser e no servidor (sem nada do Node).
//
// campos: os de NOMES_CLIENTE (lib/pedido/campos.js) que a parte mostra; guardar: se tem o botão (as fotografias mudam
// logo, sem guardar); soClinica: só numa clínica. A agenda online (marcacaoOnline) muda-se em «Como te marcam consulta»,
// na página principal da app, e por isso não está aqui.

export const PARTES_DO_SITE = [
  { id: 'aspeto', titulo: 'O aspeto', descricao: 'O desenho, as cores, a abertura e o padrão.', guardar: true },
  { id: 'fotografias', titulo: 'Fotografias', descricao: 'A tua fotografia, o logótipo e as do consultório.', guardar: false },
  { id: 'equipa', titulo: 'A equipa', descricao: 'Quem dá consultas, com a cédula, as áreas e a fotografia de cada um.', guardar: true, soClinica: true },
  { id: 'contactos', titulo: 'Contactos', descricao: 'O telefone, o WhatsApp, o email e as perguntas antes do WhatsApp.', guardar: true, campos: ['telefone', 'whatsapp', 'email', 'notaContacto', 'pedidoGuiado'] },
  {
    id: 'onde',
    titulo: 'Onde e quando',
    descricao: 'Onde dás consultas, a morada, como chegar, o horário e as línguas.',
    guardar: true,
    campos: ['consultasOnde', 'online', 'comoOnline', 'cidade', 'morada', 'moradaProfissional', 'mapa', 'comoChegar', 'horario', 'linguas'],
  },
  { id: 'consultas', titulo: 'Consultas e preços', descricao: 'Cada serviço, com a duração e o preço, a primeira consulta e as desmarcações.', guardar: true, servicos: true, campos: ['primeiraConsulta', 'desmarcacao'] },
  {
    id: 'textos',
    titulo: 'Os textos',
    descricao: 'A frase de abertura, para quem é, as áreas, como trabalhas e o que contas sobre ti.',
    guardar: true,
    campos: ['frase', 'apresentacao', 'paraQuem', 'areas', 'comoTrabalho', 'sobre', 'desde', 'formacao', 'naoAcompanho'],
  },
  { id: 'perguntas', titulo: 'Perguntas frequentes', descricao: 'As tuas e as de sempre da profissão: escreve, tira e muda a ordem.', guardar: true, perguntas: true },
];

/**
 * «Consultas» ou «sessões», como a profissão diz (lib/pedido/profissao.js, sessoes): nos títulos, nas descrições e nos
 * rótulos dos campos. sessao: 'consulta' ou 'sessão'.
 */
export function comAPalavraDaProfissao(texto, sessao = 'consulta') {
  if (!texto || sessao !== 'sessão') return texto;
  return texto
    .replace(/\bConsultas\b/g, 'Sessões')
    .replace(/\bconsultas\b/g, 'sessões')
    .replace(/\bConsulta\b/g, 'Sessão')
    .replace(/\bconsulta\b/g, 'sessão');
}

/** As partes de um site: sem a equipa, se não for uma clínica; com os textos na palavra da profissão */
export function partesDe({ clinica = false, sessao = 'consulta' } = {}) {
  return PARTES_DO_SITE.filter((parte) => clinica || !parte.soClinica).map((parte) => ({
    ...parte,
    titulo: comAPalavraDaProfissao(parte.titulo, sessao),
    descricao: comAPalavraDaProfissao(clinica ? parte.descricao.replace('A tua fotografia, o logótipo', 'O logótipo').replace('como trabalhas e o que contas sobre ti', 'como trabalham e o que contam sobre a clínica').replace('Onde dás', 'Onde dão') : parte.descricao, sessao),
  }));
}
