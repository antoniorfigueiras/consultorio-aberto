import { mkdir, mkdtemp, writeFile, cp, rm, readdir, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { listarClientes, marcarPublicado } from './bd';
import { MODELOS, FOTOGRAFIAS, PUBLICAR, PUBLICAR_DOMINIOS, urlPublico } from './caminhos';
import { fotografiasDoCliente, gravarVersoesWebp, imagensDoCliente } from './fotografias';
import { paginaTexto, paginasCliente } from './modelo';
import { ficheirosDoDesenho, usaNovoDesenho } from './sites/index.js';
import { enderecoCompleto } from './rede';
import { textosOrdenados } from './textos';
import { contactoDoCliente } from './vcard';

/**
 * Escreve o site do cliente, como ficheiros estáticos, numa pasta (apaga o que lá houver).
 * urlSite: o endereço completo, para a pré-visualização dos links ('' se não se souber).
 * urlRede e urlEstatisticas: a página dos colegas com vagas e onde contar as visitas ('' para não contar).
 */
async function escreverSite(cliente, destino, { urlSite, urlRede, urlEstatisticas }) {
  await rm(destino, { recursive: true, force: true });
  await mkdir(destino, { recursive: true });

  // comWebp: a fotografia vai também em WebP, mais leve (só no site publicado, que tem esses ficheiros)
  const comuns = { urlSite, urlRede, urlEstatisticas, comWebp: true };
  const { index, privacidade } = paginasCliente(cliente, {
    ...comuns,
    raizPartilhado: '',
    raizModelo: '',
    raizSites: '',
    raizFotografia: '',
    linkInicio: 'index.html',
    linkPrivacidade: 'privacidade.html',
    linkContacto: 'contacto.vcf',
    raizTextos: 'textos/',
  });

  await writeFile(path.join(destino, 'index.html'), index);
  await writeFile(path.join(destino, 'privacidade.html'), privacidade);
  await writeFile(path.join(destino, 'contacto.vcf'), await contactoDoCliente(cliente, urlSite));
  if (usaNovoDesenho(cliente.dados)) {
    // O novo desenho: o CSS comum, o da família e só as letras que ela usa (com as licenças)
    const { familia, letras, licencas } = ficheirosDoDesenho(cliente.dados);
    await mkdir(path.join(destino, 'familias'));
    await mkdir(path.join(destino, 'letras'));
    await cp(path.join(MODELOS, 'sites', 'base.css'), path.join(destino, 'base.css'));
    await cp(path.join(MODELOS, 'sites', 'familias', `${familia}.css`), path.join(destino, 'familias', `${familia}.css`));
    for (const ficheiro of [...letras, ...licencas]) await cp(path.join(MODELOS, 'sites', 'letras', ficheiro), path.join(destino, 'letras', ficheiro));
  } else {
    await cp(path.join(MODELOS, 'partilhado', 'base.css'), path.join(destino, 'base.css'));
    await cp(path.join(MODELOS, 'partilhado', 'letras'), path.join(destino, 'letras'), { recursive: true });
    await cp(path.join(MODELOS, 'site', 'estilos.css'), path.join(destino, 'estilos.css'));
  }
  // Todas as imagens (retrato, logótipo, fotografias do consultório e da equipa); as fotografias também em WebP
  for (const nome of imagensDoCliente(cliente.dados)) await cp(path.join(FOTOGRAFIAS, nome), path.join(destino, nome));
  for (const nome of fotografiasDoCliente(cliente.dados)) await gravarVersoesWebp(nome, destino);

  // Cada texto na sua página, dentro da pasta textos/
  const textos = textosOrdenados(cliente.dados.textos);
  if (textos.length) await mkdir(path.join(destino, 'textos'));
  for (const texto of textos) {
    const html = paginaTexto(cliente, texto.slug, {
      ...comuns,
      raizPartilhado: '../',
      raizModelo: '../',
      raizSites: '../',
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
}

// Escreve o site do cliente como ficheiros estáticos. Com domínio próprio, o Caddy serve-os sem passar pela app:
// se ela parar, os sites continuam no ar.
export async function publicarCliente(cliente) {
  const destino = path.join(PUBLICAR, cliente.slug);
  await escreverSite(cliente, destino, {
    // A pré-visualização dos links partilhados precisa do endereço completo: sem domínio nem URL_PUBLICO, fica de fora
    urlSite: cliente.dados.dominio || urlPublico() ? enderecoCompleto(cliente) : '',
    // Em produção o site vive noutro domínio: a página da rede e as estatísticas ficam no endereço público da app
    urlRede: `${urlPublico()}/rede/`,
    urlEstatisticas: `${urlPublico()}/api/estatisticas`,
  });
  await copiarParaODominio(cliente, destino);
  return destino;
}

// Apaga as cópias de domínio deste cliente, menos a do domínio que se quer manter
async function apagarCopiasDeDominio(cliente, manter = '') {
  await mkdir(PUBLICAR_DOMINIOS, { recursive: true });
  for (const pasta of await readdir(PUBLICAR_DOMINIOS)) {
    const dono = await readFile(path.join(PUBLICAR_DOMINIOS, pasta, '.cliente'), 'utf8').catch(() => '');
    if (dono === String(cliente.id) && pasta !== manter) {
      await rm(path.join(PUBLICAR_DOMINIOS, pasta), { recursive: true, force: true });
    }
  }
}

// Os sites com domínio próprio têm uma cópia numa pasta com o nome do domínio, que o Caddy serve diretamente.
// O ficheiro .cliente diz de quem é a pasta: se o cliente mudar de domínio (ou o tirar), a cópia antiga é apagada.
// O domínio já foi validado no painel (só letras, algarismos, hífenes e pontos), por isso serve de nome de pasta.
async function copiarParaODominio(cliente, origem) {
  await apagarCopiasDeDominio(cliente, cliente.dados.dominio);
  if (!cliente.dados.dominio) return;

  const destino = path.join(PUBLICAR_DOMINIOS, cliente.dados.dominio);
  await rm(destino, { recursive: true, force: true });
  await cp(origem, destino, { recursive: true });
  await writeFile(path.join(destino, '.cliente'), String(cliente.id));
}

// Tira o site do ar: apaga a pasta publicada e as cópias de domínio
export async function retirarSite(cliente) {
  await rm(path.join(PUBLICAR, cliente.slug), { recursive: true, force: true });
  await apagarCopiasDeDominio(cliente);
}

const LEIA_ME = (dominio) => `O teu site, para levares para onde quiseres
==========================================

Esta pasta tem o teu site completo, em ficheiros simples (HTML e CSS). Funciona em qualquer alojamento:
envia todos os ficheiros e pastas, tal como estão, para a pasta principal do alojamento.${dominio ? `\nDepois, aponta o domínio ${dominio} para lá.` : ''}

Para o veres no computador, abre o index.html.

O que mudou em relação ao site que tinhas connosco:
- As visitas deixaram de ser contadas.
- A ligação para os colegas com vagas saiu, porque a rede é do Consultório Aberto.

As letras (pasta letras) têm a licença SIL Open Font License: podes usá-las à vontade.
`;

/**
 * O site do cliente para levar, quando cancela o serviço: os ficheiros todos, sem contar visitas nem ligações à rede,
 * e um LEIA-ME. Devolve [{ nome, dados }], para pôr num zip.
 */
export async function siteParaLevar(cliente) {
  const pasta = await mkdtemp(path.join(os.tmpdir(), 'site-para-levar-'));
  try {
    const semRede = { ...cliente, dados: { ...cliente.dados, rede: 'nao' } };
    await escreverSite(semRede, pasta, {
      urlSite: cliente.dados.dominio ? `https://${cliente.dados.dominio}/` : '',
      urlRede: '',
      urlEstatisticas: '',
    });
    await writeFile(path.join(pasta, 'LEIA-ME.txt'), LEIA_ME(cliente.dados.dominio));

    const ficheiros = [];
    for (const nome of await readdir(pasta, { recursive: true, withFileTypes: false })) {
      const dados = await readFile(path.join(pasta, nome)).catch(() => null);
      // As pastas também aparecem na lista: só os ficheiros têm conteúdo
      if (dados) ficheiros.push({ nome: nome.split(path.sep).join('/'), dados });
    }
    return ficheiros.sort((a, b) => a.nome.localeCompare(b.nome));
  } finally {
    await rm(pasta, { recursive: true, force: true });
  }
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
