import { randomBytes } from 'node:crypto';
import { mkdir, writeFile, cp, rm, readdir, readFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { listarClientes, marcarPublicado } from '../base/bd';
import { MODELOS, FOTOGRAFIAS, PUBLICAR, PUBLICAR_DOMINIOS, urlPublico } from '../base/caminhos';
import { fotografiasDoCliente, garantirInfo, gravarVersoesWebp, imagensDoCliente } from '../imagens/fotografias';
import { clienteComIdentidade, paginaTexto, paginasCliente } from './modelo';
import { ficheirosDoDesenho } from './index.js';
import { imagemDePartilha as desenharImagemDePartilha, nomeDaPartilha } from './partilha.js';
import { enderecoCompleto } from '../publico/rede';
import { textosOrdenados } from '../textos/textos';
import { contactoDoCliente } from './vcard';

// Pasta temporária ao lado do destino (mesmo disco, para a troca com rename ser imediata, e a começar por ponto para
// nunca coincidir com um endereço nem com um domínio)
const pastaTemporaria = (destino, prefixo) => path.join(path.dirname(destino), `.${prefixo}-${path.basename(destino)}-${randomBytes(4).toString('hex')}`);

// Troca a pasta publicada de uma só vez: enquanto o site se escreve (imagens, WebP, HTML), a versão anterior fica no ar.
// Se algo falhar na troca, repõe a versão anterior.
async function substituirPasta(nova, destino) {
  const antiga = pastaTemporaria(destino, 'antiga');
  let tinhaAntiga = false;
  try {
    await rename(destino, antiga);
    tinhaAntiga = true;
  } catch (erro) {
    if (erro?.code !== 'ENOENT') throw erro;
  }
  try {
    await rename(nova, destino);
  } catch (erro) {
    if (tinhaAntiga) await rename(antiga, destino).catch(() => {});
    throw erro;
  }
  if (tinhaAntiga) await rm(antiga, { recursive: true, force: true }).catch(() => {});
}

/**
 * Escreve o site do cliente, como ficheiros estáticos, numa pasta (substituindo a versão anterior só quando tudo está
 * pronto).
 * urlSite: o endereço completo, para a pré-visualização dos links ('' se não se souber).
 * urlRede e urlEstatisticas: a página dos colegas com vagas e onde contar as visitas ('' para não contar).
 */
async function escreverSite(cliente, destino, { urlSite, urlRede, urlEstatisticas }) {
  await mkdir(path.dirname(destino), { recursive: true });
  const temporaria = pastaTemporaria(destino, 'novo');
  await mkdir(temporaria, { recursive: true });
  try {
    // O foco e as medidas das fotografias guardadas antes de 4/11/2026 (lib/imagens/fotografias.js), para os cortes e as versões WebP
    await garantirInfo(fotografiasDoCliente(cliente.dados), cliente.dados.galeria ?? []);

    // A imagem da partilha do link (lib/sites/partilha.js): só com o endereço completo, que as redes precisam. Se falhar,
    // o site publica-se na mesma, sem ela
    let imagemDePartilha = '';
    if (urlSite) {
      try {
        imagemDePartilha = nomeDaPartilha(cliente);
        await writeFile(path.join(temporaria, imagemDePartilha), await desenharImagemDePartilha(cliente));
      } catch (erro) {
        console.error(`A imagem de partilha de ${cliente.slug} falhou: ${erro.message}`);
        imagemDePartilha = '';
      }
    }

    // comWebp: a fotografia vai também em WebP, mais leve (só no site publicado, que tem esses ficheiros)
    const comuns = { urlSite, urlRede, urlEstatisticas, comWebp: true, imagemDePartilha };
    const { index, privacidade, marcado } = paginasCliente(cliente, {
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

    await writeFile(path.join(temporaria, 'index.html'), index);
    await writeFile(path.join(temporaria, 'privacidade.html'), privacidade);
    // «A sua consulta», sempre: as ligações já enviadas aos pacientes continuam a abrir, mesmo que a agenda se desligue
    await writeFile(path.join(temporaria, 'marcado.html'), marcado);
    await writeFile(path.join(temporaria, 'contacto.vcf'), await contactoDoCliente(cliente, urlSite));
    // O CSS comum, o da família e só as letras que ela usa (com as licenças)
    const { familia, letras, licencas } = ficheirosDoDesenho(clienteComIdentidade(cliente).dados);
    await mkdir(path.join(temporaria, 'familias'));
    await mkdir(path.join(temporaria, 'letras'));
    await cp(path.join(MODELOS, 'sites', 'base.css'), path.join(temporaria, 'base.css'));
    await cp(path.join(MODELOS, 'sites', 'familias', `${familia}.css`), path.join(temporaria, 'familias', `${familia}.css`));
    for (const ficheiro of [...letras, ...licencas]) await cp(path.join(MODELOS, 'sites', 'letras', ficheiro), path.join(temporaria, 'letras', ficheiro));
    // Todas as imagens (retrato, logótipo, fotografias do consultório e da equipa); as fotografias também em WebP
    for (const nome of imagensDoCliente(cliente.dados)) await cp(path.join(FOTOGRAFIAS, nome), path.join(temporaria, nome));
    for (const nome of fotografiasDoCliente(cliente.dados)) await gravarVersoesWebp(nome, temporaria);

    // Cada texto na sua página, dentro da pasta textos/
    const textos = textosOrdenados(cliente.dados.textos);
    if (textos.length) await mkdir(path.join(temporaria, 'textos'));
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
      await writeFile(path.join(temporaria, 'textos', `${texto.slug}.html`), html);
    }

    // Com domínio próprio, o Google encontra as páginas pelo sitemap.xml, indicado no robots.txt
    if (cliente.dados.dominio) {
      const paginas = [
        { endereco: urlSite, data: cliente.atualizadoEm },
        ...textos.map((texto) => ({ endereco: `${urlSite}textos/${texto.slug}.html`, data: texto.atualizadoEm })),
      ];
      await writeFile(
        path.join(temporaria, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paginas
          .map(({ endereco, data }) => `  <url><loc>${endereco}</loc><lastmod>${data.slice(0, 10)}</lastmod></url>`)
          .join('\n')}\n</urlset>\n`,
      );
      await writeFile(path.join(temporaria, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${urlSite}sitemap.xml\n`);
    }

    await substituirPasta(temporaria, destino);
  } catch (erro) {
    await rm(temporaria, { recursive: true, force: true }).catch(() => {});
    throw erro;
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
    if (pasta.startsWith('.')) continue;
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
  const temporaria = pastaTemporaria(destino, 'novo');
  try {
    await cp(origem, temporaria, { recursive: true });
    await writeFile(path.join(temporaria, '.cliente'), String(cliente.id));
    await substituirPasta(temporaria, destino);
  } catch (erro) {
    await rm(temporaria, { recursive: true, force: true }).catch(() => {});
    throw erro;
  }
}

// Tira o site do ar: apaga a pasta publicada e as cópias de domínio
export async function retirarSite(cliente) {
  await rm(path.join(PUBLICAR, cliente.slug), { recursive: true, force: true });
  await apagarCopiasDeDominio(cliente);
}

// ---------- Quando o cliente sai: leva o que é dele ----------
// O domínio já está no nome dele. Os textos, as fotografias e os dados vão num zip. O desenho e o código do site são
// nossos (termos, "Propriedade") e não vão: quem sai leva o conteúdo, não o site.

const LEIA_ME = (dominio) => `O que é teu, para levares para onde quiseres
=============================================

Esta pasta tem o conteúdo do teu site:
- textos.md: os teus dados e os textos do site (abre-se em qualquer editor de texto);
- artigos/: os textos que publicaste, um por ficheiro;
- fotografias/: as tuas fotografias e o logótipo;
- dados.json: os mesmos dados, num formato que outros serviços conseguem ler.
${dominio ? `\nO domínio ${dominio} é teu. Para o usares noutro site, muda os registos DNS no sítio onde o compraste.\n` : ''}
O desenho e o código do site são do Consultório Aberto e não vão nesta pasta (ver os termos do serviço).
`;

// Os campos que são conteúdo do cliente; o resto (a identidade do desenho, as escolhas do serviço) fica connosco
const CONTEUDO = [
  'tipo', 'profissao', 'nome', 'entidade', 'nif', 'titulo', 'cedula', 'ers', 'licenca', 'frase', 'apresentacao', 'sobre', 'comoTrabalho', 'desde', 'formacao',
  'primeiraConsulta', 'naoAcompanho', 'comoChegar', 'comoOnline', 'textosDasAreas', 'notaContacto',
  'paraQuem', 'areas', 'linguas', 'consultasOnde', 'online', 'cidade', 'morada', 'moradaProfissional', 'horario', 'duracao',
  'preco', 'desmarcacao', 'servicos', 'perguntas', 'equipa', 'telefone', 'whatsapp', 'email', 'marcacaoOnline', 'dominio',
];
const comValor = (valor) => (Array.isArray(valor) ? valor.length > 0 : valor !== undefined && valor !== null && String(valor).trim() !== '');

// Os dados e os textos numa página que se lê em qualquer lado (Markdown)
function textosEmMarkdown(dados) {
  const linhas = [`# ${dados.nome}`, ''];
  const identificacao = [dados.titulo, dados.cedula && `Cédula profissional n.º ${dados.cedula}`, dados.ers && `Registo na ERS n.º ${dados.ers}`, dados.licenca && `Licença de funcionamento n.º ${dados.licenca}`]
    .filter(Boolean)
    .join(' · ');
  if (identificacao) linhas.push(identificacao, '');
  const seccao = (titulo, conteudo) => {
    if (comValor(conteudo)) linhas.push(`## ${titulo}`, '', Array.isArray(conteudo) ? conteudo.map((item) => `- ${item}`).join('\n') : String(conteudo), '');
  };
  seccao('Abertura', [dados.frase, dados.apresentacao].filter(Boolean));
  seccao('Sobre', dados.sobre);
  seccao('Como trabalho', dados.comoTrabalho);
  seccao('A dar consultas desde', dados.desde);
  seccao('Formação', dados.formacao);
  seccao('Com quem trabalho', dados.paraQuem);
  seccao('Áreas', (dados.areas ?? []).map((area) => [area, dados.textosDasAreas?.[area]].filter(Boolean).join(': ')));
  seccao('A primeira consulta', dados.primeiraConsulta);
  seccao('Consultas online', dados.comoOnline);
  seccao('Como chegar', dados.comoChegar);
  seccao('Quem não acompanho', dados.naoAcompanho);
  seccao('Línguas', dados.linguas);
  seccao(
    'Consultas',
    [dados.consultasOnde, dados.duracao && `Duração: ${dados.duracao}`, dados.preco && `Preço: ${dados.preco}`, dados.horario && `Horário: ${dados.horario}`, dados.morada && `Morada: ${dados.morada}`, dados.desmarcacao]
      .filter(Boolean),
  );
  seccao('Contactos', [dados.telefone && `Telefone: ${dados.telefone}`, dados.whatsapp && `WhatsApp: ${dados.whatsapp}`, dados.email && `Email: ${dados.email}`, dados.dominio && `Site: ${dados.dominio}`].filter(Boolean));
  if (comValor(dados.perguntas)) {
    linhas.push('## Perguntas frequentes', '');
    for (const { pergunta, resposta } of dados.perguntas) linhas.push(`### ${pergunta}`, '', resposta, '');
  }
  if (comValor(dados.equipa)) {
    linhas.push('## A equipa', '');
    for (const membro of dados.equipa) {
      linhas.push(`### ${membro.nome}`, '', [membro.titulo, membro.cedula && `Cédula profissional n.º ${membro.cedula}`].filter(Boolean).join(' · '), '');
      if (membro.sobre) linhas.push(membro.sobre, '');
    }
  }
  return `${linhas.join('\n').trim()}\n`;
}

/**
 * O que o cliente leva quando cancela o serviço: os textos, os artigos, as fotografias e os dados (em JSON), com um
 * LEIA-ME. Sem o desenho nem o código do site. Devolve [{ nome, dados }], para pôr num zip.
 */
export async function conteudoParaLevar(cliente) {
  const { dados } = cliente;
  const ficheiros = [
    { nome: 'LEIA-ME.txt', dados: Buffer.from(LEIA_ME(dados.dominio)) },
    { nome: 'textos.md', dados: Buffer.from(textosEmMarkdown(dados)) },
    { nome: 'dados.json', dados: Buffer.from(`${JSON.stringify(Object.fromEntries(CONTEUDO.filter((campo) => comValor(dados[campo])).map((campo) => [campo, dados[campo]])), null, 2)}\n`) },
  ];
  for (const texto of textosOrdenados(dados.textos)) {
    ficheiros.push({ nome: `artigos/${texto.slug}.md`, dados: Buffer.from(`# ${texto.titulo}\n\n${texto.corpo}\n`) });
  }
  for (const nome of imagensDoCliente(dados)) {
    const imagem = await readFile(path.join(FOTOGRAFIAS, nome)).catch(() => null);
    if (imagem) ficheiros.push({ nome: `fotografias/${nome}`, dados: imagem });
  }
  return ficheiros;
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
