// O aspeto de cada site (estilo, cor e letra), o logótipo, as fotografias do consultório e os sites de clínicas, com a equipa
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const sharp = require('sharp');
const {
  APP, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fotografia, guardarNoPainel, json, obter, publicar, texto, verificar,
} = require('./ajudas.cjs');

const RESPOSTAS = {
  titulo: 'Psicóloga clínica', cedula: '11111', onde: 'consultorio', cidade: 'Braga', morada: 'Rua A, 1, 4700-001 Braga', paraQuem: ['Adultos'], areas: ['Ansiedade'],
  duracao: '50', preco: '55', telefone: '912345678', mesmoWhatsapp: true, whatsapp: '', email: 'teste@example.com', vagas: 'sim', rede: 'nao', sobre: '',
  ers: 'E123456', nif: '123456789',
};

// Um pedido com imagens: o logótipo e as fotografias do consultório vão como ficheiros, com as respostas
async function pedido(respostas, { logotipo = null, galeria = [] } = {}) {
  const formulario = new FormData();
  formulario.append('respostas', JSON.stringify({ ...RESPOSTAS, ...respostas }));
  formulario.append('consentimento', 'sim');
  if (logotipo) formulario.append('logotipo', new Blob([logotipo], { type: 'image/png' }), 'logotipo.png');
  for (const foto of galeria) formulario.append('galeria', new Blob([foto], { type: 'image/jpeg' }), 'espaco.jpg');
  const resposta = await obter('/api/pedidos', { method: 'POST', body: formulario });
  return { status: resposta.status, corpo: await resposta.json() };
}

// Um logótipo com fundo transparente
const logotipoPng = () => sharp({ create: { width: 800, height: 300, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: Buffer.from('<svg width="800" height="300"><circle cx="150" cy="150" r="120" fill="#2F6B57"/></svg>') }])
  .png()
  .toBuffer();

const lerPublicado = (app, slug, ficheiro = 'index.html') => fs.readFileSync(path.join(app.publicar, slug, ficheiro), 'utf8');

executar(async () => {
  // ---------- As cores: todas se leem bem (4,5:1 ou mais), em cada uso ----------
  const { CORES } = await import(pathToFileURL(path.join(APP, 'src/lib/aspeto.js')).href);
  const luminancia = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contraste = (a, b) => {
    const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
    return (claro + 0.05) / (escuro + 0.05);
  };
  const fracas = CORES.filter(
    (cor) => contraste('#FFFFFF', cor.cor) < 4.5 || contraste(cor.corTexto, '#FAF7F2') < 4.5 || contraste(cor.corTexto, cor.corClara) < 4.5 || contraste(cor.corClara, '#151C2E') < 4.5,
  );
  verificar('as 8 cores têm contraste de 4,5:1 nos botões, no texto e no estilo escuro', CORES.length === 8 && !fracas.length, fracas.map((cor) => cor.valor).join(', '));

  const app = await arrancarApp();
  let base;
  try {
    // ---------- A pré-visualização do /comecar mostra o aspeto escolhido ----------
    let r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Ana Aspeto', estilo: 'escuro', cor: 'pinho', letra: 'suave' } }) });
    let html = await r.text();
    verificar('a pré-visualização tem o estilo, a letra e a cor escolhidos', html.includes('data-estilo="escuro"') && html.includes('data-letra="suave"') && html.includes('--acento: #2F6B57'));
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Ana Aspeto', estilo: 'inventado' } }) });
    verificar('um estilo que não existe fica o claro', (await r.text()).includes('data-estilo="claro"'));
    verificar('e o pedido também fica com o claro (o estilo já não se escolhe no /comecar: são as propostas)', (await pedido({ nome: 'Estilo Errado', estilo: 'inventado' })).status === 200);

    // ---------- A secção "Experimenta" da página principal ----------
    html = await texto('/');
    verificar(
      'a página principal deixa experimentar o nome, os 4 estilos e as 8 cores',
      html.includes('id="experimenta"') && html.includes('id="e-nome"') && (html.match(/name="estilo"/g) ?? []).length === 4 && (html.match(/name="cor"/g) ?? []).length === 8,
    );
    verificar('com o script que pede o site e leva ao /comecar', html.includes('data-experimenta') && html.includes("fetch('/api/pre-visualizar-pedido'") && html.includes('href="/comecar" data-continuar'));
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Joana Silva', estilo: 'fotografia' }, fotografiasDoExemplo: true }) });
    html = await r.text();
    verificar(
      'o site da experiência tem as fotografias do consultório do exemplo, mas não o retrato com outro nome',
      html.includes('src="/api/fotografias/ines-exemplo-1.jpg"') && !html.includes('ines-exemplo-5.jpg') && html.includes('Joana Silva'),
    );
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Inês Exemplo', estilo: 'fotografia' }, fotografiasDoExemplo: true }) });
    verificar('o retrato só aparece com o nome da Inês', (await r.text()).includes('src="/api/fotografias/ines-exemplo-5.jpg"'));
    verificar('e as fotografias do exemplo abrem', (await obter('/api/fotografias/ines-exemplo-1.jpg')).status === 200);

    // ---------- Um pedido com logótipo e fotografias do consultório, no estilo "Fotografia" ----------
    const [foto1, foto2] = await Promise.all([fotografia({ largura: 1600, altura: 1200, cor: '#C8B89A' }), fotografia({ largura: 1600, altura: 1200, cor: '#9FB3A8' })]);
    r = await pedido({ nome: 'Rita Fotografias', estilo: 'fotografia', cor: 'terracota', letra: 'moderna' }, { logotipo: await logotipoPng(), galeria: [foto1, foto2] });
    verificar('o pedido com logótipo e fotografias do consultório entra', r.status === 200, JSON.stringify(r.corpo));
    base = abrirBaseDeDados(app);
    let rita = base.cliente('Rita Fotografias');
    verificar('guarda o logótipo em PNG e as duas fotografias', /\.png$/.test(rita.dados.logotipo) && rita.dados.galeria.length === 2 && rita.dados.estilo === 'fotografia');
    const admin = await entrarNoPainel();
    await publicar(admin, rita.id);
    html = lerPublicado(app, rita.slug);
    verificar('o logótipo fica no cabeçalho, no lugar do nome', html.includes('class="topo__logotipo"') && html.includes(`src="${rita.dados.logotipo}"`));
    verificar('com o tom dele: este, verde-escuro, mal se via no estilo escuro', rita.dados.logotipoTom === 'escuro' && html.includes('data-tom="escuro"'), rita.dados.logotipoTom);
    verificar('a primeira fotografia fica em grande na abertura', html.includes('class="heroi heroi--fotografia"') && html.includes('class="heroi__fundo"'));
    verificar('sem retrato, o arco das iniciais sai', !html.includes('class="heroi__foto"') && html.includes('heroi__grelha--texto'));
    verificar('as fotografias do consultório têm a secção delas', html.includes('id="espaco"') && html.includes('O consultório, fotografia 2 de 2'));
    verificar('com a cor e a letra escolhidas', html.includes('--acento: #B0503A') && html.includes('data-letra="moderna"'));
    verificar(
      'o site publicado tem o pedido de marcação em 3 toques, e o script que o abre',
      html.includes('<dialog class="pedido" id="pedido"') && html.includes('data-whatsapp="351912345678"') && html.includes('pedido.showModal()'),
    );
    verificar(
      'só pergunta o que faz sentido: só com adultos e só no consultório, nem "para quem" nem "onde"',
      html.includes('name="primeira"') && html.includes('name="horas"') && !html.includes('name="para"') && !html.includes('name="onde"'),
    );
    const pasta = path.join(app.publicar, rita.slug);
    const { width: largura, height: altura } = await sharp(path.join(pasta, rita.dados.logotipo)).metadata();
    verificar('o logótipo fica sem as margens transparentes à volta (só o círculo, 240 × 240)', Math.abs(largura - 240) <= 2 && Math.abs(altura - 240) <= 2, `${largura} × ${altura}`);
    verificar('o site publicado leva as imagens, e as fotografias também em WebP', [rita.dados.logotipo, ...rita.dados.galeria].every((nome) => fs.existsSync(path.join(pasta, nome))) && fs.readdirSync(pasta).filter((nome) => nome.endsWith('.webp')).length === 4);
    verificar('as imagens de um site publicado abrem para toda a gente', (await obter(`/api/fotografias/${rita.dados.galeria[0]}`)).status === 200 && (await obter(`/api/fotografias/${rita.dados.logotipo}`)).status === 200);
    verificar('as de quem não as tem, não', (await obter(`/api/fotografias/${rita.slug}-1.jpg`)).status === 404);

    // ---------- Na app: juntar, pôr em primeiro e tirar fotografias do consultório ----------
    const sessao = await entrarComoCliente(admin, rita.id);
    const juntar = async (tipo, conteudo, extra = {}) => {
      const formulario = new FormData();
      formulario.append('tipo', tipo);
      for (const [nome, valor] of Object.entries(extra)) formulario.append(nome, valor);
      formulario.append('ficheiro', new Blob([conteudo], { type: 'image/jpeg' }), 'f.jpg');
      return obter('/api/meu/imagens', { method: 'POST', body: formulario, headers: { cookie: sessao } });
    };
    for (const cor of ['#AAAAAA', '#BBBBBB']) await juntar('galeria', await fotografia({ largura: 1200, altura: 900, cor }));
    r = await juntar('galeria', await fotografia({ largura: 1200, altura: 900, cor: '#CCCCCC' }));
    verificar('na app, o consultório tem até 4 fotografias', r.status === 400 && (await r.json()).erro.includes('até 4'));
    rita = base.cliente('Rita Fotografias');
    const ultima = rita.dados.galeria[3];
    await obter('/api/meu/imagens', { method: 'PATCH', ...json({ nome: ultima }, sessao) });
    rita = base.cliente('Rita Fotografias');
    verificar('pôr em primeiro muda a fotografia da abertura, e o site atualiza-se', rita.dados.galeria[0] === ultima && lerPublicado(app, rita.slug).includes(`src="${ultima}" alt="" width="1200"`));
    // Um logótipo branco (um símbolo e duas linhas de texto) fica numa placa escura nos estilos claros; um com fundo
    // próprio (sem transparência), sem placa
    const logotipoBranco = await sharp({ create: { width: 600, height: 200, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([
        {
          input: Buffer.from(
            '<svg width="600" height="200"><circle cx="100" cy="100" r="70" fill="#FFFFFF"/><rect x="200" y="70" width="360" height="24" rx="12" fill="#FFFFFF"/><rect x="200" y="110" width="260" height="24" rx="12" fill="#FFFFFF"/></svg>',
          ),
        },
      ])
      .png()
      .toBuffer();
    await juntar('logotipo', logotipoBranco);
    verificar(
      'na app, um logótipo branco fica com o tom claro (placa escura nos estilos claros)',
      base.cliente('Rita Fotografias').dados.logotipoTom === 'claro' && lerPublicado(app, rita.slug).includes('data-tom="claro"'),
      base.cliente('Rita Fotografias').dados.logotipoTom,
    );
    await juntar('logotipo', await fotografia({ largura: 600, altura: 200, cor: '#14352D' }));
    verificar('e um com fundo próprio vê-se em qualquer fundo: sem placa', base.cliente('Rita Fotografias').dados.logotipoTom === '' && !lerPublicado(app, rita.slug).includes('data-tom='));
    await obter('/api/meu/imagens', { method: 'DELETE', ...json({ tipo: 'logotipo' }, sessao) });
    verificar('tirar o logótipo põe o nome de volta no cabeçalho', !base.cliente('Rita Fotografias').dados.logotipo && lerPublicado(app, rita.slug).includes('class="topo__nome-principal"'));

    // ---------- O aspeto muda-se na app ----------
    const campos = Object.fromEntries(['telefone', 'whatsapp', 'email', 'consultasOnde', 'online', 'cidade', 'morada', 'duracao', 'preco', 'frase', 'apresentacao', 'areas', 'sobre'].map((nome) => [nome, rita.dados[nome]]));
    r = await obter('/api/meu/site', { method: 'PUT', ...json({ ...campos, areas: rita.dados.areas.join('\n'), sobre: rita.dados.sobre.join('\n\n'), estilo: 'minimal', cor: 'azul', letra: 'classica' }, sessao) });
    verificar('o cliente muda o estilo, a cor e a letra na app', r.status === 200 && lerPublicado(app, rita.slug).includes('data-estilo="minimal"') && lerPublicado(app, rita.slug).includes('--acento: #2C6E9E'));
    r = await obter('/api/meu/site', { method: 'PUT', ...json({ ...campos, areas: rita.dados.areas.join('\n'), sobre: rita.dados.sobre.join('\n\n'), pedidoGuiado: 'nao' }, sessao) });
    verificar(
      'e pode desligar o pedido de marcação: o botão volta a abrir logo o WhatsApp',
      r.status === 200 && !lerPublicado(app, rita.slug).includes('id="pedido"') && lerPublicado(app, rita.slug).includes('data-estilo="minimal"'),
    );

    // ---------- Uma clínica, pelo /comecar ----------
    r = await pedido({ tipo: 'clinica', nome: 'Clínica Sem Equipa', titulo: 'Clínica de psicologia', cedula: '', equipa: [] });
    verificar('uma clínica sem ninguém na equipa não entra', r.status === 400 && r.corpo.erros.equipa);
    const equipa = [
      { nome: 'Ana Primeira', titulo: 'Psicóloga clínica', cedula: '22222' },
      { nome: 'Bruno Segundo', titulo: 'Psicólogo', cedula: '33333' },
    ];
    r = await pedido({ tipo: 'clinica', nome: 'Clínica Mente Serena', titulo: 'Clínica de psicologia', cedula: '', equipa, entidade: 'Mente Serena, Lda.', licenca: '' });
    verificar('a clínica com equipa entra', r.status === 200, JSON.stringify(r.corpo));
    let clinica = base.cliente('Clínica Mente Serena');
    verificar('guarda a equipa, a empresa e nenhuma cédula própria', clinica.dados.tipo === 'clinica' && clinica.dados.equipa.length === 2 && clinica.dados.entidade === 'Mente Serena, Lda.' && clinica.dados.cedula === '');
    await publicar(admin, clinica.id);
    html = lerPublicado(app, clinica.slug);
    verificar('o site tem a equipa, cada um com a cédula e a ordem', html.includes('id="equipa"') && html.includes('Ana Primeira') && html.includes('Cédula profissional n.º 33333, Ordem dos Psicólogos Portugueses'));
    verificar('sem fotografia, cada um tem as iniciais (do primeiro e do último nome)', html.includes('<div class="iniciais" aria-hidden="true">AP</div>') && html.includes('<div class="iniciais" aria-hidden="true">BS</div>'));
    verificar('e fala no plural', html.includes('Como podemos ajudar') && html.includes('Sobre nós') && html.includes('Aceitamos novos pacientes'));
    verificar('a identificação no rodapé é a da empresa', html.includes('Mente Serena, Lda. (Clínica Mente Serena)') && html.includes('Na equipa, os psicólogos são membros da Ordem dos Psicólogos Portugueses (Portugal). A cédula de cada um está em «A equipa».') && html.includes('NIF 123456789.'));
    verificar('sem a cédula de uma pessoa nos selos', html.includes('Equipa de 2 psicólogos') && !html.includes('Cédula profissional n.º </li>'));
    verificar('numa clínica, o pedido de marcação pergunta com quem, e fala no plural', html.includes('data-frase="com Ana Primeira"') && html.includes('já tive consultas convosco'));
    html = lerPublicado(app, clinica.slug, 'privacidade.html');
    verificar('o aviso de privacidade é da empresa, no plural', html.includes('Mente Serena, Lda., NIF 123456789.') && html.includes('só por nossa conta'));
    verificar('o cartão de contacto é de uma organização', lerPublicado(app, clinica.slug, 'contacto.vcf').includes('ORG:Clínica Mente Serena') && !lerPublicado(app, clinica.slug, 'contacto.vcf').includes('Cédula'));
    verificar('no diretório, a clínica diz quantos são e o registo na ERS', (await texto('/psicologos')).includes('Clínica com 2 psicólogos · Registo na ERS n.º E123456'));

    // ---------- A app de uma clínica: o nome inteiro e o plural, como no site ----------
    html = await texto('/meu/', await entrarComoCliente(admin, clinica.id));
    verificar(
      'a app da clínica cumprimenta pelo nome inteiro e as vagas vão no plural',
      html.includes('Olá, <!-- -->Clínica Mente Serena') || html.includes('Olá, Clínica Mente Serena'),
      html.match(/Olá, [^<]*(<!-- -->)?[^<]*/)?.[0],
    );
    verificar('com "Aceitamos novos pacientes" e o site da clínica', html.includes('Aceitamos novos pacientes') && !html.includes('Aceito novos pacientes') && html.includes('Editar o site'));
    verificar('a imagem para partilhar não leva uma cédula vazia', !html.includes('Cédula n.º  ·') && !html.includes('Cédula n.º · '));

    // ---------- O preço de uma clínica: até 5 profissionais; cada um a mais soma 30 € ----------
    html = await texto(`/painel/${clinica.id}`, admin);
    verificar('o painel sugere a entrada de uma clínica (499 €)', /id="pagamento-valor"[^>]*value="499"/.test(html));
    const sete = Array.from({ length: 7 }, (_, i) => ({ nome: `Pessoa ${i + 1}`, titulo: 'Psicólogo', cedula: String(40000 + i) }));
    r = await guardarNoPainel(admin, base, 'Clínica Mente Serena', { equipa: sete });
    verificar('o painel guarda a equipa', r.status === 200 && base.cliente('Clínica Mente Serena').dados.equipa.length === 7);
    await obter(`/api/clientes/${clinica.id}/pagamentos`, { method: 'POST', ...json({ dia: new Date().toISOString().slice(0, 10), tipo: 'entrada', valor: '499' }, admin) });
    verificar('com 7 profissionais, a anuidade é 249 € + 2 × 30 €', /id="pagamento-valor"[^>]*value="309"/.test(await texto(`/painel/${clinica.id}`, admin)));
    r = await guardarNoPainel(admin, base, 'Clínica Mente Serena', { equipa: [{ nome: 'Sem Cédula', titulo: 'Psicólogo', cedula: '' }] });
    verificar('cada profissional precisa da cédula', r.status === 400 && r.corpo.erros.equipa.includes('cédula'));

    // ---------- A fotografia de um profissional, e os documentos de cada um ----------
    clinica = base.cliente('Clínica Mente Serena');
    const segundo = clinica.dados.equipa[1];
    const formulario = new FormData();
    formulario.append('tipo', 'equipa');
    formulario.append('membro', segundo.id);
    formulario.append('ficheiro', new Blob([await fotografia()], { type: 'image/jpeg' }), 'f.jpg');
    r = await obter(`/api/clientes/${clinica.id}/imagens`, { method: 'POST', body: formulario, headers: { cookie: admin } });
    clinica = base.cliente('Clínica Mente Serena');
    verificar('o painel junta a fotografia de um profissional', r.status === 200 && Boolean(clinica.dados.equipa[1].fotografia));
    r = await guardarNoPainel(admin, base, 'Clínica Mente Serena', { equipa: clinica.dados.equipa.map(({ fotografia: _, ...membro }) => membro) });
    verificar('guardar a equipa outra vez não lhe tira a fotografia', r.status === 200 && Boolean(base.cliente('Clínica Mente Serena').dados.equipa[1].fotografia));
    await publicar(admin, clinica.id);
    verificar('e ela aparece na equipa do site', lerPublicado(app, clinica.slug).includes(`alt="Fotografia de ${segundo.nome}"`));
    const sessaoClinica = await entrarComoCliente(admin, clinica.id);
    html = await texto(`/meu/imprimir/consentimento?membro=${segundo.id}`, sessaoClinica);
    verificar('o consentimento sai em nome do psicólogo escolhido', html.includes(`${segundo.nome}, ${segundo.titulo}, membro da Ordem dos Psicólogos Portugueses com a cédula profissional n.º ${segundo.cedula}`) && html.includes('Para quem:'));
    html = await texto('/meu/imprimir/privacidade-pacientes', sessaoClinica);
    verificar('no aviso aos pacientes, quem trata os dados é a clínica', html.includes('Mente Serena, Lda., NIF 123456789.'));
    html = await texto('/meu/imprimir/cartoes', sessaoClinica);
    verificar('os cartões da clínica não têm a linha da cédula', html.includes('Clínica Mente Serena') && !html.includes('Cédula n.º'));

    // ---------- O site de exemplo ----------
    html = await texto('/exemplo');
    const [primeira] = JSON.parse(fs.readFileSync(path.join(APP, 'modelos', 'exemplo.json'), 'utf8')).galeria;
    verificar('o site de exemplo tem fotografias do consultório e a abertura em grande', html.includes('heroi--fotografia') && html.includes('id="espaco"') && html.includes(primeira));
    verificar('e o pedido de marcação a funcionar, para quem o experimenta', html.includes('id="pedido"') && html.includes('pedido.showModal()'));
    verificar('e as fotografias dele abrem', (await obter(`/api/fotografias/${primeira}`)).status === 200);
    verificar('tem uma faixa a dizer que é um exemplo, em cada página', html.includes('class="faixa-exemplo"') && (await texto('/exemplo/privacidade')).includes('Este é um site de exemplo'));
    const { fotografia: retrato } = JSON.parse(fs.readFileSync(path.join(APP, 'modelos', 'exemplo.json'), 'utf8'));
    verificar('e o retrato da Inês, de uma modelo do Pexels', html.includes(`src="/api/fotografias/${retrato}"`) && (await obter(`/api/fotografias/${retrato}`)).status === 200);
  } finally {
    base?.fechar();
    await app.parar();
  }
});
