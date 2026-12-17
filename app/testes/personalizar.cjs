// O aspeto de cada site (a identidade: a família, a cor e a abertura), o logótipo, as fotografias do consultório e os sites
// de clínicas, com a equipa
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const {
  APP, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fotografia, guardarNoPainel, json, obter, publicar, saudou, texto, verificar,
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

// Uma proposta do /comecar, em Editorial (as outras famílias têm o teste familias)
const EDITORIAL = { familia: 'editorial', semente: 'teste', matiz: 160, croma: 0.08, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio: 'tipografico' } };
const emEditorial = (inicio) => ({ ...EDITORIAL, variantes: { inicio } });
// O tom do logótipo no cabeçalho (data-tom), se o tiver
const tomDoLogotipoNoSite = (html) => html.match(/<img class="topo__logotipo"[^>]*>/)?.[0].match(/data-tom="(\w+)"/)?.[1] ?? '';

executar(async () => {
  const app = await arrancarApp();
  let base;
  try {
    // ---------- A pré-visualização do /comecar mostra a proposta escolhida ----------
    let r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Ana Aspeto', identidade: { ...EDITORIAL, familia: 'mosaico' } } }) });
    let html = await r.text();
    verificar('a pré-visualização tem a família escolhida', html.includes('data-familia="mosaico"'));
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Ana Aspeto', estilo: 'escuro', cor: 'pinho' } }) });
    verificar('respostas guardadas antes das propostas (o estilo e a cor) passam à família mais parecida', (await r.text()).includes('data-familia="editorial"'));
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Ana Aspeto', identidade: { familia: 'inventada' } } }) });
    verificar('uma família que não existe fica com a primeira proposta', /data-familia="[a-z]+"/.test(await r.text()));
    verificar('e o pedido com um estilo antigo que não existe entra na mesma', (await pedido({ nome: 'Estilo Errado', estilo: 'inventado' })).status === 200);

    // ---------- A secção "Experimenta" da página principal ----------
    html = await texto('/');
    // Os cartões das propostas: a identidade de cada um (em data-identidade), o monograma (o que se vê enquanto a
    // miniatura do site não chega) e qual está escolhido
    const cartoes = (pagina) =>
      [
        ...pagina.matchAll(
          /<div class="experimenta__cartao"[^>]*><span class="experimenta__miniatura" aria-hidden="true" inert><span class="experimenta__monograma">(<svg[\s\S]*?<\/svg>)<\/span><\/span><button type="button" class="experimenta__proposta" aria-pressed="(true|false)" data-identidade="([^"]+)">/g,
        ),
      ].map(([, monograma, escolhido, identidade]) => ({
        escolhido: escolhido === 'true',
        identidade: JSON.parse(identidade.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')),
        monograma,
      }));
    const doExemplo = cartoes(html);
    verificar(
      'a página principal deixa experimentar o nome, com três propostas já feitas (o monograma do exemplo, cada uma noutra família)',
      html.includes('id="experimenta"') && html.includes('id="e-nome"') && doExemplo.length === 3 && doExemplo.every((c) => c.monograma) && new Set(doExemplo.map((c) => c.identidade.familia)).size === 3,
      JSON.stringify(doExemplo.map((c) => c.identidade.familia)),
    );
    verificar('a primeira escolhida, e sem os botões das famílias e das cores de antes', doExemplo.map((c) => c.escolhido).join() === 'true,false,false' && !html.includes('name="familia"') && !html.includes('data-surpresa'));
    verificar('e o "Outras três"', html.includes('data-outras') && html.includes('Outras três</button>'));
    verificar(
      'cada proposta com a miniatura do site, num quadro que o script põe fora do botão, sem se poder mexer lá dentro',
      html.includes("document.createElement('iframe')") &&
        html.includes("miniatura.setAttribute('sandbox', 'allow-same-origin')") &&
        html.includes('miniatura.tabIndex = -1') &&
        !/<button[^>]*experimenta__proposta[^>]*>(?:(?!<\/button>)[\s\S])*<iframe/.test(html),
    );
    verificar(
      'com o script que pede as propostas e o site, e leva ao /comecar',
      html.includes('data-experimenta') && html.includes('fetch(`/api/experimenta?') && html.includes("fetch('/api/pre-visualizar-pedido'") && html.includes('href="/comecar" data-continuar'),
    );
    const daJoana = cartoes(await texto('/api/experimenta?nome=Joana%20Silva&ronda=0&escolhida=0'));
    verificar(
      'o nome escrito vira monograma: outras iniciais, outros monogramas, sempre em três famílias',
      daJoana.length === 3 && daJoana.every((c, i) => c.monograma && c.monograma !== doExemplo[i].monograma) && new Set(daJoana.map((c) => c.identidade.familia)).size === 3,
    );
    verificar('o mesmo nome dá sempre as mesmas propostas', JSON.stringify(cartoes(await texto('/api/experimenta?nome=Joana%20Silva'))) === JSON.stringify(daJoana));
    const outrasDaJoana = cartoes(await texto('/api/experimenta?nome=Joana%20Silva&ronda=1&escolhida=2'));
    verificar(
      '"Outras três" dá outras cores, e a escolhida fica no mesmo lugar',
      outrasDaJoana.length === 3 && outrasDaJoana.some((c, i) => c.identidade.matiz !== daJoana[i].identidade.matiz) && outrasDaJoana.map((c) => c.escolhido).join() === 'false,false,true',
    );
    const semNome = cartoes(await texto('/api/experimenta?nome=%20%20&ronda=-3&escolhida=9'));
    verificar('sem nome, ficam as do exemplo; e uma ronda ou uma escolha fora do sítio não partem nada', JSON.stringify(semNome.map((c) => c.monograma)) === JSON.stringify(doExemplo.map((c) => c.monograma)) && semNome[2].escolhido);
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Joana Silva', identidade: daJoana[1].identidade }, fotografiasDoExemplo: true }) });
    verificar('a proposta escolhida vai tal e qual para o site da experiência', (await r.text()).includes(`data-familia="${daJoana[1].identidade.familia}"`));
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Joana Silva', identidade: emEditorial('retrato') }, fotografiasDoExemplo: true }) });
    html = await r.text();
    verificar(
      'o site da experiência tem as fotografias do consultório do exemplo, mas não o retrato com outro nome',
      html.includes('src="/api/fotografias/ines-exemplo-1.jpg"') && !html.includes('ines-exemplo-5.jpg') && html.includes('Joana Silva'),
    );
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Inês Exemplo', identidade: emEditorial('retrato') }, fotografiasDoExemplo: true }) });
    verificar('o retrato só aparece com o nome da Inês', (await r.text()).includes('src="/api/fotografias/ines-exemplo-5.jpg"'));
    verificar('e as fotografias do exemplo abrem', (await obter('/api/fotografias/ines-exemplo-1.jpg')).status === 200);

    // ---------- Um pedido com logótipo e fotografias do consultório, com a sala na abertura ----------
    const [foto1, foto2] = await Promise.all([fotografia({ largura: 1600, altura: 1200, cor: '#C8B89A' }), fotografia({ largura: 1600, altura: 1200, cor: '#9FB3A8' })]);
    r = await pedido({ nome: 'Rita Fotografias', identidade: emEditorial('sala') }, { logotipo: await logotipoPng(), galeria: [foto1, foto2] });
    verificar('o pedido com logótipo e fotografias do consultório entra', r.status === 200, JSON.stringify(r.corpo));
    base = abrirBaseDeDados(app);
    let rita = base.cliente('Rita Fotografias');
    verificar('guarda o logótipo em PNG, as duas fotografias e a proposta', /\.png$/.test(rita.dados.logotipo) && rita.dados.galeria.length === 2 && rita.dados.identidade?.familia === 'editorial');
    const admin = await entrarNoPainel();
    await publicar(admin, rita.id);
    html = lerPublicado(app, rita.slug);
    verificar('o logótipo fica no cabeçalho, no lugar do nome', html.includes('class="topo__logotipo"') && html.includes(`src="${rita.dados.logotipo}"`) && !html.includes('class="topo__nome"'));
    verificar('com o tom dele: este, verde-escuro, vê-se no cabeçalho claro, sem placa', rita.dados.logotipoTom === 'escuro' && tomDoLogotipoNoSite(html) === 'escuro', rita.dados.logotipoTom);
    verificar('a primeira fotografia fica em grande na abertura, sem retrato', html.includes('class="capa capa--sala"') && html.includes('class="capa__sala"') && !html.includes('capa__retrato'));
    verificar('as outras fotografias do consultório têm a secção delas', html.includes('id="caminho"') && html.includes(`O consultório de ${rita.dados.nome}, fotografia 2 de 2`));
    verificar('na família e com a cor escolhidas', html.includes('data-familia="editorial"') && html.includes('href="familias/editorial.css"') && rita.dados.identidade.matiz === 160);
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
    verificar('o site publicado leva as imagens, e as fotografias também em WebP', [rita.dados.logotipo, ...rita.dados.galeria].every((nome) => fs.existsSync(path.join(pasta, nome))) && rita.dados.galeria.every((nome) => ['480', '860'].every((largura) => fs.existsSync(path.join(pasta, nome.replace(/[.]jpg$/, `-${largura}.webp`))))));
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
    verificar('pôr em primeiro muda a fotografia da abertura, e o site atualiza-se', rita.dados.galeria[0] === ultima && lerPublicado(app, rita.slug).includes(`src="${ultima}" alt="" width="1200"`), lerPublicado(app, rita.slug).match(/<figure class="capa__sala">.{0,400}/s)?.[0]);
    // Um logótipo branco (um símbolo e duas linhas de texto) fica numa placa escura (os cabeçalhos são claros); um com
    // fundo próprio (sem transparência), sem placa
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
      'na app, um logótipo branco fica com o tom claro (numa placa escura)',
      base.cliente('Rita Fotografias').dados.logotipoTom === 'claro' && tomDoLogotipoNoSite(lerPublicado(app, rita.slug)) === 'claro',
      base.cliente('Rita Fotografias').dados.logotipoTom,
    );
    await juntar('logotipo', await fotografia({ largura: 600, altura: 200, cor: '#14352D' }));
    verificar('e um com fundo próprio vê-se em qualquer fundo: sem placa', base.cliente('Rita Fotografias').dados.logotipoTom === '' && lerPublicado(app, rita.slug).includes('class="topo__logotipo"') && tomDoLogotipoNoSite(lerPublicado(app, rita.slug)) === '');
    await obter('/api/meu/imagens', { method: 'DELETE', ...json({ tipo: 'logotipo' }, sessao) });
    // Na página inicial, o nome do cabeçalho fica só para os leitores de ecrã (topo__nome--na-capa, desde 9/11/2026)
    verificar('tirar o logótipo põe o nome de volta no cabeçalho', !base.cliente('Rita Fotografias').dados.logotipo && lerPublicado(app, rita.slug).includes('<span class="topo__nome'));

    // ---------- Na app, o pedido de marcação desliga-se (o aspeto tem o teste aspeto) ----------
    const campos = Object.fromEntries(['telefone', 'whatsapp', 'email', 'consultasOnde', 'online', 'cidade', 'morada', 'duracao', 'preco', 'frase', 'apresentacao', 'areas', 'sobre'].map((nome) => [nome, rita.dados[nome]]));
    r = await obter('/api/meu/site', { method: 'PUT', ...json({ ...campos, areas: rita.dados.areas.join('\n'), sobre: (rita.dados.sobre ?? []).join('\n\n'), pedidoGuiado: 'nao' }, sessao) });
    verificar(
      'na app, o pedido de marcação desliga-se: o botão volta a abrir logo o WhatsApp, e o aspeto fica',
      r.status === 200 && !lerPublicado(app, rita.slug).includes('id="pedido"') && lerPublicado(app, rita.slug).includes('data-familia="editorial"'),
    );

    // ---------- Uma clínica, pelo /comecar ----------
    r = await pedido({ tipo: 'clinica', nome: 'Clínica Sem Equipa', titulo: 'Clínica de psicologia', cedula: '', equipa: [] });
    verificar('uma clínica sem ninguém na equipa não entra', r.status === 400 && r.corpo.erros.equipa);
    const equipa = [
      { nome: 'Ana Primeira', titulo: 'Psicóloga clínica', cedula: '22222' },
      { nome: 'Bruno Segundo', titulo: 'Psicólogo', cedula: '33333' },
    ];
    r = await pedido({ tipo: 'clinica', nome: 'Clínica Mente Serena', titulo: 'Clínica de psicologia', cedula: '', equipa, entidade: 'Mente Serena, Lda.', licenca: '', identidade: emEditorial('tipografico') });
    verificar('a clínica com equipa entra', r.status === 200, JSON.stringify(r.corpo));
    let clinica = base.cliente('Clínica Mente Serena');
    verificar('guarda a equipa, a empresa e nenhuma cédula própria', clinica.dados.tipo === 'clinica' && clinica.dados.equipa.length === 2 && clinica.dados.entidade === 'Mente Serena, Lda.' && clinica.dados.cedula === '');
    await publicar(admin, clinica.id);
    html = lerPublicado(app, clinica.slug);
    verificar('o site tem a equipa, cada um com a cédula e a ordem', html.includes('id="equipa"') && html.includes('Ana Primeira') && html.includes('Cédula profissional n.º 33333, Ordem dos Psicólogos Portugueses'));
    verificar('sem fotografia, cada um tem as iniciais (do primeiro e do último nome)', html.includes('<div class="membro__iniciais" aria-hidden="true">AP</div>') && html.includes('<div class="membro__iniciais" aria-hidden="true">BS</div>'));
    verificar('e fala no plural', html.includes('Como podemos ajudar') && html.includes('Sobre nós') && html.includes('Aceitamos novos pacientes'));
    // Um site novo não mostra esta pergunta (lib/pedido/profissao.js, perguntasTiradas): a clínica volta a pô-la
    const jaLaEstava = html.includes('E se não me sentir à vontade?');
    await guardarNoPainel(admin, base, 'Clínica Mente Serena', { perguntasOcultas: [] });
    await publicar(admin, clinica.id);
    html = lerPublicado(app, clinica.slug);
    verificar(
      'também nas perguntas da profissão: «E se não me sentir à vontade?», que só aparece depois de a porem, responde pela equipa (respostaClinica)',
      !jaLaEstava && html.includes('diga-nos: falar sobre isso também faz parte') && html.includes('pode continuar com outro da equipa') && !html.includes('não sou a pessoa certa para si'),
    );
    verificar('a identificação no rodapé é a da empresa', html.includes('Mente Serena, Lda. (Clínica Mente Serena)') && html.includes('Na equipa, os psicólogos são membros da Ordem dos Psicólogos Portugueses (Portugal). A cédula de cada um está em «A equipa».') && html.includes('<dt>NIF</dt><dd>123456789</dd>'));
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
      saudou(html, 'Clínica Mente Serena'),
      html.match(/(Bom dia|Boa tarde|Boa noite), [^<]*/)?.[0],
    );
    verificar('com «A clínica aceita novos pacientes» e o site da clínica', html.includes('A clínica aceita novos pacientes.') && !html.includes('Aceitas novos pacientes') && html.includes('Editar o site'));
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
    // Como as outras fotografias (lib/imagens/fotografias.js): o foco ao lado dela, o corte no site e as versões WebP; no painel,
    // a marcação do ponto (componentes/editar/AcertarFoco.js)
    const daEquipa = base.cliente('Clínica Mente Serena').dados.equipa[1].fotografia;
    const { foco: focoDaEquipa } = JSON.parse(fs.readFileSync(path.join(app.dados, 'fotografias', `${daEquipa}.json`), 'utf8'));
    const doMembro = lerPublicado(app, clinica.slug).match(new RegExp(`<img[^>]*alt="Fotografia de ${segundo.nome}"[^>]*>`))?.[0] ?? segundo.nome;
    verificar(
      'a fotografia da equipa tem o foco, o corte no site e o WebP',
      doMembro.includes(`object-position:${focoDaEquipa[0]}% ${focoDaEquipa[1]}%`) && fs.existsSync(path.join(app.publicar, clinica.slug, daEquipa.replace(/[.]jpg$/, '-480.webp'))),
      doMembro,
    );
    verificar('no painel, a fotografia da equipa tem a marcação do ponto', (await texto(`/painel/${clinica.id}`, admin)).includes('class="acertar-foco"'));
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
    verificar('o site de exemplo tem o retrato na abertura e as fotografias do consultório', html.includes('capa--retrato') && html.includes('id="caminho"') && html.includes(primeira));
    verificar('e o pedido de marcação a funcionar, para quem o experimenta', html.includes('id="pedido"') && html.includes('pedido.showModal()'));
    verificar('e as fotografias dele abrem', (await obter(`/api/fotografias/${primeira}`)).status === 200);
    verificar('tem uma faixa a dizer que é um exemplo, em cada página', html.includes('class="faixa-exemplo"') && (await texto('/exemplo/privacidade')).includes('Este é um site de exemplo'));
    // Sites inventados (a cédula 00000, fotografias de modelos): o Google não os pode mostrar a quem procura um psicólogo
    const exemploNovo = await texto('/exemplos/ines-sala');
    const fotografiaDoExemplo = await obter(`/exemplos/clinica-psicologia/imagens/${JSON.parse(fs.readFileSync(path.join(APP, 'modelos', 'exemplos', 'clinica-psicologia.json'), 'utf8')).dados.galeria[0]}`);
    verificar(
      'e o Google não indexa os exemplos: noindex em cada página (uma vez só) e nas fotografias',
      [html, exemploNovo, await texto('/exemplo/privacidade')].every((pagina) => (pagina.match(/<meta name="robots" content="noindex">/g) ?? []).length === 1) &&
        fotografiaDoExemplo.status === 200 &&
        fotografiaDoExemplo.headers.get('x-robots-tag') === 'noindex',
    );
    const { fotografia: retrato } = JSON.parse(fs.readFileSync(path.join(APP, 'modelos', 'exemplo.json'), 'utf8'));
    verificar('e o retrato da Inês, de uma modelo do Pexels', html.includes(`src="/api/fotografias/${retrato}"`) && (await obter(`/api/fotografias/${retrato}`)).status === 200);
  } finally {
    base?.fechar();
    await app.parar();
  }
});
