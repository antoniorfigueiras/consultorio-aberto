import { listarClientes } from './bd';
import { urlPublico } from './caminhos';
import { configPrincipal } from './modelo';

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

/**
 * Colegas da rede com vagas que podem receber os pacientes de quem está cheio.
 * Só entram sites publicados, da mesma profissão, que aceitaram a rede, com vagas,
 * e que estão na mesma cidade ou dão consultas online. Ficam primeiro os mais parecidos.
 * Cada um: { cliente, pontos, mesmaCidade, comum }, com comum as áreas que partilha com quem está cheio (a página da
 * rede mostra-as, para o paciente ver porque é que o colega aparece).
 */
export function colegasComVagas(origem, maximo = 6) {
  const base = origem.dados;
  const cidade = normal(base.cidade);

  return listarClientes()
    .filter(
      (cliente) =>
        cliente.id !== origem.id &&
        cliente.estado === 'publicado' &&
        cliente.dados.rede === 'sim' &&
        cliente.dados.profissao === base.profissao &&
        comVagas(cliente),
    )
    .map((cliente) => {
      const dados = cliente.dados;
      const mesmaCidade = Boolean(cidade) && normal(dados.cidade) === cidade;
      const online = dados.online !== 'nao';
      if (!mesmaCidade && !online) return null;

      let pontos = mesmaCidade ? 3 : 0;
      if (online && base.online !== 'nao') pontos += 1;
      pontos += (dados.paraQuem ?? []).filter((grupo) => (base.paraQuem ?? []).includes(grupo)).length;
      const comum = (dados.areas ?? []).filter((area) => (base.areas ?? []).includes(area));
      pontos += comum.length;
      if ((dados.vagas ?? 'sim') === 'sim') pontos += 1;
      return { cliente, pontos, mesmaCidade, comum };
    })
    .filter(Boolean)
    .sort((a, b) => b.pontos - a.pontos)
    .slice(0, maximo);
}
