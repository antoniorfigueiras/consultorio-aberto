// O aspeto de um site do novo desenho, mudado depois do pedido: no painel ("Variar") e na app ("O aspeto do site").
// A identidade nova valida-se aqui (sites/identidade/index.js, normalizarIdentidade), e as 3 anteriores ficam
// guardadas (dados.identidadesAnteriores), para se poder voltar atrás. Só no servidor.
import { atualizarCliente, listarClientes } from '../base/bd';
import { clienteComIdentidade, paginasCliente } from './modelo';
import { normalizarIdentidade } from './identidade/index.js';

export const MAXIMO_ANTERIORES = 3;

// As ligações da pré-visualização: as imagens servem-se com a sessão do painel ou do cliente, as ligações não levam a
// lado nenhum e o site vem sem scripts (como no /comecar)
const LIGACOES_DA_PREVIA = {
  raizPartilhado: '/recursos/partilhado/',
  raizModelo: '/recursos/site/',
  raizSites: '/recursos/sites/',
  raizFotografia: '/api/fotografias/',
  linkInicio: '#',
  linkPrivacidade: '#',
  linkContacto: '#',
  urlRede: '/rede/',
  semScripts: true,
};

/** O HTML da página inicial com outra identidade, sem guardar nada; null se a identidade não for válida */
export function previaComIdentidade(cliente, bruta) {
  const identidade = normalizarIdentidade(bruta, cliente.dados);
  if (!identidade) return null;
  const html = paginasCliente({ ...cliente, dados: { ...cliente.dados, identidade } }, LIGACOES_DA_PREVIA).index;
  // Dentro do quadro, as ligações abrem noutro separador
  return html.replace('<head>', '<head>\n<base target="_blank">');
}

const mesma = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Os dados com a identidade nova; a que estava passa para as anteriores (até 3, sem repetidas). Devolve { dados } ou
 * { erro }, sem guardar: o "Guardar" do painel e o da app também a usam, com o aspeto escolhido e ainda não guardado.
 */
export function comIdentidadeNova(dadosAtuais, bruta) {
  // Com os dados do site: a Sala só se guarda num site de psicologia (noutro, fica a família que a substitui)
  const identidade = normalizarIdentidade(bruta, dadosAtuais);
  if (!identidade) return { erro: 'Esse aspeto não existe.' };
  const anteriores = [dadosAtuais.identidade, ...(dadosAtuais.identidadesAnteriores ?? [])]
    .filter((outra) => outra && !mesma(outra, identidade))
    .filter((outra, i, lista) => lista.findIndex((igual) => mesma(igual, outra)) === i)
    .slice(0, MAXIMO_ANTERIORES);
  return { dados: { ...dadosAtuais, identidade, identidadesAnteriores: anteriores } };
}

/** Guarda a identidade nova (comIdentidadeNova). Devolve { dados } ou { erro }. */
export function guardarIdentidade(cliente, bruta) {
  const { dados, erro } = comIdentidadeNova(cliente.dados, bruta);
  if (erro) return { erro };
  atualizarCliente(cliente.id, { slug: cliente.slug, dados });
  return { dados };
}

/**
 * As identidades que os outros sites já usam (publicados ou por rever; os exemplos não contam), para a unicidade
 * (sites/identidade/unicidade.js): [{ identidade: { familia, matiz, estrategia, intensidade, variantes: { inicio } }, cidade,
 * nome, id }].
 * excetoId: o próprio cliente, que não se compara consigo.
 */
export function identidadesOcupadas(excetoId = null) {
  return listarClientes()
    .filter((cliente) => cliente.id !== excetoId && ['publicado', 'por_rever'].includes(cliente.estado))
    .map((cliente) => {
      const { familia, matiz, estrategia, intensidade, variantes } = clienteComIdentidade(cliente).dados.identidade ?? {};
      return { identidade: { familia, matiz, estrategia, intensidade, variantes: { inicio: variantes?.inicio ?? '' } }, cidade: cliente.dados.cidade ?? '', nome: cliente.dados.nome, id: cliente.id };
    })
    .filter((ocupada) => ocupada.identidade.familia);
}

/**
 * As mesmas, para mostrar no browser a quem tem a cidade dada: sem os nomes, e com a cidade só quando é a mesma (as de
 * outras cidades só contam para o tom quase igual, e não é preciso saber onde ficam). comNomes: no painel.
 */
export function ocupadasParaOBrowser(cidade, excetoId = null, { comNomes = false } = {}) {
  const local = (outra) => Boolean(cidade) && outra.trim().toLowerCase() === cidade.trim().toLowerCase();
  return identidadesOcupadas(excetoId).map(({ identidade, cidade: daOutra, nome }) => ({
    identidade,
    cidade: local(daOutra) ? daOutra : '',
    ...(comNomes ? { nome } : {}),
  }));
}
