import { mkdir, writeFile, cp, rm, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { listarClientes, marcarPublicado } from './bd';
import { MODELOS, FOTOGRAFIAS, PUBLICAR, PUBLICAR_DOMINIOS, urlPublico } from './caminhos';
import { paginaTexto, paginasCliente } from './modelo';
import { enderecoCompleto } from './rede';
import { textosOrdenados } from './textos';
import { contactoDoCliente } from './vcard';

// Escreve o site do cliente como ficheiros estáticos. Com domínio próprio, o Caddy serve-os sem passar pela app:
// se ela parar, os sites continuam no ar.
export async function publicarCliente(cliente) {
  const destino = path.join(PUBLICAR, cliente.slug);
  await rm(destino, { recursive: true, force: true });
  await mkdir(destino, { recursive: true });

  // A pré-visualização dos links partilhados precisa do endereço completo: sem domínio nem URL_PUBLICO, fica de fora
  const urlSite = cliente.dados.dominio || urlPublico() ? enderecoCompleto(cliente) : '';
  const comuns = {
    // Em produção o site vive noutro domínio: a página da rede e as estatísticas ficam no endereço público da app
    urlRede: `${urlPublico()}/rede/`,
    urlEstatisticas: `${urlPublico()}/api/estatisticas`,
    urlSite,
  };
  const { index, privacidade } = paginasCliente(cliente, {
    ...comuns,
    raizPartilhado: '',
    raizModelo: '',
    raizFotografia: '',
    linkInicio: 'index.html',
    linkPrivacidade: 'privacidade.html',
    linkContacto: 'contacto.vcf',
    raizTextos: 'textos/',
  });

  await writeFile(path.join(destino, 'index.html'), index);
  await writeFile(path.join(destino, 'privacidade.html'), privacidade);
  await writeFile(path.join(destino, 'contacto.vcf'), await contactoDoCliente(cliente, urlSite));
  await cp(path.join(MODELOS, 'partilhado', 'base.css'), path.join(destino, 'base.css'));
  await cp(path.join(MODELOS, 'partilhado', 'letras'), path.join(destino, 'letras'), { recursive: true });
  await cp(path.join(MODELOS, 'site', 'estilos.css'), path.join(destino, 'estilos.css'));
  if (cliente.dados.fotografia) {
    await cp(path.join(FOTOGRAFIAS, cliente.dados.fotografia), path.join(destino, cliente.dados.fotografia));
  }

  // Cada texto na sua página, dentro da pasta textos/
  const textos = textosOrdenados(cliente.dados.textos);
  if (textos.length) await mkdir(path.join(destino, 'textos'));
  for (const texto of textos) {
    const html = paginaTexto(cliente, texto.slug, {
      ...comuns,
      raizPartilhado: '../',
      raizModelo: '../',
      raizFotografia: '../',
      linkInicio: '../',
      linkPrivacidade: '../privacidade.html',
      linkContacto: '../contacto.vcf',
      raizTextos: '',
    });
    await writeFile(path.join(destino, 'textos', `${texto.slug}.html`), html);
  }

  // Com domínio próprio, o Google encontra as páginas pelo sitemap.xml, indicado no robots.txt
  if (cliente.dados.dominio) {
    const paginas = [
      { endereco: urlSite, data: cliente.atualizadoEm },
      ...textos.map((texto) => ({ endereco: `${urlSite}textos/${texto.slug}.html`, data: texto.atualizadoEm })),
    ];
    await writeFile(
      path.join(destino, 'sitemap.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas
        .map(({ endereco, data }) => `  <url><loc>${endereco}</loc><lastmod>${data.slice(0, 10)}</lastmod></url>`)
        .join('\n')}\n</urlset>\n`,
    );
    await writeFile(path.join(destino, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${urlSite}sitemap.xml\n`);
  }

  await copiarParaODominio(cliente, destino);
  return destino;
}

// Os sites com domínio próprio têm uma cópia numa pasta com o nome do domínio, que o Caddy serve diretamente.
// O ficheiro .cliente diz de quem é a pasta: se o cliente mudar de domínio (ou o tirar), a cópia antiga é apagada.
// O domínio já foi validado no painel (só letras, algarismos, hífenes e pontos), por isso serve de nome de pasta.
async function copiarParaODominio(cliente, origem) {
  await mkdir(PUBLICAR_DOMINIOS, { recursive: true });
  for (const pasta of await readdir(PUBLICAR_DOMINIOS)) {
    const dono = await readFile(path.join(PUBLICAR_DOMINIOS, pasta, '.cliente'), 'utf8').catch(() => '');
    if (dono === String(cliente.id) && pasta !== cliente.dados.dominio) {
      await rm(path.join(PUBLICAR_DOMINIOS, pasta), { recursive: true, force: true });
    }
  }
  if (!cliente.dados.dominio) return;

  const destino = path.join(PUBLICAR_DOMINIOS, cliente.dados.dominio);
  await rm(destino, { recursive: true, force: true });
  await cp(origem, destino, { recursive: true });
  await writeFile(path.join(destino, '.cliente'), String(cliente.id));
}

// Depois de uma mudança feita pelo cliente na app: o site publicado é estático e volta a ser gerado.
// Um site ainda por rever fica como está: a mudança aparece quando o publicares.
export async function republicarSePublicado(cliente) {
  if (cliente.estado !== 'publicado') return cliente;
  await publicarCliente(cliente);
  return marcarPublicado(cliente.id);
}

// Volta a gerar todos os sites publicados, por exemplo depois de mudar os modelos ou de restaurar uma cópia de segurança.
// Um site que falhe não trava os outros: fica na lista de falhas, com o nome do cliente.
export async function publicarTodos() {
  const resultado = { publicados: 0, falhas: [] };
  for (const cliente of listarClientes()) {
    if (cliente.estado !== 'publicado') continue;
    try {
      await publicarCliente(cliente);
      marcarPublicado(cliente.id);
      resultado.publicados++;
    } catch (erro) {
      console.error(`Não foi possível publicar ${cliente.slug}:`, erro);
      resultado.falhas.push(cliente.dados.nome);
    }
  }
  return resultado;
}
