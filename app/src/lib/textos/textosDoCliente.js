import { atualizarCliente } from '../base/bd';
import { republicarSePublicado } from '../sites/publicar';
import { urlDoSite } from '../publico/rede';

// Guarda a lista de textos do cliente e volta a gerar o site, se estiver publicado. Devolve o cliente atualizado.
export async function guardarTextos(cliente, textos) {
  const atualizado = atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, textos } });
  return republicarSePublicado(atualizado);
}

// A pasta dos textos no site publicado: cada um fica em <pasta><slug>.html
export const pastaDosTextos = (cliente) => `${urlDoSite(cliente).replace(/\/?$/, '/')}textos/`;
