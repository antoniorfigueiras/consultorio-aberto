import { lerDoCliente } from '../base/bd';
import { configPrincipal, profissoes } from '../sites/modelo';
import { enderecoCompleto } from '../publico/rede';

// O perfil no Google Maps (Perfil da Empresa na Google). A Google só deixa confirmar o consultório a quem o gere,
// muitas vezes com um vídeo gravado lá: por isso o psicólogo cria o perfil com a conta Google dele, confirma-o
// e junta-nos como gestores. Nós completamos o resto. O painel guarda em que passo está cada cliente.
export const ESTADOS_GOOGLE = {
  por_fazer: 'Por fazer',
  cliente: 'À espera do cliente',
  a_completar: 'Temos acesso: falta completar',
  feito: 'No Google Maps',
};

// Sem morada não há perfil: a Google não aceita quem só dá consultas online
export const temConsultorio = (cliente) => Boolean(cliente.dados.morada?.trim());

export const estadoGoogle = (google) => ({ estado: 'por_fazer', ligacao: '', ...(google ?? {}) });
export const googleDoCliente = (id) => estadoGoogle(lerDoCliente('google', id));

const MAXIMO_LIGACAO = 500;

// Valida o que o painel envia. Devolve { google } ou { erro }.
export function normalizarGoogle(corpo, atual) {
  const estado = String(corpo?.estado ?? '');
  if (!Object.hasOwn(ESTADOS_GOOGLE, estado)) return { erro: 'Escolhe em que passo está o perfil.' };
  const ligacao = String(corpo?.ligacao ?? '').trim();
  if (ligacao && (ligacao.length > MAXIMO_LIGACAO || !/^https:\/\/\S+$/.test(ligacao))) {
    return { erro: 'A ligação do perfil começa por https://. No Google Maps, carrega em Partilhar e copia o link.' };
  }
  return { google: { estado, ligacao, desde: estado === atual.estado ? atual.desde : new Date().toISOString() } };
}

// A ligação do perfil para o site leva ?de=maps: as estatísticas contam à parte as visitas que vêm do Google Maps
export const siteParaOGoogle = (cliente, origem) => `${enderecoCompleto(cliente, origem)}?de=maps`;

const MAXIMO_DESCRICAO = 750;

// A descrição do perfil, a partir dos dados do site. A Google aceita até 750 caracteres, sem ligações nem preços.
// As áreas e o sítio das consultas só entram se a apresentação ainda não falar deles.
export function descricaoParaOGoogle(dados) {
  const profissao = profissoes()[dados.profissao];
  const apresentacao = String(dados.apresentacao ?? '');
  const falaDe = (texto) => apresentacao.toLowerCase().includes(texto.toLowerCase());
  const frases = [
    apresentacao,
    dados.cedula && profissao ? `${dados.titulo}, com a cédula profissional n.º ${dados.cedula} da ${profissao.ordem}.` : '',
    // O perfil do Google também é publicidade em saúde: leva o registo na ERS (Regulamento da ERS n.º 1058/2016)
    dados.ers ? `Registo na ERS n.º ${dados.ers}.` : '',
    dados.areas?.length && !dados.areas.every(falaDe) ? `Áreas: ${dados.areas.join(', ')}.` : '',
    falaDe('consulta') ? '' : dados.consultasOnde,
  ]
    .map((frase) => String(frase ?? '').trim())
    .filter(Boolean);
  let descricao = '';
  for (const frase of frases) {
    const junta = descricao ? `${descricao} ${frase}` : frase;
    if (junta.length > MAXIMO_DESCRICAO) break;
    descricao = junta;
  }
  return descricao;
}

/**
 * Os dados para preencher o perfil, pela ordem em que a Google os pede.
 * paraOCliente: só os do primeiro passo, que é o cliente quem dá (os outros completamos nós).
 */
export function dadosParaOGoogle(cliente, origem, { paraOCliente = false } = {}) {
  const { dados } = cliente;
  const profissao = profissoes()[dados.profissao];
  // O assistente guarda só a cidade quando o psicólogo não escreve a morada: a Google precisa da rua e do código postal
  const moradaIncompleta = !/\d{4}-\d{3}/.test(dados.morada ?? '');
  const lista = [
    { chave: 'nome', nome: 'Nome', valor: dados.nome, ajuda: 'Só o nome, sem a profissão nem a cidade: a Google pode suspender perfis com palavras a mais.' },
    { chave: 'categoria', nome: 'Categoria', valor: profissao?.categoriaGoogle ?? '' },
    {
      chave: 'morada',
      nome: 'Morada',
      valor: dados.morada ?? '',
      ajuda: !moradaIncompleta
        ? ''
        : paraOCliente
          ? 'Escreve a morada completa, com a rua e o código postal.'
          : 'Falta o código postal: a Google precisa da morada completa. Completa-a nos dados do site, mais acima.',
    },
    { chave: 'telefone', nome: 'Telefone', valor: dados.telefone ?? '' },
    { chave: 'site', nome: 'Site', valor: siteParaOGoogle(cliente, origem) },
  ];
  if (paraOCliente) return lista.filter((item) => item.valor);
  return [
    ...lista,
    { chave: 'marcacao', nome: 'Ligação para marcações', valor: dados.marcacaoOnline ?? '' },
    { chave: 'horario', nome: 'Horário', valor: (dados.horario ?? []).join('\n'), ajuda: 'O perfil pede as horas de cada dia: usa isto como referência.' },
    { chave: 'descricao', nome: 'Descrição', valor: descricaoParaOGoogle(dados) },
  ].filter((item) => item.valor);
}

// O email que o cliente junta como gestor do perfil: o da tua conta Google (emailGoogle em config.json)
export const emailParaOGoogle = () => configPrincipal().emailGoogle || configPrincipal().email;
