// Quando um cliente sai: descarregar o site (zip) e apagar tudo o que é dele, sem tocar nos outros
const fs = require('node:fs');
const path = require('node:path');
const { crc32, inflateRawSync } = require('node:zlib');
const {
  BASE, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, exigir, fazerPedido, fotografia, json, obter, publicar, saudou, servicoDeNotificacoes, texto, verificar,
} = require('./ajudas.cjs');

// Lê um zip (pelo índice do fim) e confirma o CRC de cada ficheiro. Devolve Map nome → { dados, crcCerto }.
function lerZip(zip) {
  const fim = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const total = zip.readUInt16LE(fim + 10);
  let posicao = zip.readUInt32LE(fim + 16);
  const ficheiros = new Map();
  for (let i = 0; i < total; i++) {
    const metodo = zip.readUInt16LE(posicao + 10);
    const crc = zip.readUInt32LE(posicao + 16);
    const comprimido = zip.readUInt32LE(posicao + 20);
    const tamanhoNome = zip.readUInt16LE(posicao + 28);
    const extra = zip.readUInt16LE(posicao + 30);
    const comentario = zip.readUInt16LE(posicao + 32);
    const local = zip.readUInt32LE(posicao + 42);
    const nome = zip.subarray(posicao + 46, posicao + 46 + tamanhoNome).toString('utf8');
    const inicio = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const bruto = zip.subarray(inicio, inicio + comprimido);
    const dados = metodo === 8 ? inflateRawSync(bruto) : bruto;
    ficheiros.set(nome, { dados, crcCerto: crc32(dados) === crc });
    posicao += 46 + tamanhoNome + extra + comentario;
  }
  return ficheiros;
}

executar(async () => {
  const push = await servicoDeNotificacoes();
  const app = await arrancarApp({ env: { URL_PUBLICO: BASE } });
  try {
    // Duas Joanas (a segunda fica joana-silva-2) e o Rui, todos publicados; a primeira Joana com domínio
    for (const [nome, cor] of [['Joana Silva', '#B08D74'], ['Joana Silva', '#4A6B8A'], ['Rui Costa', '#6E5BA8']]) {
      await fazerPedido({ nome }, { foto: await fotografia({ cor }) });
    }
    const admin = await entrarNoPainel();
    const base = abrirBaseDeDados(app);
    const [joana, joana2] = base.bd.prepare("SELECT id, slug FROM clientes WHERE json_extract(dados, '$.nome') = 'Joana Silva' ORDER BY id").all().map((linha) => ({ id: Number(linha.id), slug: linha.slug }));
    const rui = base.cliente('Rui Costa');
    verificar('as duas Joanas têm endereços diferentes', joana.slug === 'joana-silva' && joana2.slug === 'joana-silva-2');
    const guardarJoana = (mudancas) => {
      const atual = base.bd.prepare('SELECT slug, dados FROM clientes WHERE id = ?').get(joana.id);
      const dados = JSON.parse(atual.dados);
      const corpo = { slug: atual.slug };
      for (const [campo, valor] of Object.entries(dados)) corpo[campo] = Array.isArray(valor) && typeof valor[0] !== 'object' && !['perguntasOcultas', 'ordemDasPerguntas'].includes(campo) ? valor.join('\n\n') : valor;
      return obter(`/api/clientes/${joana.id}`, { method: 'PUT', ...json({ ...corpo, ...mudancas }, admin) });
    };
    await guardarJoana({ dominio: 'joana.test', rede: 'sim' });
    for (const cliente of [joana, joana2, rui]) await publicar(admin, cliente.id);

    // A Joana usa a app: um texto, notificações; e há visitas e um pagamento
    const sessao = await entrarComoCliente(admin, joana.id);
    await obter('/api/meu/textos', { method: 'POST', ...json({ titulo: 'Ansiedade nos exames', corpo: 'Um parágrafo.' }, sessao) });
    await obter('/api/meu/notificacoes', { method: 'POST', ...json(push.subscricao('/joana'), sessao) });
    await obter('/api/estatisticas', { method: 'POST', headers: { 'content-type': 'text/plain', 'x-forwarded-for': '198.51.100.1', 'user-agent': 'Mozilla/5.0' }, body: JSON.stringify({ site: joana.slug, tipo: 'visita' }) });
    await obter(`/api/clientes/${joana.id}/pagamentos`, { method: 'POST', ...json({ dia: '2026-01-15', tipo: 'entrada', valor: '149' }, admin) });
    // Sem vagas e na rede: no site publicado aparece "Colegas com vagas"; no site para levar, não
    await obter('/api/meu', { method: 'PATCH', ...json({ vagas: 'nao' }, sessao) });
    let publicado = fs.readFileSync(path.join(app.publicar, joana.slug, 'index.html'), 'utf8');
    verificar('o site publicado tem a rede e conta as visitas', publicado.includes('Colegas com vagas') && publicado.includes('/api/estatisticas'));

    // ---------- A imagem da partilha do link (lib/sites/partilha.js): 1200 × 630, com o desenho do site ----------
    const imagemDaPartilha = (html) => /<meta property="og:image" content="[^"]*\/(partilha-[a-f0-9]{10}\.jpg)">/.exec(html)?.[1];
    const daJoana = imagemDaPartilha(publicado);
    const ficheiroDaPartilha = daJoana && path.join(app.publicar, joana.slug, daJoana);
    const medidas = ficheiroDaPartilha && fs.existsSync(ficheiroDaPartilha) ? await exigir('sharp')(fs.readFileSync(ficheiroDaPartilha)).metadata() : {};
    verificar(
      'o site leva a imagem da partilha do link, com as medidas e o texto alternativo',
      publicado.includes('<meta property="og:image:width" content="1200">') && publicado.includes('<meta property="og:image:alt" content="Joana Silva, ') && publicado.includes('twitter:card'),
    );
    verificar(
      'a imagem existe, com 1200 × 630, em JPEG e leve (o WhatsApp não mostra as de mais de 300 KB)',
      medidas.width === 1200 && medidas.height === 630 && medidas.format === 'jpeg' && fs.statSync(ficheiroDaPartilha).size < 300 * 1024,
      `${medidas.width} × ${medidas.height}, ${ficheiroDaPartilha && fs.existsSync(ficheiroDaPartilha) ? Math.round(fs.statSync(ficheiroDaPartilha).size / 1024) : 0} KB`,
    );
    verificar('e vai também na pasta do domínio', fs.existsSync(path.join(app.dominios, 'joana.test', daJoana ?? '-')));
    await guardarJoana({ frase: 'Psicologia para adultos, em Braga e online.' });
    await publicar(admin, joana.id);
    // (o site publicado agora, para as verificações do zip, mais abaixo)
    publicado = fs.readFileSync(path.join(app.publicar, joana.slug, 'index.html'), 'utf8');
    const depois = imagemDaPartilha(publicado);
    verificar('com outra frase, a imagem muda de nome (as redes não ficam com a antiga em cache)', depois && depois !== daJoana && fs.existsSync(path.join(app.publicar, joana.slug, depois)));

    // ---------- Descarregar o conteúdo (zip): o que é do cliente, não o desenho nem o código do site ----------
    verificar('descarregar sem sessão é recusado', (await obter(`/api/clientes/${joana.id}/zip`)).status === 401);
    let r = await obter(`/api/clientes/${joana.id}/zip`, { headers: { cookie: admin } });
    verificar('o zip descarrega-se', r.status === 200 && r.headers.get('content-type') === 'application/zip' && r.headers.get('content-disposition') === 'attachment; filename="conteudo-joana-silva.zip"');
    const zip = lerZip(Buffer.from(await r.arrayBuffer()));
    const nomes = [...zip.keys()];
    verificar('com os textos, os artigos, os dados e o LEIA-ME', ['LEIA-ME.txt', 'textos.md', 'dados.json', 'artigos/ansiedade-nos-exames.md'].every((nome) => nomes.includes(nome)), nomes.join(', '));
    verificar('com a fotografia', nomes.some((nome) => /^fotografias\/joana-silva-\d+\.jpg$/.test(nome)), nomes.join(', '));
    verificar('sem o desenho nem o código do site', !nomes.some((nome) => /\.(html|css|js|woff2)$/.test(nome)), nomes.join(', '));
    verificar('todos os ficheiros com o CRC certo', [...zip.values()].every((ficheiro) => ficheiro.crcCerto));
    const textos = zip.get('textos.md').dados.toString('utf8');
    verificar('os textos levam o nome, a cédula e os contactos', textos.startsWith('# Joana Silva') && textos.includes('Cédula profissional n.º') && textos.includes('## Contactos'));
    const dados = JSON.parse(zip.get('dados.json').dados.toString('utf8'));
    verificar('os dados levam o conteúdo, sem o que é do serviço', dados.nome === 'Joana Silva' && !('identidade' in dados) && !('rede' in dados) && !('diretorio' in dados), Object.keys(dados).join(', '));
    const leiaMe = zip.get('LEIA-ME.txt').dados.toString('utf8');
    verificar('o LEIA-ME diz que o domínio é dele e que o desenho fica connosco', leiaMe.includes('O domínio joana.test é teu') && leiaMe.includes('O desenho e o código do site são do Consultório Aberto'));
    verificar('descarregar não muda o site publicado', fs.readFileSync(path.join(app.publicar, joana.slug, 'index.html'), 'utf8') === publicado);

    // ---------- O painel mostra as secções ----------
    let pagina = await texto(`/painel/${rui.id}`, admin);
    verificar('o painel de um cliente tem "Cancelar o serviço" e "Pagamentos"', pagina.includes('Cancelar o serviço') && pagina.includes('Descarregar o conteúdo (zip)') && pagina.includes('Registar pagamento'));
    const exemplo = base.bd.prepare("SELECT id FROM clientes WHERE estado = 'exemplo'").get();
    pagina = await texto(`/painel/${exemplo.id}`, admin);
    verificar('o exemplo não se cancela nem paga', !pagina.includes('Cancelar o serviço') && !pagina.includes('Registar pagamento'));

    // ---------- Apagar ----------
    verificar('apagar sem sessão é recusado', (await obter(`/api/clientes/${joana.id}`, { method: 'DELETE' })).status === 401);
    r = await obter(`/api/clientes/${exemplo.id}`, { method: 'DELETE', headers: { cookie: admin } });
    verificar('o exemplo não se apaga', r.status === 400);
    const fotografias = () => fs.readdirSync(path.join(app.dados, 'fotografias'));
    // Cada fotografia tem ao lado o foco e as medidas (<nome>.json), e as versões WebP ficam em dados/derivadas
    const derivadas = () => (fs.existsSync(path.join(app.dados, 'derivadas')) ? fs.readdirSync(path.join(app.dados, 'derivadas')) : []);
    verificar(
      'antes de apagar: uma fotografia de cada Joana, com o foco ao lado, e as versões WebP dela',
      fotografias().filter((nome) => /^joana-silva-.*\.jpg$/.test(nome)).length === 2 &&
        fotografias().some((nome) => /^joana-silva-\d+\.jpg\.json$/.test(nome)) &&
        derivadas().some((nome) => /^joana-silva-\d+-480\.webp$/.test(nome)),
    );
    r = await obter(`/api/clientes/${joana.id}`, { method: 'DELETE', headers: { cookie: admin } });
    verificar('apagar a Joana', r.status === 200 && (await r.json()).ok);
    const conta = (tabela) => base.bd.prepare(`SELECT COUNT(*) AS n FROM ${tabela} WHERE ${tabela === 'clientes' ? 'id' : 'cliente_id'} = ?`).get(joana.id).n;
    verificar('saiu da base de dados, com as notificações, as estatísticas e os pagamentos', ['clientes', 'subscricoes_clientes', 'estatisticas', 'pagamentos'].every((tabela) => conta(tabela) === 0));
    verificar('a fotografia dela foi apagada e a da outra Joana ficou', !fotografias().some((nome) => /^joana-silva-\d+\.jpg$/.test(nome)) && fotografias().some((nome) => /^joana-silva-2-\d+\.jpg$/.test(nome)));
    verificar(
      'e o foco e as versões WebP dela também (as da outra Joana ficam)',
      !fotografias().some((nome) => /^joana-silva-\d+\.jpg\.json$/.test(nome)) &&
        !derivadas().some((nome) => /^joana-silva-\d+-\d+\.webp$/.test(nome)) &&
        fotografias().some((nome) => /^joana-silva-2-\d+\.jpg\.json$/.test(nome)),
    );
    verificar('o site saiu do ar', !fs.existsSync(path.join(app.publicar, joana.slug)) && !fs.existsSync(path.join(app.dominios, 'joana.test')));
    verificar('o domínio deixa de ter certificado', (await obter('/api/dominio-permitido?domain=joana.test')).status === 404);
    verificar('o site e a rede dão 404', (await obter(`/${joana.slug}/`)).status === 404 && (await obter(`/rede/${joana.slug}`)).status === 404);
    verificar('a página dela no painel dá 404', (await obter(`/painel/${joana.id}`, { headers: { cookie: admin } })).status === 404);
    verificar('a sessão dela na app deixa de servir', !saudou(await texto('/meu/', sessao), 'Joana'));
    verificar('a outra Joana e o Rui continuam publicados', fs.existsSync(path.join(app.publicar, joana2.slug, 'index.html')) && fs.existsSync(path.join(app.publicar, rui.slug, 'index.html')));
    pagina = await texto('/psicologos');
    // Conta os títulos dos cartões: o nome também vai nos dados do React, dentro da página
    verificar('o diretório já não a mostra', pagina.split('<h3>Joana Silva</h3>').length === 2 && pagina.includes('<h3>Rui Costa</h3>'));
    verificar('apagar outra vez dá 404', (await obter(`/api/clientes/${joana.id}`, { method: 'DELETE', headers: { cookie: admin } })).status === 404);
    base.fechar();
  } finally {
    await app.parar();
    await push.fechar();
  }
});
