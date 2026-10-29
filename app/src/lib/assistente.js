// Perguntas do assistente de pedido (/comecar) e como as respostas se transformam nos dados do site.
// Corre no browser e no servidor: não pode importar módulos do Node.
import { nifValido } from './campos';

export const TITULOS = ['Psicóloga clínica', 'Psicólogo clínico', 'Psicóloga', 'Psicólogo'];

export const ONDE = [
  { valor: 'consultorio', nome: 'No consultório' },
  { valor: 'online', nome: 'Online' },
  { valor: 'ambos', nome: 'Nos dois' },
];

export const PARA_QUEM = ['Crianças', 'Adolescentes', 'Adultos', 'Casais', 'Famílias', 'Idosos'];

export const AREAS = [
  'Ansiedade',
  'Depressão',
  'Stress e burnout',
  'Luto',
  'Autoestima',
  'Relações',
  'Trauma',
  'Sono',
  'Parentalidade',
  'Perturbações alimentares',
  'Dificuldades de aprendizagem',
  'Orientação vocacional',
];

export const DURACOES = ['45', '50', '60'];

export const VAGAS = [
  { valor: 'sim', nome: 'Sim, aceito' },
  { valor: 'poucas', nome: 'Tenho poucas vagas' },
  { valor: 'nao', nome: 'Não, tenho a agenda cheia' },
];

export const REDE = [
  { valor: 'sim', nome: 'Sim, quero' },
  { valor: 'nao', nome: 'Agora não' },
];

export const PASSOS = ['nome', 'titulo', 'cedula', 'onde', 'paraQuem', 'areas', 'consulta', 'contactos', 'vagas', 'sobre', 'fotografia', 'enviar'];
export const PASSOS_OPCIONAIS = ['sobre', 'fotografia'];

export const RESPOSTAS_INICIAIS = {
  nome: '',
  titulo: '',
  cedula: '',
  ers: '',
  nif: '',
  onde: '',
  cidade: '',
  morada: '',
  moradaProfissional: '',
  paraQuem: [],
  areas: [],
  duracao: '50',
  preco: '',
  telefone: '',
  mesmoWhatsapp: true,
  whatsapp: '',
  email: '',
  vagas: '',
  rede: '',
  sobre: '',
};

const algarismos = (valor) => String(valor ?? '').replace(/\D/g, '');
const texto = (valor) => String(valor ?? '').trim().replace(/\s+/g, ' ');
const lista = (valor) => (Array.isArray(valor) ? valor.map(texto).filter(Boolean) : []);

function erroDeLista(itens, minimo, maximo) {
  if (itens.length < minimo) return 'Escolhe pelo menos uma opção.';
  if (itens.length > maximo) return `Escolhe no máximo ${maximo}.`;
  if (itens.some((item) => item.length > 40)) return 'Cada uma pode ter até 40 caracteres.';
  return '';
}

// Devolve o erro de um passo, ou '' se estiver tudo bem
export function erroDoPasso(passo, r) {
  switch (passo) {
    case 'nome': {
      const nome = texto(r.nome);
      if (nome.length < 2) return 'Escreve o teu nome.';
      return nome.length > 80 ? 'No máximo 80 caracteres.' : '';
    }
    case 'titulo': {
      const titulo = texto(r.titulo);
      if (!titulo) return 'Escolhe ou escreve como te apresentas.';
      return titulo.length > 80 ? 'No máximo 80 caracteres.' : '';
    }
    case 'cedula': {
      const cedula = texto(r.cedula);
      if (!cedula) return 'Escreve o número da tua cédula.';
      if (cedula.length > 20) return 'No máximo 20 caracteres.';
      // O registo na ERS e o NIF podem ficar para depois, mas o site só se publica com eles
      if (texto(r.ers).length > 20) return 'O registo na ERS pode ter até 20 caracteres.';
      const nif = String(r.nif ?? '').replace(/\s+/g, '');
      return nif && !nifValido(nif) ? 'O NIF não parece válido: confirma os 9 algarismos.' : '';
    }
    case 'onde': {
      if (!ONDE.some((opcao) => opcao.valor === r.onde)) return 'Escolhe uma opção.';
      if (r.onde !== 'online' && !texto(r.cidade)) return 'Escreve a cidade do consultório.';
      if (texto(r.cidade).length > 60) return 'A cidade pode ter até 60 caracteres.';
      if (texto(r.moradaProfissional).length > 200) return 'A morada profissional pode ter até 200 caracteres.';
      return texto(r.morada).length > 200 ? 'A morada pode ter até 200 caracteres.' : '';
    }
    case 'paraQuem':
      return erroDeLista(lista(r.paraQuem), 1, 8);
    case 'areas':
      return erroDeLista(lista(r.areas), 1, 8);
    case 'consulta': {
      const duracao = Number(algarismos(r.duracao));
      if (!duracao || duracao < 10 || duracao > 180) return 'Escreve a duração em minutos.';
      const preco = String(r.preco ?? '').trim().replace(',', '.');
      return /^\d{1,3}(\.\d{1,2})?$/.test(preco) ? '' : 'Escreve o preço em euros, só com algarismos.';
    }
    case 'contactos': {
      if (algarismos(r.telefone).length < 9) return 'Escreve um telefone com pelo menos 9 algarismos.';
      if (!r.mesmoWhatsapp && algarismos(r.whatsapp).length < 9) return 'Escreve o número do WhatsApp.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto(r.email)) ? '' : 'O email não parece válido.';
    }
    case 'vagas':
      if (!VAGAS.some((opcao) => opcao.valor === r.vagas)) return 'Diz-nos se aceitas novos pacientes.';
      return REDE.some((opcao) => opcao.valor === r.rede) ? '' : 'Diz-nos se queres fazer parte da rede.';
    case 'sobre':
      return texto(r.sobre).length > 1200 ? 'No máximo 1200 caracteres.' : '';
    default:
      return '';
  }
}

export function errosDasRespostas(r) {
  const erros = {};
  for (const passo of PASSOS) {
    const erro = erroDoPasso(passo, r);
    if (erro) erros[passo] = erro;
  }
  return erros;
}

// "Stress e burnout" passa a "stress e burnout"; siglas como "PHDA" ficam como estão
const minusculas = (valor) => (valor.length > 1 && valor[1] === valor[1].toLowerCase() ? valor[0].toLowerCase() + valor.slice(1) : valor);

const juntar = (itens) => (itens.length < 2 ? (itens[0] ?? '') : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`);

/**
 * Transforma as respostas nos dados do site. Os textos são uma primeira versão: tudo se muda depois no painel.
 * Em rascunho, o que ainda falta fica com textos de exemplo, para a pré-visualização ter sempre bom aspeto.
 */
export function dadosDoAssistente(r, { rascunho = false } = {}) {
  const nome = texto(r.nome) || (rascunho ? 'O teu nome' : '');
  const titulo = texto(r.titulo) || (rascunho ? 'Psicóloga clínica' : '');
  const onde = ONDE.some((opcao) => opcao.valor === r.onde) ? r.onde : rascunho ? 'ambos' : 'online';
  const presencial = onde !== 'online';
  const online = onde !== 'consultorio';
  const cidade = texto(r.cidade) || (rascunho ? 'a tua cidade' : '');
  // Sem cidade, a pré-visualização diz "na tua cidade" (e não "em a tua cidade")
  const emCidade = texto(r.cidade) || !rascunho ? `em ${cidade}` : 'na tua cidade';
  const paraQuem = lista(r.paraQuem);
  const escolhidas = lista(r.areas);
  const areas = escolhidas.length || !rascunho ? escolhidas : ['Ansiedade', 'Stress e burnout', 'Autoestima'];

  const especialidade = /cl[ií]nic/i.test(titulo) ? 'Psicologia clínica' : 'Psicologia';
  const ondeCurto = presencial && online ? `${emCidade} e online` : presencial ? emCidade : 'online';
  const publico = paraQuem.length ? juntar(paraQuem.map(minusculas)) : '';
  const frase = publico ? `${especialidade} para ${publico}, ${ondeCurto}.` : `${especialidade} ${ondeCurto}.`;

  const consultasOnde = presencial && online
    ? `Presenciais ${emCidade} e online, por videochamada.`
    : presencial
      ? `Presenciais ${emCidade}.`
      : 'Online, por videochamada.';
  const fraseConsultas = presencial && online
    ? `Consultas presenciais ${emCidade} e online.`
    : presencial
      ? `Consultas presenciais ${emCidade}.`
      : 'Consultas online, por videochamada.';
  const apresentacao = areas.length ? `Trabalho sobretudo com ${juntar(areas.slice(0, 3).map(minusculas))}. ${fraseConsultas}` : fraseConsultas;

  const sobreEscrito = String(r.sobre ?? '').replace(/\r\n/g, '\n').split(/\n\s*\n/).map(texto).filter(Boolean);
  const sobre = sobreEscrito.length ? sobreEscrito : [`Sou ${minusculas(titulo)} e acompanho ${publico || 'pessoas'}, ${ondeCurto}.`];

  const preco = String(r.preco ?? '').trim().replace('.', ',');

  return {
    profissao: 'psicologia',
    nome,
    titulo,
    cedula: texto(r.cedula) || (rascunho ? '00000' : ''),
    ers: texto(r.ers),
    nif: String(r.nif ?? '').replace(/\s+/g, ''),
    frase,
    apresentacao,
    consultasOnde,
    online: online ? 'sim' : 'nao',
    morada: presencial ? texto(r.morada) || cidade : '',
    // Só consultas online: a morada onde está estabelecido, que a lei pede e que só aparece no fundo do site
    moradaProfissional: presencial ? '' : texto(r.moradaProfissional),
    cidade: presencial ? cidade : '',
    vagas: VAGAS.some((opcao) => opcao.valor === r.vagas) ? r.vagas : 'sim',
    rede: r.rede === 'sim' ? 'sim' : 'nao',
    diretorio: 'sim',
    vagasAtualizadoEm: rascunho ? '' : new Date().toISOString(),
    mapa: '',
    horario: [],
    duracao: `${algarismos(r.duracao) || '50'} minutos`,
    preco: preco ? `${preco} €` : rascunho ? 'preço a definir' : '',
    desmarcacao: '',
    paraQuem,
    areas,
    comoTrabalho: [],
    primeiraConsulta: '',
    sobre,
    notaContacto: '',
    telefone: texto(r.telefone) || (rascunho ? '+351 900 000 000' : ''),
    whatsapp: r.mesmoWhatsapp === false ? texto(r.whatsapp) : '',
    email: texto(r.email) || (rascunho ? 'o-teu-email@example.com' : ''),
    fotografia: '',
    prazoContactos: '',
  };
}
