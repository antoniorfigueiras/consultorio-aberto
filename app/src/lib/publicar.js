import { mkdir, writeFile, cp, rm } from 'node:fs/promises';
import path from 'node:path';
import { marcarPublicado } from './bd';
import { MODELOS, FOTOGRAFIAS, PUBLICAR, urlPublico } from './caminhos';
import { paginasCliente } from './modelo';
import { enderecoCompleto } from './rede';

// Escreve o site do cliente como ficheiros estáticos, prontos a pôr no alojamento.
// Os sites não dependem deste servidor: se ele parar, continuam no ar.
export async function publicarCliente(cliente) {
  const destino = path.join(PUBLICAR, cliente.slug);
  await rm(destino, { recursive: true, force: true });
  await mkdir(destino, { recursive: true });

  const { index, privacidade } = paginasCliente(cliente, {
    raizPartilhado: '',
    raizModelo: '',
    raizFotografia: '',
    linkInicio: 'index.html',
    linkPrivacidade: 'privacidade.html',
    // Em produção o site vive noutro domínio: a página da rede fica no endereço público da app
    urlRede: `${urlPublico()}/rede/`,
    // A pré-visualização dos links partilhados precisa do endereço completo: sem domínio nem URL_PUBLICO, fica de fora
    urlSite: cliente.dados.dominio || urlPublico() ? enderecoCompleto(cliente) : '',
  });

  await writeFile(path.join(destino, 'index.html'), index);
  await writeFile(path.join(destino, 'privacidade.html'), privacidade);
  await cp(path.join(MODELOS, 'partilhado', 'base.css'), path.join(destino, 'base.css'));
  await cp(path.join(MODELOS, 'partilhado', 'letras'), path.join(destino, 'letras'), { recursive: true });
  await cp(path.join(MODELOS, 'site', 'estilos.css'), path.join(destino, 'estilos.css'));
  if (cliente.dados.fotografia) {
    await cp(path.join(FOTOGRAFIAS, cliente.dados.fotografia), path.join(destino, cliente.dados.fotografia));
  }
  return destino;
}

// Depois de uma mudança feita pelo cliente na app: o site publicado é estático e volta a ser gerado.
// Um site ainda por rever fica como está: a mudança aparece quando o publicares.
export async function republicarSePublicado(cliente) {
  if (cliente.estado !== 'publicado') return cliente;
  await publicarCliente(cliente);
  return marcarPublicado(cliente.id);
}
