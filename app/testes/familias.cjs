// O novo desenho dos sites (src/lib/sites/): as famílias desenham todas as secções com os ids que o resto da app usa,
// a parte legal e a caixa de crise estão em todas as páginas, nada vem de fora, só se servem o CSS e as letras, e o
// site publicado leva só as letras da sua família. Usa os exemplos de modelos/exemplos/ e um pedido a sério.
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, fazerPedido, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const SECCOES = ['inicio', 'horarios', 'para-quem', 'ajuda', 'consultas', 'caminho', 'como-trabalho', 'primeira-consulta', 'online', 'sobre', 'textos', 'perguntas', 'contactos'];

executar(async () => {
  const app = await arrancarApp();
  let base;
  try {
    // ---------- O exemplo da Inês, na família Editorial ----------
    let html = await texto('/exemplos/ines');
    verificar('o exemplo desenha-se com a família Editorial', html.includes('data-familia="editorial"') && html.includes('<style id="identidade">:root{--fundo:#'));
    const emFalta = SECCOES.filter((id) => !html.includes(`id="${id}"`) || !html.includes(`id="t-${id}"`));
    verificar('todas as secções, cada uma com o título ligado (os ids que a navegação e o /comecar usam)', emFalta.length === 0, emFalta.join(', '));
    verificar('o ritmo dos fundos ficou resolvido (sem marcadores por trocar)', !html.includes('__TOM__') && /data-tom="(claro|papel|tom)"/.test(html));
    verificar(
      'a parte legal: a cédula e quem a emite, a ERS, o NIF, o Livro de Reclamações e o aviso de privacidade',
      html.includes('<dt>Cédula profissional</dt><dd>N.º 00000, emitida pela Ordem dos Psicólogos Portugueses (Portugal)</dd>') &&
        html.includes('<dt>Registo na Entidade Reguladora da Saúde</dt><dd>N.º E000000</dd>') &&
        html.includes('<dt>NIF</dt><dd>000000000</dd>') &&
        html.includes('<dt>Morada</dt><dd>Rua do Exemplo, 10, 4700-000 Braga</dd>') &&
        html.includes('Código Deontológico</a>') &&
        html.includes('href="https://www.livroreclamacoes.pt"') &&
        html.includes('Aviso de privacidade'),
    );
    const contactos = html.slice(html.indexOf('id="contactos"'), html.indexOf('</section>', html.indexOf('id="contactos"')));
    verificar(
      'as urgências (112 e SNS 24) numa linha junto dos botões de contacto, e não no rodapé',
      contactos.includes('class="urgencias"') && contactos.includes('ligue 112 ou o SNS 24 (808 24 24 24)') && !html.slice(html.indexOf('<footer')).includes('ligue 112'),
    );
    verificar('sem o "Guardar nos contactos"', !html.includes('Guardar nos contactos'));
    verificar('o pedido de marcação em 3 toques e o script', html.includes('<dialog class="pedido" id="pedido"') && html.includes('<script>'));
    verificar('o monograma e o favicon gerados', html.includes('class="topo__monograma"><svg') && html.includes('rel="icon" type="image/svg+xml" href="data:image/svg+xml,'));
    verificar(
      'nada carregado de fora: só ficheiros do próprio site (e as ligações que só abrem ao tocar)',
      !/<(script|img|link|source)[^>]+(src|href|srcset)="https?:/i.test(html.replace(/<link rel="canonical"[^>]*>/g, '')),
    );
    verificar('as letras da família são pré-carregadas', html.includes('href="/recursos/sites/letras/newsreader-v1.woff2" as="font"'));
    verificar('o título da capa com o fim em itálico', /<h1 id="t-inicio" class="capa__titulo">Psicologia clínica para adultos, <em>em Braga e online\.<\/em><\/h1>/.test(html));
    // A capa de revista (9/11/2026): o nome como o título da revista, as vagas num selo e as primeiras áreas como chamadas
    verificar(
      'a capa de revista: o nome a encher a linha, o selo das vagas e as áreas como chamadas, com o número da secção',
      /<p class="capa__nome" style="--m-movel:[\d.]+;--m-larga:[\d.]+;--n-larga:\d+">Inês Exemplo<\/p>/.test(html) &&
        html.includes('<p class="capa__selo capa__selo--sim">Aceito novos pacientes</p>') &&
        // O número e o nome da secção uma vez só, por cima das chamadas (9/11/2026: repetia-se em cada uma)
        html.includes('<div class="capa__sumario"><p class="capa__destino"><span aria-hidden="true">03 · </span>Como posso ajudar</p><ul aria-label="Em destaque"><li><a href="#ajuda"><span class="capa__chamada">Ansiedade</span></a></li>') &&
        (html.match(/Como posso ajudar<\/p>/g) ?? []).length === 1,
    );
    // Na página inicial, o nome já está no primeiro ecrã: no cabeçalho fica só para os leitores de ecrã
    verificar('o nome do cabeçalho só para os leitores de ecrã, porque a capa já o mostra', html.includes('<span class="topo__nome topo__nome--na-capa">Inês Exemplo</span>'));
    verificar('os serviços como lista de preços', html.includes('class="precario"') && html.includes('Primeira consulta') && html.includes('60 minutos · 55 €'));
    verificar('a formação ao lado do "sobre"', html.includes('class="artigo__lado"') && html.includes('Mestrado em Psicologia Clínica'));

    // ---------- A Rita, fisioterapeuta, em Atelier, e a clínica de nutrição em Mosaico ----------
    const paginas = { editorial: html };
    const comuns = ['inicio', 'horarios', 'para-quem', 'ajuda', 'consultas', 'como-trabalho', 'primeira-consulta', 'sobre', 'textos', 'perguntas', 'contactos'];
    for (const [nome, familia, letra, seccoes] of [
      ['rita', 'atelier', 'fraunces-suave-v1.woff2', comuns],
      ['nutricao', 'mosaico', 'bricolage-v1.woff2', [...comuns, 'equipa', 'online']],
      ['teresa', 'essencial', 'figtree-v1.woff2', [...comuns, 'online']],
    ]) {
      html = await texto(`/exemplos/${nome}`);
      paginas[familia] = html;
      verificar(`${nome}: desenha-se com a família ${familia}`, html.includes(`data-familia="${familia}"`) && html.includes(`href="/recursos/sites/familias/${familia}.css"`));
      const faltam = seccoes.filter((id) => !html.includes(`id="${id}"`) || !html.includes(`id="t-${id}"`));
      verificar(`${nome}: todas as secções, cada uma com o título ligado`, faltam.length === 0, faltam.join(', '));
      verificar(`${nome}: as letras da família são pré-carregadas`, html.includes(`href="/recursos/sites/letras/${letra}" as="font"`));
      verificar(`${nome}: o pedido de marcação, o monograma e nada carregado de fora`, html.includes('<dialog class="pedido" id="pedido"') && html.includes('class="topo__monograma"><svg') && !/<(script|img|link|source)[^>]+(src|href|srcset)="https?:/i.test(html.replace(/<link rel="canonical"[^>]*>/g, '')));
      verificar(`${nome}: sem a caixa de crise (só nos sites de psicologia)`, !html.includes('class="urgencias"') && !html.includes('ligue 112'));
      verificar(`${nome}: o aviso de privacidade no mesmo desenho`, (await texto(`/exemplos/${nome}/privacidade`)).includes(`data-familia="${familia}"`));
    }
    html = paginas.atelier;
    verificar(
      'rita: a cédula da Ordem dos Fisioterapeutas e a licença de funcionamento',
      html.includes('<dt>Cédula profissional</dt><dd>N.º 0000, emitida pela Ordem dos Fisioterapeutas (Portugal)</dd>') && html.includes('<dt>Licença de funcionamento</dt><dd>N.º L-000/2024</dd>'),
    );
    verificar('rita: o arco com o monograma, o sublinhado e as ondas, gerados', html.includes('class="arco__monograma"') && html.includes('class="sublinhado"') && html.includes('padrao--onda') && html.includes('padrao--forma'));
    // O seixo na base do arco (9/11/2026): as poucas vagas e a próxima hora livre; e o botão principal em forma de seixo
    verificar(
      'rita: o seixo com as vagas e a próxima hora na base do arco, e o botão de marcar em forma de seixo',
      /<div class="seixo-vagas" style="border-radius:[^"]+"><p class="vagas vagas--poucas">.*?Próxima hora livre/.test(html) && /<span class="abertura__marcar" style="--forma:[^"]+"><a class="botao botao--acento"/.test(html),
    );
    verificar(
      'rita: na fisioterapia, "sessão" nos títulos, no menu e nos contactos (e não "consulta")',
      html.includes('>A primeira sessão</h2>') && html.includes('>Marque a sua primeira sessão</h2>') && html.includes('href="#consultas">Sessões</a>') && !html.includes('>A primeira consulta<'),
    );
    // Também nos botões, no pedido em três toques e nas mensagens do WhatsApp (desde 9/11/2026)
    verificar(
      'rita: «Marcar sessão», e o pedido e o WhatsApp a dizer sessão',
      html.includes('>Marcar sessão</a>') && !html.includes('Marcar consulta') && html.includes('>É a primeira sessão?</legend>') && html.includes(encodeURIComponent('gostaria de marcar uma sessão.')) && !html.includes(encodeURIComponent('uma consulta')),
    );
    verificar('rita: sem consultas online, os horários livres são todos no consultório', !html.includes('id="online"') && !/data-quando="[^"]+"><a[^>]*>(?:(?!<\/a>).)*Online/.test(html));
    html = paginas.mosaico;
    verificar('nutricao: a equipa, cada um com a cédula da Ordem dos Nutricionistas', (html.match(/class="cartao-pessoa"/g) ?? []).length === 3 && html.includes('Cédula profissional n.º 0000N, Ordem dos Nutricionistas'));
    verificar('nutricao: na identificação legal, a ordem da equipa e a ERS', html.includes('os nutricionistas são membros da Ordem dos Nutricionistas') && html.includes('<dt>Registo na Entidade Reguladora da Saúde</dt><dd>N.º E000000</dd>'));
    // Desde 9/11/2026, a abertura é uma grelha de azulejos: a sala num azulejo quadrado, a próxima hora em grande e a primeira consulta
    verificar(
      'nutricao: a abertura em azulejos (a sala num quadrado, a próxima hora, a primeira consulta e onde), com azulejos gerados no de marcar e na faixa dos contactos',
      html.includes('<figure class="ladrilho ladrilho--foto"><img') &&
        /class="ladrilho ladrilho--hora" data-com-horarios>.*?<a href="#horarios" data-atalho="[^"]+T10:00" data-atalho-quem="eu"><strong class="ladrilho__grande">10:00<\/strong>/.test(html) &&
        html.includes('<span class="ladrilho__rotulo">Primeira consulta</span><p class="ladrilho__grande">50 €</p><p>60 minutos</p>') &&
        (html.match(/padrao--azulejos/g) ?? []).length >= 2,
    );
    verificar('nutricao: na nutrição, "consulta"', html.includes('>A primeira consulta</h2>') && html.includes('>Consultas online</h2>'));
    // O caminho até à consulta escrito pela clínica: como chegar e o texto online em vez dos passos (a frase de sempre
    // ainda aparece nas perguntas frequentes da nutrição, por isso só se procura na secção)
    const seccaoDe = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));
    verificar(
      'nutricao: como chegar na secção do espaço (a única fotografia está na abertura), e o texto das consultas online no lugar dos passos e da frase de sempre',
      seccaoDe('caminho').includes('<div class="caminho-texto"><p>A clínica fica no 2.º andar') &&
        seccaoDe('online').includes('um pequeno questionário sobre a sua alimentação') &&
        !seccaoDe('online').includes('class="grelha-passos"') &&
        !seccaoDe('online').includes('As consultas online são feitas por videochamada'),
    );
    verificar('nutricao: as 6 áreas em 3 colunas (a grelha fecha sem uma sozinha), com o texto de cada uma', /class="grelha-areas grelha-areas--com-texto" style="--colunas:3"/.test(html));

    html = paginas.essencial;
    verificar(
      'teresa: a cédula da ACSS, a licença e as regras da terapia da fala',
      html.includes('<dt>Cédula profissional</dt><dd>N.º C-000000000, emitida pela ') && html.includes('<dt>Licença de funcionamento</dt><dd>N.º L-000/2025</dd>') && html.includes('Regras da profissão'),
    );
    // Desde 9/11/2026, o primeiro ecrã é o cartão de perfil (a fotografia do espaço na capa, o monograma, a lista com vistos)
    // com as próximas horas ao lado, em vez do texto ao lado da fotografia e da faixa de confiança
    verificar(
      'teresa: o cartão de perfil, com o monograma num quadrado do acento, a fotografia do espaço na capa, a cédula da ACSS na lista com vistos e as próximas horas',
      html.includes('<rect width="100" height="100" rx="22" fill="var(--acento)"/>') &&
        html.includes('class="perfil__capa"><img') &&
        /class="perfil__lista"><li>.*?Cédula profissional <span class="junto">n\.º C-000000000<\/span><span class="perfil__pormenor">ACSS<\/span>/.test(html) &&
        html.includes('class="perfil__horas"'),
    );
    verificar('teresa: "sessão" e a tabela de preços', html.includes('>Marque a sua primeira sessão</h2>') && html.includes('class="tabela-precos"'));

    // O primeiro ecrã de cada família (refeito a 9/11/2026): a frase de abertura é o único h1, o primeiro botão de contacto
    // da abertura é o principal (a barra do telemóvel esconde-se enquanto ele está à vista, site.js), e as próximas horas
    // da abertura são atalhos (data-atalho), sem data-quando nem data-contacto: as horas e os toques contam-se só na secção
    for (const [familia, pagina] of Object.entries(paginas)) {
      const abertura = pagina.slice(pagina.indexOf('id="inicio"'), pagina.indexOf('id="horarios"'));
      const primeiro = /<a [^>]*data-contacto="([^"]+)"/.exec(abertura);
      verificar(
        `${familia}: no primeiro ecrã, a frase é o único h1, o primeiro contacto é o botão principal e as horas contam-se só na secção`,
        (pagina.match(/<h1[ >]/g) ?? []).length === 1 &&
          pagina.includes('<h1 id="t-inicio"') &&
          primeiro?.[0].startsWith('<a class="botao botao--') &&
          ['whatsapp', 'marcacao', 'lista'].includes(primeiro[1]) &&
          !abertura.includes('data-quando=') &&
          (pagina.match(/data-quando="/g) ?? []).length === 4,
        primeiro?.[0],
      );
    }

    // "Não são peles": as famílias partilham menos de 35% das classes do conteúdo (o topo, o rodapé e a parte legal são
    // comuns de propósito, por isso só conta o que está entre a abertura e os contactos)
    const classesDe = (pagina) => {
      const conteudo = pagina.slice(pagina.indexOf('id="inicio"'), pagina.indexOf('id="contactos"'));
      return new Set([...conteudo.matchAll(/class="([^"]+)"/g)].flatMap((achado) => achado[1].split(/\s+/)));
    };
    const familias = Object.keys(paginas);
    for (const [i, uma] of familias.entries()) {
      for (const outra of familias.slice(i + 1)) {
        const [a, b] = [classesDe(paginas[uma]), classesDe(paginas[outra])];
        const partilhadas = [...a].filter((classe) => b.has(classe));
        const parte = partilhadas.length / new Set([...a, ...b]).size;
        verificar(`${uma} e ${outra} não são peles uma da outra (${Math.round(parte * 100)}% das classes em comum)`, parte < 0.35, partilhadas.join(' '));
      }
    }

    // ---------- Os ficheiros do desenho: o CSS e as letras servem-se; os glifos e as licenças não ----------
    let r = await obter('/recursos/sites/familias/editorial.css');
    verificar('o CSS da família serve-se', r.status === 200 && (r.headers.get('content-type') ?? '').startsWith('text/css'));
    r = await obter('/recursos/sites/letras/newsreader-v1.woff2');
    verificar('as letras servem-se', r.status === 200 && r.headers.get('content-type') === 'font/woff2');
    verificar('os glifos do monograma não se servem', (await obter('/recursos/sites/glifos/newsreader.json')).status === 404);
    verificar('nem nada fora das pastas do desenho', (await obter('/recursos/sites/../principal/config.json')).status === 404);

    // ---------- Na página principal, "Os desenhos": os quatro exemplos, com as imagens de scripts/exemplos.cjs ----------
    html = await texto('/');
    const exemplosNaPrincipal = ['ines', 'rita', 'nutricao', 'teresa'];
    verificar(
      'a página principal mostra os quatro desenhos, cada um a levar ao seu exemplo',
      html.includes('id="desenhos"') && exemplosNaPrincipal.every((nome) => html.includes(`href="/exemplos/${nome}"`) && html.includes(`src="/recursos/principal/exemplos/${nome}.webp"`)),
    );
    const imagens = await Promise.all(exemplosNaPrincipal.map((nome) => obter(`/recursos/principal/exemplos/${nome}.webp`)));
    verificar('e as imagens servem-se', imagens.every((resposta) => resposta.status === 200 && resposta.headers.get('content-type') === 'image/webp'));
    verificar('o resto da pasta da página principal não', (await obter('/recursos/principal/config.json')).status === 404 && (await obter('/recursos/principal/index.html')).status === 404);

    // ---------- As páginas interiores ----------
    html = await texto('/exemplos/ines/privacidade');
    verificar('o aviso de privacidade, no mesmo desenho e com a identificação legal', html.includes('data-familia="editorial"') && html.includes('Que dados recolho') && html.includes('<dt>Cédula profissional</dt><dd>N.º 00000'));
    verificar('nas páginas interiores, o menu leva à página inicial', html.includes('href="/exemplos/ines#consultas"'));
    html = await texto('/exemplos/ines/textos/ansiedade-quando-pedir-ajuda.html');
    verificar('a página de um texto, com o autor no fim', html.includes('Ansiedade: quando vale a pena pedir ajuda') && html.includes('class="autor"'));
    verificar('o artigo de exemplo já não promete resultados', !html.includes('bons resultados') && !html.includes('torna o caminho mais curto'));
    verificar('um exemplo que não existe dá 404', (await obter('/exemplos/nao-existe')).status === 404);

    // ---------- Um site a sério, publicado com o novo desenho ----------
    const admin = await entrarNoPainel();
    const pedido = await fazerPedido({ nome: 'Marta Teste', cedula: '12345', email: 'marta@example.com' });
    verificar('o pedido entra', pedido.status === 200, JSON.stringify(pedido.corpo));
    base = abrirBaseDeDados(app);
    const marta = base.cliente('Marta Teste');
    base.bd
      .prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?")
      .run(JSON.stringify({ familia: 'editorial', semente: 'marta', matiz: 200, croma: 0.1, estrategia: 'complementar' }), marta.id);
    r = await publicar(admin, marta.id);
    verificar('publica-se', r.status === 200);
    const pasta = path.join(app.publicar, marta.slug);
    const publicado = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
    verificar('com caminhos relativos para o CSS e as letras', publicado.includes('href="base.css"') && publicado.includes('href="familias/editorial.css"') && publicado.includes('href="letras/newsreader-v1.woff2"'));
    verificar(
      'leva só as letras da sua família, com as licenças',
      fs.existsSync(path.join(pasta, 'letras', 'newsreader-v1.woff2')) &&
        fs.existsSync(path.join(pasta, 'letras', 'LICENCA-newsreader.txt')) &&
        !fs.existsSync(path.join(pasta, 'letras', 'bricolage-v1.woff2')) &&
        !fs.existsSync(path.join(pasta, 'estilos.css')),
    );
    verificar('e a privacidade também', fs.readFileSync(path.join(pasta, 'privacidade.html'), 'utf8').includes('data-familia="editorial"'));

    // ---------- O pedido do /comecar leva a proposta escolhida; o servidor valida-a ----------
    r = await fazerPedido({ nome: 'Sara Proposta', cedula: '12346', email: 'sara@example.com', identidade: { familia: 'atelier', semente: 'sara<b>', matiz: 210, croma: 0.1, estrategia: '<b>', intensidade: 'viva', variantes: { inicio: 'retrato' } } });
    const sara = base.cliente('Sara Proposta');
    verificar(
      'o pedido com uma proposta guarda a identidade, já validada (a semente limpa, uma estratégia inventada passa à predefinida)',
      r.status === 200 && sara.dados.identidade?.familia === 'atelier' && sara.dados.identidade.matiz === 210 && sara.dados.identidade.semente === 'sarab' && sara.dados.identidade.estrategia === 'analoga',
      JSON.stringify(sara.dados.identidade),
    );
    r = await fazerPedido({ nome: 'Rui Inventado', cedula: '12347', email: 'rui@example.com', identidade: { familia: 'inventada', matiz: 10 } });
    verificar('uma família que não existe é recusada, no passo das propostas', r.status === 400 && Boolean(r.corpo.erros?.propostas) && !base.cliente('Rui Inventado'));

    // A mesma pessoa em Mosaico: trocam o CSS e as letras, e as da família anterior saem
    base.bd
      .prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?")
      .run(JSON.stringify({ familia: 'mosaico', semente: 'marta', matiz: 200, croma: 0.1, estrategia: 'analoga' }), marta.id);
    r = await publicar(admin, marta.id);
    const emMosaico = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
    verificar(
      'em Mosaico, publica-se com o CSS e as letras do Mosaico, e sem as da Editorial',
      r.status === 200 &&
        emMosaico.includes('href="familias/mosaico.css"') &&
        ['bricolage-v1.woff2', 'instrument-sans-v1.woff2', 'LICENCA-bricolagegrotesque.txt'].every((ficheiro) => fs.existsSync(path.join(pasta, 'letras', ficheiro))) &&
        !fs.existsSync(path.join(pasta, 'letras', 'newsreader-v1.woff2')),
    );

    // Uma identidade com valores estranhos não parte nada: fica com o que é válido
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?").run(JSON.stringify({ familia: 'editorial', matiz: 'azul', croma: 9, estrategia: '<b>' }), marta.id);
    r = await publicar(admin, marta.id);
    verificar('uma identidade com valores inválidos publica-se na mesma, com os valores certos', r.status === 200 && !fs.readFileSync(path.join(pasta, 'index.html'), 'utf8').includes('<b>'));
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?").run(JSON.stringify({ familia: 'inventada' }), marta.id);
    r = await publicar(admin, marta.id);
    verificar('uma família que não existe publica-se na família que a migração lhe dá', r.status === 200 && /data-familia="(editorial|atelier|mosaico|essencial)"/.test(fs.readFileSync(path.join(pasta, 'index.html'), 'utf8')));
  } finally {
    base?.bd.close();
    await app.parar();
  }
});
