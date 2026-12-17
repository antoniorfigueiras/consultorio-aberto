// Os serviços do site (dados.servicos): a consulta principal e, se houver, outros (a primeira consulta, uma avaliação,
// uma reunião com a família…), cada um com nome, duração, preço, onde e o que inclui. O primeiro é a consulta principal:
// a duração e o preço dele ficam também em dados.duracao e dados.preco, que o diretório, os cartões e os selos usam.
// Corre no browser e no servidor: não pode importar módulos do Node.
import { daProfissao } from './profissao';
import { verificarTexto } from '../textos/verificador';

export const MAXIMO_SERVICOS = 6;

const texto = (valor) => String(valor ?? '').trim().replace(/\s+/g, ' ');

// Um id curto para um serviço novo (para a lista do editor não trocar os campos ao subir, descer ou tirar)
export const idDeServico = () => `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** A consulta principal de quem ainda não escreveu os serviços: a da profissão, com a duração e o preço do pedido */
export function servicoPrincipal(dados = {}) {
  const clinica = dados.tipo === 'clinica';
  const online = dados.online !== 'nao';
  const { servico } = daProfissao(dados.profissao);
  const presencial = clinica ? 'Na clínica' : 'No consultório';
  return {
    nome: clinica ? servico : servico.split(' ')[0],
    duracao: dados.duracao ?? '',
    preco: dados.preco ?? '',
    modo: online ? (dados.morada || dados.cidade ? `${presencial} e online` : 'Online') : presencial,
  };
}

/** Os serviços que o site mostra: os escritos ou, sem nenhum, a consulta principal */
export const servicosDe = (dados = {}) => (Array.isArray(dados.servicos) && dados.servicos.length ? dados.servicos : [servicoPrincipal(dados)]);

/**
 * Valida os serviços que o painel ou a app enviam (uma lista, ou o texto JSON dela). Devolve { servicos } ou { erro }.
 * O primeiro (a consulta principal) precisa da duração e do preço. Os nomes e o que inclui passam pelo verificador
 * (lib/textos/verificador.js): as palavras que o código da profissão não deixa usar não vão para o site.
 */
export function normalizarServicos(entrada, { profissao = 'psicologia' } = {}) {
  let lista = entrada;
  if (typeof lista === 'string') {
    try {
      lista = lista.trim() ? JSON.parse(lista) : [];
    } catch {
      return { erro: 'Não foi possível ler os serviços.' };
    }
  }
  if (!Array.isArray(lista) || !lista.length) return { erro: 'Falta a consulta principal.' };
  if (lista.length > MAXIMO_SERVICOS) return { erro: `No máximo ${MAXIMO_SERVICOS} serviços.` };

  const servicos = [];
  for (const [i, bruto] of lista.entries()) {
    const servico = {
      id: /^s[a-z0-9]{1,20}$/.test(String(bruto?.id ?? '')) ? bruto.id : idDeServico(),
      nome: texto(bruto?.nome),
      duracao: texto(bruto?.duracao),
      preco: texto(bruto?.preco),
      modo: texto(bruto?.modo),
      nota: texto(bruto?.nota),
    };
    const qual = i === 0 ? 'A consulta principal' : `O serviço ${i + 1}`;
    if (servico.nome.length < 2) return { erro: `${qual} precisa do nome.` };
    if (i === 0 && (!servico.duracao || !servico.preco)) return { erro: 'A consulta principal precisa da duração e do preço.' };
    if (servico.nome.length > 60 || servico.duracao.length > 30 || servico.preco.length > 30 || servico.modo.length > 60) {
      return { erro: `${qual} (${servico.nome}) tem um campo demasiado longo.` };
    }
    if (servico.nota.length > 160) return { erro: `O que inclui ${servico.nome} pode ter até 160 caracteres.` };
    // Com especialidade: true, como nos outros textos (lib/pedido/campos.js), até haver a pergunta do título da Ordem
    const { bloqueios } = verificarTexto(`${servico.nome}. ${servico.nota}`, { profissao, especialidade: true });
    if (bloqueios.length) return { erro: `Em «${servico.nome}», «${bloqueios[0].trecho}» não pode ir no site: ${bloqueios[0].motivo}` };
    // Os campos vazios não se guardam: o site só mostra o que há
    servicos.push(Object.fromEntries(Object.entries(servico).filter(([, valor]) => valor !== '')));
  }
  return { servicos };
}

/** A duração e o preço da consulta principal, para dados.duracao e dados.preco */
export const espelhoDaPrincipal = (servicos) => ({ duracao: servicos[0].duracao, preco: servicos[0].preco });
