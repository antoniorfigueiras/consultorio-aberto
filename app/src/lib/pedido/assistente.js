// Perguntas do assistente de pedido (/comecar) e como as respostas se transformam nos dados do site.
// Corre no browser e no servidor: não pode importar módulos do Node.
import { erroDoAno, nifValido, normalizar } from './campos';
import { perguntasTiradas } from './perguntas';
import { PROFISSAO_PREDEFINIDA, PROFISSOES, cedulaValida, comMaiuscula, daProfissao, profissaoValida } from './profissao';
import { arrumarDominio, erroDoDominio } from '../presenca/dominio';
import { identidadeDoAspetoAntigo } from '../sites/identidade/migracao.js';
import { CORES_DO_GOSTO, FAMILIAS_DAS_PROPOSTAS, SENTIR, propostasPara } from '../sites/identidade/propostas.js';
import { erroDoTelefone } from './telefone';
import { emCidade as naCidade } from '../textos/cidades.js';

// As listas de cada profissão (os títulos, os públicos, as áreas e as durações) estão em lib/pedido/profissao.js. Estas são as
// da psicologia, para quem ainda não escolhe a profissão (o consentimento grátis, por exemplo).
export const { titulos: TITULOS, paraQuem: PARA_QUEM, areas: AREAS, duracoes: DURACOES, titulosClinica: TITULOS_CLINICA } = PROFISSOES[PROFISSAO_PREDEFINIDA];
export { cedulaValida };

// As listas da profissão destas respostas
export const listasDe = (r) => daProfissao(r?.profissao);

export const ONDE = [
  { valor: 'consultorio', nome: 'No consultório' },
  { valor: 'online', nome: 'Online' },
  { valor: 'ambos', nome: 'Nos dois' },
];

export const VAGAS = [
  { valor: 'sim', nome: 'Sim, aceito' },
  { valor: 'poucas', nome: 'Tenho poucas vagas' },
  { valor: 'nao', nome: 'Não, tenho a agenda cheia' },
  { valor: 'oculto', nome: 'Prefiro não mostrar' },
];

export const REDE = [
  { valor: 'sim', nome: 'Sim, quero' },
  { valor: 'nao', nome: 'Agora não' },
];

// Os passos de quem trabalha sozinho e os de uma clínica (que, em vez da cédula, tem a equipa e o registo da empresa). O
// primeiro é a profissão (lib/pedido/profissao.js), que decide as listas, a cédula e os textos dos passos seguintes.
// O aspeto escolhe-se em três passos: o gosto, as fotografias (de onde saem as cores) e as três propostas
// (lib/sites/identidade/propostas.js). O "sobre" escreve-se depois, na app.
export const PASSOS = ['profissao', 'nome', 'titulo', 'cedula', 'percurso', 'onde', 'paraQuem', 'areas', 'consulta', 'contactos', 'vagas', 'gosto', 'fotografia', 'propostas', 'enviar'];
export const PASSOS_CLINICA = ['profissao', 'nome', 'titulo', 'equipa', 'registo', 'onde', 'paraQuem', 'areas', 'consulta', 'contactos', 'vagas', 'gosto', 'fotografia', 'propostas', 'enviar'];
// O percurso (desde quando dá consultas e a formação) é o que mais distingue um site do outro: sem ele, o «Sobre» fica só
// com o título e a cidade (pesquisa/20-textos-e-seccoes-dos-sites.md). Quem está a começar passa à frente.
export const PASSOS_OPCIONAIS = ['percurso', 'fotografia'];
export const passosDe = (r) => (r?.tipo === 'clinica' ? PASSOS_CLINICA : PASSOS);

// Uma clínica pode ter até 30 profissionais no site (o preço conta os que passam de 5: lib/pagamentos/fundadores.js)
export const MAXIMO_EQUIPA = 30;

export const RESPOSTAS_INICIAIS = {
  // A profissão (lib/pedido/profissao.js). Numa clínica, é a principal: cada pessoa da equipa pode ter a sua
  profissao: PROFISSAO_PREDEFINIDA,
  tipo: 'individual',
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
  // O percurso (opcional, só de quem trabalha sozinho): o ano em que começou a dar consultas e a formação, uma por linha
  desde: '',
  formacao: '',
  // O gosto (as perguntas de lib/sites/identidade/propostas.js), a semente sorteada ao abrir o /comecar e a proposta
  // escolhida (uma identidade: família, cores e semente). Sem escolha, fica a primeira proposta.
  gosto: { sentir: '', cores: '', intensidade: '' },
  semente: '',
  identidade: null,
  // O domínio tratado por nós (opcional, no último passo): lib/presenca/dominio.js e lib/presenca/dominiosPedidos.js
  dominioPedido: '',
  // O site que já têm (opcional, no último passo): passamos os textos, as fotografias e o domínio para o novo
  siteAtual: '',
  // Só nas clínicas: a equipa ({ nome, titulo, cedula, profissao }) e o registo da empresa
  equipa: [],
  entidade: '',
  // A licença de funcionamento: das clínicas e, na fisioterapia e na terapia da fala, também de quem tem espaço próprio
  licenca: '',
};

// «https://www.joanasilva.pt/» passa a «joanasilva.pt»: só para abrir o site antigo, no painel
export const arrumarSiteAtual = (valor) => String(valor ?? '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
export const erroDoSiteAtual = (valor) =>
  valor.length <= 200 && /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[^\s"'<>]*)?$/i.test(valor) ? '' : 'Escreve o endereço do teu site, por exemplo joanasilva.pt.';

const algarismos = (valor) => String(valor ?? '').replace(/\D/g, '');
const texto = (valor) => String(valor ?? '').trim().replace(/\s+/g, ' ');
const lista = (valor) => (Array.isArray(valor) ? valor.map(texto).filter(Boolean) : []);

function erroDeLista(itens, minimo, maximo) {
  if (itens.length < minimo) return 'Escolhe pelo menos uma opção.';
  if (itens.length > maximo) return `Escolhe no máximo ${maximo}.`;
  if (itens.some((item) => item.length > 40)) return 'Cada uma pode ter até 40 caracteres.';
  return '';
}

// O erro de um campo só, ou '' se estiver bem: os passos usam estas regras, e os formulários verificam-nas ao vivo,
// enquanto se escreve (componentes/publico/VerificarFormulario.js)
export function erroDoCampo(campo, r) {
  switch (campo) {
    case 'nome': {
      const nome = texto(r.nome);
      if (nome.length < 2) return r.tipo === 'clinica' ? 'Escreve o nome da clínica.' : 'Escreve o teu nome.';
      return nome.length > 80 ? 'No máximo 80 caracteres.' : '';
    }
    case 'titulo': {
      const titulo = texto(r.titulo);
      if (!titulo) return 'Escolhe ou escreve como te apresentas.';
      if (titulo.length > 80) return 'No máximo 80 caracteres.';
      // Na fisioterapia, o título de quem trabalha sozinho diz sempre "Fisioterapeuta" (lib/pedido/profissao.js)
      const termo = daProfissao(r.profissao).termoNoTitulo;
      return termo && r.tipo !== 'clinica' && !termo.formato.test(titulo) ? termo.erro : '';
    }
    // Cada profissão tem o seu formato (lib/pedido/profissao.js)
    case 'cedula':
      if (!texto(r.cedula)) return 'Escreve o número da tua cédula.';
      return cedulaValida(r.cedula, r.profissao) ? '' : daProfissao(r.profissao).cedula.erro;
    case 'licenca':
      return texto(r.licenca).length > 40 ? 'A licença pode ter até 40 caracteres.' : '';
    case 'cidade':
      if (r.onde !== 'online' && !texto(r.cidade)) return 'Escreve a cidade do consultório.';
      return texto(r.cidade).length > 60 ? 'A cidade pode ter até 60 caracteres.' : '';
    case 'morada':
      return texto(r.morada).length > 200 ? 'A morada pode ter até 200 caracteres.' : '';
    case 'duracao': {
      const duracao = Number(algarismos(r.duracao));
      return !duracao || duracao < 10 || duracao > 180 ? 'Escreve a duração em minutos.' : '';
    }
    case 'preco': {
      const preco = String(r.preco ?? '').trim().replace(',', '.');
      return /^\d{1,3}(\.\d{1,2})?$/.test(preco) ? '' : 'Escreve o preço em euros, só com algarismos (por exemplo, 55 ou 47,50).';
    }
    // Com o indicativo escolhido ao lado (ou escrito no número): quantos algarismos tem um número desse país
    case 'telefone':
      return erroDoTelefone(r.telefone, r.indicativo);
    case 'whatsapp': {
      if (r.mesmoWhatsapp) return '';
      const erro = erroDoTelefone(r.whatsapp, r.indicativoWhatsapp);
      return erro === 'Escreve o teu telefone.' ? 'Escreve o número do WhatsApp.' : erro && `WhatsApp: ${erro.charAt(0).toLowerCase()}${erro.slice(1)}`;
    }
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto(r.email)) ? '' : 'O email não parece válido.';
    // O NIF, o registo na ERS e a denominação podem ficar para depois (o site só se publica com eles), mas o que se
    // escreve tem de estar certo: o NIF com 9 algarismos e o de controlo
    case 'nif': {
      const nif = String(r.nif ?? '').replace(/\s+/g, '');
      if (!nif) return '';
      if (!/^\d{9}$/.test(nif)) return 'O NIF tem 9 algarismos.';
      return nifValido(nif) ? '' : 'O NIF não parece válido: confirma os algarismos.';
    }
    case 'ers':
      return texto(r.ers).length > 20 ? 'O registo na ERS pode ter até 20 caracteres.' : '';
    case 'desde':
      return erroDoAno(r.desde);
    // A formação, uma por linha, com as regras do campo da app (lib/pedido/campos.js) e o verificador
    case 'formacao': {
      const { erros } = normalizar({ formacao: r.formacao }, ['formacao'], { profissao: profissaoValida(r.profissao) ? r.profissao : PROFISSAO_PREDEFINIDA });
      return erros.formacao ?? '';
    }
    case 'entidade':
      return texto(r.entidade).length > 120 ? 'A denominação pode ter até 120 caracteres.' : '';
    case 'moradaProfissional':
      return texto(r.moradaProfissional).length > 200 ? 'A morada profissional pode ter até 200 caracteres.' : '';
    default:
      return '';
  }
}

// Os campos de escrever de cada passo, pela ordem em que aparecem: o /comecar mostra o erro de cada um debaixo dele
export const CAMPOS_DO_PASSO = {
  nome: ['nome'],
  titulo: ['titulo'],
  cedula: ['cedula', 'ers', 'licenca', 'nif'],
  percurso: ['desde', 'formacao'],
  registo: ['entidade', 'nif', 'ers', 'licenca'],
  onde: ['cidade', 'morada', 'moradaProfissional'],
  consulta: ['duracao', 'preco'],
  contactos: ['telefone', 'whatsapp', 'email'],
};

// Devolve o erro de um passo, ou '' se estiver tudo bem
export function erroDoPasso(passo, r) {
  switch (passo) {
    // Sem profissão (as respostas de antes de 3/11/2026), conta como psicologia
    case 'profissao':
      return !r.profissao || profissaoValida(r.profissao) ? '' : 'Escolhe a tua profissão.';
    case 'nome':
      return erroDoCampo('nome', r);
    // Numa clínica, cada pessoa da equipa pode ser de outra profissão: a cédula segue o formato da sua
    case 'equipa': {
      const equipa = Array.isArray(r.equipa) ? r.equipa : [];
      if (!equipa.length) return 'Junta pelo menos um profissional da equipa.';
      if (equipa.length > MAXIMO_EQUIPA) return `No máximo ${MAXIMO_EQUIPA} profissionais.`;
      for (const [i, membro] of equipa.entries()) {
        const profissao = profissaoValida(membro?.profissao) ? membro.profissao : r.profissao;
        const quem = `O profissional ${i + 1}`;
        if (texto(membro?.nome).length < 2) return `${quem} precisa do nome.`;
        if (!texto(membro?.cedula)) return `${quem} precisa do número da cédula.`;
        if (!cedulaValida(membro?.cedula, profissao)) return `${quem}: ${daProfissao(profissao).cedula.erro.charAt(0).toLowerCase()}${daProfissao(profissao).cedula.erro.slice(1)}`;
        if (texto(membro?.nome).length > 80 || texto(membro?.titulo).length > 80 || texto(membro?.cedula).length > 20) return `${quem} tem um campo demasiado longo.`;
      }
      return '';
    }
    case 'registo':
      return CAMPOS_DO_PASSO.registo.map((campo) => erroDoCampo(campo, r)).find(Boolean) ?? '';
    // O gosto pode ficar em branco (as propostas usam o predefinido); uma escolha que não existe é um erro
    case 'gosto': {
      const gosto = r.gosto ?? {};
      if (gosto.sentir && !SENTIR.some((opcao) => opcao.valor === gosto.sentir)) return 'Escolhe como as pessoas se sentem.';
      if (gosto.cores && !CORES_DO_GOSTO.some((opcao) => opcao.valor === gosto.cores)) return 'Escolhe as cores.';
      return !gosto.intensidade || ['suave', 'viva'].includes(gosto.intensidade) ? '' : 'Escolhe se as cores são suaves ou vivas.';
    }
    case 'propostas':
      return !r.identidade || identidadeDasRespostas(r.identidade) ? '' : 'Escolhe uma das propostas.';
    case 'enviar':
      if (arrumarSiteAtual(r.siteAtual) && erroDoSiteAtual(arrumarSiteAtual(r.siteAtual))) return erroDoSiteAtual(arrumarSiteAtual(r.siteAtual));
      return r.dominioPedido ? erroDoDominio(arrumarDominio(r.dominioPedido)) : '';
    case 'titulo':
      return erroDoCampo('titulo', r);
    case 'cedula':
      return CAMPOS_DO_PASSO.cedula.map((campo) => erroDoCampo(campo, r)).find(Boolean) ?? '';
    case 'percurso':
      return CAMPOS_DO_PASSO.percurso.map((campo) => erroDoCampo(campo, r)).find(Boolean) ?? '';
    case 'onde':
      if (!ONDE.some((opcao) => opcao.valor === r.onde)) return 'Escolhe uma opção.';
      return CAMPOS_DO_PASSO.onde.map((campo) => erroDoCampo(campo, r)).find(Boolean) ?? '';
    case 'paraQuem':
      return erroDeLista(lista(r.paraQuem), 1, 8);
    case 'areas':
      return erroDeLista(lista(r.areas), 1, 8);
    case 'consulta':
      return erroDoCampo('duracao', r) || erroDoCampo('preco', r);
    case 'contactos': {
      const telefone = erroDoCampo('telefone', r);
      if (telefone) return telefone;
      return erroDoCampo('whatsapp', r) || erroDoCampo('email', r);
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
  for (const passo of passosDe(r)) {
    const erro = erroDoPasso(passo, r);
    if (erro) erros[passo] = erro;
  }
  return erros;
}

/**
 * A proposta escolhida nas respostas, só com os campos de uma identidade e de uma família das propostas, ou null. O
 * servidor volta a validá-la ao desenhar e ao guardar (lib/sites/identidade/index.js, normalizarIdentidade).
 */
export function identidadeDasRespostas(identidade) {
  if (!identidade || typeof identidade !== 'object' || !FAMILIAS_DAS_PROPOSTAS.includes(identidade.familia)) return null;
  const { familia, semente, matiz, croma, estrategia, intensidade } = identidade;
  return { familia, semente: String(semente ?? ''), matiz: Number(matiz), croma: Number(croma), estrategia, intensidade, variantes: { inicio: String(identidade.variantes?.inicio ?? '') } };
}

// "Stress e burnout" passa a "stress e burnout"; siglas como "PHDA" ficam como estão
const minusculas = (valor) => (valor.length > 1 && valor[1] === valor[1].toLowerCase() ? valor[0].toLowerCase() + valor.slice(1) : valor);

const juntar = (itens) => (itens.length < 2 ? (itens[0] ?? '') : `${itens.slice(0, -1).join(', ')} e ${itens[itens.length - 1]}`);

/**
 * Transforma as respostas nos dados do site. Os textos são uma primeira versão: tudo se muda depois no painel.
 * Em rascunho, o que ainda falta fica com textos de exemplo, para a pré-visualização ter sempre bom aspeto.
 */
export function dadosDoAssistente(r, { rascunho = false } = {}) {
  const clinica = r.tipo === 'clinica';
  const profissao = profissaoValida(r.profissao) ? r.profissao : PROFISSAO_PREDEFINIDA;
  const daSua = daProfissao(profissao);
  const nome = texto(r.nome) || (rascunho ? (clinica ? 'O nome da clínica' : 'O teu nome') : '');
  const titulo = texto(r.titulo) || (rascunho ? (clinica ? daSua.titulosClinica[0] : daSua.titulos[0]) : '');
  const onde = ONDE.some((opcao) => opcao.valor === r.onde) ? r.onde : rascunho ? 'ambos' : 'online';
  const presencial = onde !== 'online';
  const online = onde !== 'consultorio';
  const cidade = texto(r.cidade) || (rascunho ? 'a tua cidade' : '');
  // Sem cidade, a pré-visualização diz "na tua cidade" (e não "em a tua cidade")
  const emCidade = texto(r.cidade) || !rascunho ? naCidade(cidade) || 'em ' : 'na tua cidade';
  const paraQuem = lista(r.paraQuem);
  const escolhidas = lista(r.areas);
  const areas = escolhidas.length || !rascunho ? escolhidas : daSua.areas.slice(0, 3);

  const especialidade = daSua.especialidade(titulo);
  const ondeCurto = presencial && online ? `${emCidade} e online` : presencial ? emCidade : 'online';
  const publico = paraQuem.length ? juntar(paraQuem.map(minusculas)) : '';
  const frase = publico ? `${especialidade} para ${publico}, ${ondeCurto}.` : `${especialidade} ${ondeCurto}.`;

  const consultasOnde = presencial && online
    ? `Presenciais ${emCidade} e online, por videochamada.`
    : presencial
      ? `Presenciais ${emCidade}.`
      : 'Online, por videochamada.';
  // «Consultas» ou «Sessões», como cada profissão diz (lib/pedido/profissao.js)
  const fraseConsultas = presencial && online
    ? `${daSua.sessoes} presenciais ${emCidade} e online.`
    : presencial
      ? `${daSua.sessoes} presenciais ${emCidade}.`
      : `${daSua.sessoes} online, por videochamada.`;
  const trabalho = clinica ? 'Trabalhamos' : 'Trabalho';
  const apresentacao = areas.length ? `${trabalho} sobretudo com ${juntar(areas.slice(0, 3).map(minusculas))}. ${fraseConsultas}` : fraseConsultas;

  // A equipa de uma clínica: só quem tem nome, cada um com a sua profissão (a da clínica, se não tiver outra). Na
  // pré-visualização, sem ninguém ainda, aparece um exemplo.
  const equipaEscrita = (Array.isArray(r.equipa) ? r.equipa : [])
    .map((membro) => ({
      nome: texto(membro?.nome),
      titulo: texto(membro?.titulo),
      cedula: texto(membro?.cedula),
      profissao: profissaoValida(membro?.profissao) ? membro.profissao : profissao,
    }))
    .filter((membro) => membro.nome)
    .slice(0, MAXIMO_EQUIPA)
    .map((membro, i) => ({
      id: `m${i + 1}`,
      ...membro,
      titulo: membro.titulo || comMaiuscula(daProfissao(membro.profissao).profissional.masculino),
      areas: [],
      sobre: '',
      fotografia: '',
    }));
  const exemplo = { id: 'm1', nome: `O nome de um ${daSua.profissional.masculino}`, titulo: daSua.titulos[0], cedula: daSua.cedula.exemplo, profissao, areas: [], sobre: '', fotografia: '' };
  const equipa = equipaEscrita.length || !rascunho ? equipaEscrita : [exemplo];

  // "Uma equipa de 3 psicólogos" só se forem todos da mesma profissão; senão, "de 3 profissionais"
  const umaProfissao = equipa.every((membro) => membro.profissao === profissao);
  const sobreEscrito = String(r.sobre ?? '').replace(/\r\n/g, '\n').split(/\n\s*\n/).map(texto).filter(Boolean);
  const sobreDeExemplo = clinica
    ? `Somos uma equipa de ${
        equipa.length === 1 ? `um ${umaProfissao ? daSua.profissional.masculino : 'profissional'}` : `${equipa.length} ${umaProfissao ? daSua.profissional.plural : 'profissionais'}`
      } e acompanhamos ${publico || 'pessoas'}, ${ondeCurto}.`
    : `Sou ${minusculas(titulo)} e acompanho ${publico || 'pessoas'}, ${ondeCurto}.`;
  const sobre = sobreEscrito.length ? sobreEscrito : [sobreDeExemplo];

  const preco = String(r.preco ?? '').trim().replace('.', ',');
  const formacao = erroDoCampo('formacao', r) ? [] : normalizar({ formacao: r.formacao }, ['formacao']).dados.formacao;

  // A proposta escolhida; sem ela (respostas de antes das propostas, ou um pedido feito pela API), o aspeto mais parecido
  // com o estilo e a cor antigos, se os houver, ou a primeira proposta (como o /comecar mostraria). A abertura com o
  // retrato muda sozinha para o monograma se não houver fotografia (sites/familias/comuns.js, inicioPossivel).
  const identidade =
    identidadeDasRespostas(r.identidade) ??
    (r.estilo || r.cor ? identidadeDoAspetoAntigo(r, { semente: nome }) : { ...propostasPara({ semente: nome || 'site', gosto: {} })[0], variantes: { inicio: 'retrato' } });
  // O domínio pedido, por registar (lib/presenca/dominiosPedidos.js); na pré-visualização não conta
  const dominioPedido = arrumarDominio(r.dominioPedido);
  const dominioPorNos = !rascunho && dominioPedido && !erroDoDominio(dominioPedido) ? { dominio: dominioPedido, estado: 'pedido', pedidoEm: new Date().toISOString(), registadoEm: '' } : null;
  const siteAtual = rascunho ? '' : arrumarSiteAtual(r.siteAtual);

  return {
    ...(identidade ? { identidade } : {}),
    ...(siteAtual ? { siteAtual } : {}),
    ...(dominioPorNos ? { dominioPorNos } : {}),
    profissao,
    tipo: clinica ? 'clinica' : 'individual',
    nome,
    titulo,
    // Numa clínica, a cédula é de cada pessoa da equipa
    cedula: clinica ? '' : texto(r.cedula) || (rascunho ? daSua.cedula.exemplo : ''),
    ...(clinica ? { equipa, entidade: texto(r.entidade), licenca: texto(r.licenca) } : {}),
    // A licença de quem trabalha sozinho, na fisioterapia e na terapia da fala (Portaria 88/2024/1)
    ...(!clinica && daSua.licenca && texto(r.licenca) ? { licenca: texto(r.licenca) } : {}),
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
    duracao: `${algarismos(r.duracao) || daSua.duracao} minutos`,
    preco: preco ? `${preco} €` : rascunho ? 'preço a definir' : '',
    desmarcacao: '',
    paraQuem,
    areas,
    comoTrabalho: [],
    primeiraConsulta: '',
    sobre,
    ...(!clinica && texto(r.desde) && !erroDoAno(r.desde) ? { desde: texto(r.desde) } : {}),
    ...(!clinica && formacao.length ? { formacao } : {}),
    // Começa com poucas perguntas de sempre, as de quem vai marcar; as outras ficam no editor, para as pôr quem quiser
    perguntasOcultas: perguntasTiradas(profissao),
    notaContacto: '',
    telefone: texto(r.telefone) || (rascunho ? '+351 900 000 000' : ''),
    whatsapp: r.mesmoWhatsapp === false ? texto(r.whatsapp) : '',
    email: texto(r.email) || (rascunho ? 'o-teu-email@example.com' : ''),
    fotografia: '',
    prazoContactos: '',
  };
}
