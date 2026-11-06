import { listarClientes } from '../base/bd';
import { urlPublico } from '../base/caminhos';
import { configPrincipal } from '../sites/modelo';

const normal = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

// O endereço da app para o Google (sitemap, robots, endereços canónicos): o URL_PUBLICO ou, sem ele, o de config.json
export const enderecoDaApp = () => urlPublico() || configPrincipal().url.replace(/\/+$/, '');

// Endereço público do site de um cliente: o domínio dele ou, enquanto não houver, consultorioaberto.pt/<endereço>/
// (os endereços antigos, /sites/<endereço>/, levam para lá)
export const urlDoSite = (cliente) => (cliente.dados.dominio ? `https://${cliente.dados.dominio}` : `/${cliente.slug}/`);

// Endereço completo, para os códigos QR e para a pré-visualização dos links partilhados.
// Sem domínio do cliente, usa o endereço público da app (URL_PUBLICO) ou, em desenvolvimento, o endereço onde a app está a correr.
export const enderecoCompleto = (cliente, origem = '') =>
  cliente.dados.dominio ? `https://${cliente.dados.dominio}/` : `${urlPublico() || origem}/${cliente.slug}/`;

// A ligação para o site a partir de uma página nossa, com ?de= a dizer qual (diretorio, rede, principal):
// as estatísticas do cliente contam a visita por aí, mesmo quando o browser não diz de onde veio (modelos/site/site.js)
export const ligacaoComOrigem = (url, de) => `${url.replace(/\/?$/, '/')}?de=${de}`;

// Endereço para mostrar em texto (cartão, cartaz, imagens): sem https:// nem a barra do fim
export const enderecoCurto = (endereco) => endereco.replace(/^https?:\/\//, '').replace(/\/$/, '');

const comVagas = (cliente) => ['sim', 'poucas'].includes(cliente.dados.vagas ?? 'sim');

// Onde atende: "Braga e online", "Braga" ou "Online"
export const ondeAtende = (dados) => {
  const online = dados.online !== 'nao';
  if (dados.cidade && online) return `${dados.cidade} e online`;
  return dados.cidade || 'Online';
};

// As áreas que um colega partilha com quem está cheio
const areasEmComum = (origem, cliente) => (cliente.dados.areas ?? []).filter((area) => (origem.dados.areas ?? []).includes(area));

// Quem pode aparecer no site de outro: publicado, na rede (aceitou aparecer nos sites dos colegas) e da mesma profissão
const daRedeDe = (origem, cliente) =>
  cliente.id !== origem.id && cliente.estado === 'publicado' && cliente.dados.rede === 'sim' && cliente.dados.profissao === origem.dados.profissao;

/**
 * Colegas da rede com vagas que podem receber os pacientes de quem está cheio.
 * Só entram sites publicados, da mesma profissão, que aceitaram a rede, com vagas,
 * e que estão na mesma cidade ou dão consultas online. Ficam primeiro os mais parecidos.
 * Cada um: { cliente, pontos, mesmaCidade, comum }, com comum as áreas que partilha com quem está cheio (a página da
 * rede mostra-as, para o paciente ver porque é que o colega aparece). Os colegas que quem está cheio indica
 * (colegasIndicados) aparecem à parte, e não se repetem aqui.
 */
export function colegasComVagas(origem, maximo = 6) {
  const base = origem.dados;
  const cidade = normal(base.cidade);
  const indicados = new Set(base.colegasIndicados ?? []);

  return listarClientes()
    .filter((cliente) => daRedeDe(origem, cliente) && comVagas(cliente) && !indicados.has(cliente.id))
    .map((cliente) => {
      const dados = cliente.dados;
      const mesmaCidade = Boolean(cidade) && normal(dados.cidade) === cidade;
      const online = dados.online !== 'nao';
      if (!mesmaCidade && !online) return null;

      let pontos = mesmaCidade ? 3 : 0;
      if (online && base.online !== 'nao') pontos += 1;
      pontos += (dados.paraQuem ?? []).filter((grupo) => (base.paraQuem ?? []).includes(grupo)).length;
      const comum = areasEmComum(origem, cliente);
      pontos += comum.length;
      if ((dados.vagas ?? 'sim') === 'sim') pontos += 1;
      return { cliente, pontos, mesmaCidade, comum };
    })
    .filter(Boolean)
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, maximo);
}

// ---------- Os colegas que cada um escolhe indicar (dados.colegasIndicados: ids, pela ordem) ----------
// Na app, quem está na rede escolhe até MAXIMO_INDICADOS colegas da rede, da mesma profissão. Quando está sem vagas, a
// página da rede mostra-os primeiro, como indicados por ele (esses, sim, uma recomendação dele), e só os que têm vagas.
// O colega indicado não é avisado: está na rede, e por isso aceitou aparecer nos sites dos colegas.
export const MAXIMO_INDICADOS = 3;

/** Os colegas que se podem indicar, pelo nome (sem acentos nem maiúsculas, a partir de 2 letras) */
export function procurarColegas(origem, busca, maximo = 8) {
  const termo = normal(busca);
  if (termo.length < 2) return [];
  return listarClientes()
    .filter((cliente) => daRedeDe(origem, cliente) && normal(cliente.dados.nome).includes(termo))
    .slice(0, maximo);
}

/** A lista que a app envia, validada: { ids } (únicos, até MAXIMO_INDICADOS, todos da rede de quem indica) ou { erro } */
export function validarIndicados(origem, bruta) {
  if (!Array.isArray(bruta)) return { erro: 'Pedido inválido.' };
  const ids = [...new Set(bruta.map(Number))];
  if (ids.length > MAXIMO_INDICADOS) return { erro: `Podes indicar até ${MAXIMO_INDICADOS} colegas.` };
  const clientes = new Map(listarClientes().map((cliente) => [cliente.id, cliente]));
  if (ids.some((id) => !clientes.has(id) || !daRedeDe(origem, clientes.get(id)))) {
    return { erro: 'Só se podem indicar colegas da mesma profissão que estejam na rede.' };
  }
  return { ids };
}

/**
 * Os colegas indicados, com o estado de cada um: 'aparece' (na rede e com vagas), 'sem-vagas' ou 'fora' (saiu da rede,
 * do ar ou mudou de profissão). Para a app, que mostra porque é que um não aparece.
 */
export function indicadosDe(origem) {
  const clientes = new Map(listarClientes().map((cliente) => [cliente.id, cliente]));
  return (origem.dados.colegasIndicados ?? [])
    .map((id) => clientes.get(id))
    .filter(Boolean)
    .map((cliente) => ({ cliente, estado: !daRedeDe(origem, cliente) ? 'fora' : comVagas(cliente) ? 'aparece' : 'sem-vagas' }));
}

/** Os indicados que a página da rede mostra (os que aparecem), com as áreas em comum, como na lista automática */
export const colegasIndicados = (origem) =>
  indicadosDe(origem)
    .filter(({ estado }) => estado === 'aparece')
    .map(({ cliente }) => ({ cliente, comum: areasEmComum(origem, cliente) }));

/** Um colega para a app: só o que o site dele já mostra */
export const colegaParaAApp = (cliente, estado = 'aparece') => ({ id: cliente.id, nome: cliente.dados.nome, titulo: cliente.dados.titulo, onde: ondeAtende(cliente.dados), estado });
