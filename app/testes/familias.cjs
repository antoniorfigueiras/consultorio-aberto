// O novo desenho dos sites (src/lib/sites/): as famílias desenham todas as secções com os ids que o resto da app usa,
// a parte legal e a caixa de crise estão em todas as páginas, nada vem de fora, só se servem o CSS e as letras, e o
// site publicado leva só as letras da sua família. Usa os exemplos de modelos/exemplos/ e um pedido a sério.
const fs = require('node:fs');
const path = require('node:path');
const { abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, fazerPedido, fotografia, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const SECCOES = ['inicio', 'horarios', 'ajuda', 'consultas', 'caminho', 'como-trabalho', 'primeira-consulta', 'online', 'sobre', 'perguntas', 'contactos'];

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
    verificar('o título da capa numa só letra (sem o fim em itálico, desde 17/12/2026)', html.includes('<h1 id="t-inicio" class="capa__titulo">Psicologia clínica para adultos, em Braga e online.</h1>'));
    verificar(
      'a capa: o nome a encher a linha, as vagas como uma legenda da fotografia e as três primeiras áreas, sem selo nem números',
      /<p class="capa__nome" style="--m-movel:[\d.]+;--m-larga:[\d.]+;--n-larga:\d+">Inês Exemplo<\/p>/.test(html) &&
        /<\/figure><p class="vagas vagas--sim"><span class="vagas__ponto" aria-hidden="true"><\/span>Aceito novos pacientes<\/p>/.test(html) &&
        html.includes('<div class="capa__sumario"><p class="capa__destino">Como posso ajudar</p><ul aria-label="Em destaque"><li><a href="#ajuda">Ansiedade</a></li>') &&
        !/capa__selo|>0\d( ·)?</.test(html),
    );
    // Na página inicial, o nome já está no primeiro ecrã: no cabeçalho fica só para os leitores de ecrã
    verificar('o nome do cabeçalho só para os leitores de ecrã, porque a capa já o mostra', html.includes('<span class="topo__nome topo__nome--na-capa">Inês Exemplo</span>'));
    verificar('os serviços como lista de preços', html.includes('class="precario"') && html.includes('Primeira consulta') && html.includes('60 minutos · 55\u00a0€'));
    verificar('a formação ao lado do "sobre"', html.includes('class="artigo__lado"') && html.includes('Mestrado em Psicologia Clínica'));

    // ---------- A Rita, fisioterapeuta, em Atelier, a clínica de nutrição em Mosaico, a Teresa em Essencial, a Marta,
    // psicóloga de crianças, em Caderno, e a Inês na Sala (só da psicologia) ----------
    const paginas = { editorial: html };
    const comuns = ['inicio', 'horarios', 'ajuda', 'consultas', 'caminho', 'como-trabalho', 'primeira-consulta', 'sobre', 'perguntas', 'contactos'];
    // A clínica e a Teresa têm um logótipo (inventado, desde 9/11/2026): no cabeçalho, no lugar do monograma e do nome
    const comLogotipo = { nutricao: 'nutricao-logotipo.png', teresa: 'terapia-da-fala-logotipo.png' };
    for (const [nome, familia, letra, seccoes] of [
      ['rita', 'atelier', 'fraunces-suave-v1.woff2', comuns],
      ['nutricao', 'mosaico', 'bricolage-v1.woff2', [...comuns, 'equipa', 'online']],
      ['teresa', 'essencial', 'figtree-v1.woff2', [...comuns, 'online']],
      ['marta', 'caderno', 'fredoka-v1.woff2', [...comuns, 'online', 'quando-nao']],
      ['ines-sala', 'sala', 'spectral-300-v1.woff2', [...comuns, 'online', 'quando-nao']],
    ]) {
      html = await texto(`/exemplos/${nome}`);
      paginas[familia] = html;
      verificar(`${nome}: desenha-se com a família ${familia}`, html.includes(`data-familia="${familia}"`) && html.includes(`href="/recursos/sites/familias/${familia}.css"`));
      const faltam = seccoes.filter((id) => !html.includes(`id="${id}"`) || !html.includes(`id="t-${id}"`));
      verificar(`${nome}: todas as secções, cada uma com o título ligado`, faltam.length === 0, faltam.join(', '));
      verificar(`${nome}: as letras da família são pré-carregadas`, html.includes(`href="/recursos/sites/letras/${letra}" as="font"`));
      const marca = comLogotipo[nome]
        ? html.includes(`<img class="topo__logotipo" src="/exemplos/${nome}/imagens/${comLogotipo[nome]}"`) && !html.includes('class="topo__monograma"')
        : html.includes('class="topo__monograma"><svg');
      verificar(
        `${nome}: o pedido de marcação, ${comLogotipo[nome] ? 'o logótipo' : 'o monograma'} no cabeçalho e nada carregado de fora`,
        html.includes('<dialog class="pedido" id="pedido"') && marca && !/<(script|img|link|source)[^>]+(src|href|srcset)="https?:/i.test(html.replace(/<link rel="canonical"[^>]*>/g, '')),
      );
      // A Marta e a Inês são psicólogas: têm a caixa de crise, junto dos contactos (verificada mais abaixo); os outros não
      if (!['caderno', 'sala'].includes(familia)) verificar(`${nome}: sem a caixa de crise (só nos sites de psicologia)`, !html.includes('class="urgencias"') && !html.includes('ligue 112'));
      verificar(`${nome}: o aviso de privacidade no mesmo desenho`, (await texto(`/exemplos/${nome}/privacidade`)).includes(`data-familia="${familia}"`));
    }
    // Os logótipos dos exemplos são escuros: veem-se nos cabeçalhos claros sem placa (o tom vem de lib/sites/aspeto.js)
    const logotipos = await Promise.all(Object.entries(comLogotipo).map(([nome, ficheiro]) => obter(`/exemplos/${nome}/imagens/${ficheiro}`)));
    verificar(
      'os logótipos da clínica e da Teresa servem-se em PNG, com o tom escuro e o nome no texto alternativo',
      logotipos.every((resposta) => resposta.status === 200 && resposta.headers.get('content-type') === 'image/png') &&
        /<img class="topo__logotipo" src="[^"]+" alt="Clínica de Nutrição Exemplo" height="44" data-tom="escuro">/.test(paginas.mosaico) &&
        /<img class="topo__logotipo" src="[^"]+" alt="Teresa Exemplo" height="44" data-tom="escuro">/.test(paginas.essencial),
    );
    html = paginas.atelier;
    verificar(
      'rita: a cédula da Ordem dos Fisioterapeutas e a licença de funcionamento',
      html.includes('<dt>Cédula profissional</dt><dd>N.º 0000, emitida pela Ordem dos Fisioterapeutas (Portugal)</dd>') && html.includes('<dt>Licença de funcionamento</dt><dd>N.º L-000/2024</dd>'),
    );
    // Desde 9/11/2026, a Rita tem retrato e quatro fotografias do espaço (o arco com o monograma, sem fotografias, verifica-se
    // num site do teste, mais abaixo)
    verificar(
      'rita: o retrato no arco (recortado pelo foco), limpo, e as quatro fotografias do espaço sem números nem legendas inventadas',
      /<section class="abertura abertura--retrato" id="inicio"/.test(html) &&
        /<figure class="arco"><img src="\/exemplos\/rita\/imagens\/fisioterapia-exemplo-retrato\.jpg" alt="Fotografia de Rita Exemplo"[^>]+style="object-position:\d+% \d+%"[^>]+fetchpriority="high"/.test(html) &&
        html.includes('<div class="espaco espaco--4"><figure><img') &&
        !/sublinhado|padrao--(onda|forma)|seixo|percurso|Até já/.test(html),
    );
    verificar(
      'rita: as vagas e a próxima hora em texto, por baixo do arco, e o botão de marcar direito',
      /<div class="agora"><p class="vagas vagas--poucas">.*?<div class="agora__horas" data-com-horarios><p>Próxima hora livre<\/p><ol><li><a href="#horarios" data-atalho="[^"]+T10:00"/.test(html) &&
        /<div class="botoes"><a class="botao botao--acento"[^>]*>Marcar sessão<\/a><a class="botao botao--simples"/.test(html),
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
    verificar(
      'nutricao: a equipa, cada um com a fotografia e a cédula da Ordem dos Nutricionistas',
      (html.match(/class="cartao-pessoa"/g) ?? []).length === 3 &&
        ['joana', 'pedro', 'sofia'].every((nome) => html.includes(`src="/exemplos/nutricao/imagens/nutricao-equipa-${nome}.jpg"`)) &&
        html.includes('Cédula profissional n.º 0000N, Ordem dos Nutricionistas'),
    );
    verificar('nutricao: na identificação legal, a ordem da equipa e a ERS', html.includes('os nutricionistas são membros da Ordem dos Nutricionistas') && html.includes('<dt>Registo na Entidade Reguladora da Saúde</dt><dd>N.º E000000</dd>'));
    // A abertura (17/12/2026): a frase sobre fundo claro, as caras da equipa e, por baixo, os dados com linhas finas (a sala
    // numa fotografia quadrada verifica-se num site do teste, mais abaixo)
    const aberturaDaClinica = html.slice(html.indexOf('id="inicio"'), html.indexOf('id="horarios"'));
    verificar(
      'nutricao: a abertura com as três caras da equipa, um só bloco de cor (o de marcar) e os dados em texto, com azulejos gerados só a fechar as caras e na faixa dos contactos',
      aberturaDaClinica.includes('<div class="foto foto--equipa foto--3"><figure><img') &&
        (aberturaDaClinica.match(/<figure><img/g) ?? []).length === 3 &&
        (aberturaDaClinica.match(/<div class="marcar">/g) ?? []).length === 1 &&
        /<div class="dado dado--hora" data-com-horarios>.*?<a href="#horarios" data-atalho="[^"]+T10:00" data-atalho-quem="mjoana"><strong class="dado__valor">10:00<\/strong>/.test(html) &&
        html.includes('<span class="dado__rotulo">Primeira consulta</span><p class="dado__valor">50 €</p><p>60 minutos</p>') &&
        (html.match(/padrao--azulejos/g) ?? []).length === 2 &&
        !html.includes('ladrilho'),
    );
    verificar('nutricao: na nutrição, "consulta"', html.includes('>A primeira consulta</h2>') && html.includes('>Consultas online</h2>'));
    // O caminho até à consulta escrito pela clínica: como chegar e o texto online em vez dos passos (a frase de sempre
    // ainda aparece nas perguntas frequentes da nutrição, por isso só se procura na secção)
    const seccaoDe = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));
    verificar(
      'nutricao: como chegar na secção do espaço, por cima das duas fotografias, e o texto das consultas online no lugar dos passos e da frase de sempre',
      seccaoDe('caminho').includes('<div class="caminho-texto"><p>A clínica fica no 2.º andar') &&
        seccaoDe('caminho').includes('<div class="grelha-fotos grelha-fotos--2">') &&
        seccaoDe('online').includes('um pequeno questionário sobre a sua alimentação') &&
        !seccaoDe('online').includes('class="grelha-passos"') &&
        !seccaoDe('online').includes('As consultas online são feitas por videochamada'),
    );
    verificar('nutricao: as 6 áreas em 3 colunas (a grelha fecha sem uma sozinha), com o texto de cada uma', /class="quadros quadros--areas quadros--com-texto" style="--colunas:3"/.test(html) && (seccaoDe('ajuda').match(/class="quadro__texto"/g) ?? []).length === 6);

    html = paginas.essencial;
    verificar(
      'teresa: a cédula da ACSS, a licença e as regras da terapia da fala',
      html.includes('<dt>Cédula profissional</dt><dd>N.º C-000000000, emitida pela ') && html.includes('<dt>Licença de funcionamento</dt><dd>N.º L-000/2025</dd>') && html.includes('Regras da profissão'),
    );
    // Desde 17/12/2026, o primeiro ecrã é uma ficha de consultório (o retrato, o nome e os dados com rótulos), com as
    // próximas horas ao lado, em vez do cartão de perfil com capa. Só com a sala, verifica-se num site do teste, mais abaixo
    const doPerfil = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));
    verificar(
      'teresa: o retrato ao lado do nome, sem nada por cima de nada, a ficha com rótulos (a cédula da ACSS, onde, o preço e as línguas) e as próximas horas',
      html.includes('<div class="perfil__cartao">') &&
        /<div class="perfil__quem"><figure class="perfil__foto"><img src="\/exemplos\/teresa\/imagens\/terapia-da-fala-exemplo-retrato\.jpg" alt="Fotografia de Teresa Exemplo"/.test(html) &&
        html.includes('<dl class="perfil__ficha"><div><dt>Cédula</dt><dd><span class="junto">n.º C-000000000</span><br>ACSS</dd></div><div><dt>Onde</dt>') &&
        html.includes('<div><dt>Línguas</dt><dd>Português e francês</dd></div>') &&
        html.includes('class="perfil__horas"') &&
        !/perfil__(capa|lista)/.test(html),
    );
    verificar('teresa: as três fotografias do espaço na secção do consultório', doPerfil('caminho').includes('class="fotografias fotografias--3"') && doPerfil('caminho').includes('terapia-da-fala-exemplo-1.jpg'));
    verificar('teresa: "sessão" e a tabela de preços', html.includes('>Marque a sua primeira sessão</h2>') && html.includes('class="tabela-precos"'));

    // ---------- O Caderno (9/11/2026), com a Marta, psicóloga de crianças em Aveiro ----------
    html = paginas.caderno;
    const doCaderno = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));
    verificar(
      'marta: a parte legal da psicologia (a cédula da Ordem, a ERS, o NIF, a morada e o Código Deontológico)',
      html.includes('<dt>Cédula profissional</dt><dd>N.º 00000, emitida pela Ordem dos Psicólogos Portugueses (Portugal)</dd>') &&
        html.includes('<dt>Registo na Entidade Reguladora da Saúde</dt><dd>N.º E000000</dd>') &&
        html.includes('<dt>Morada</dt><dd>Rua do Exemplo, 20, 3810-000 Aveiro</dd>') &&
        html.includes('Código Deontológico</a>'),
    );
    verificar(
      'marta: a caixa de crise comum, dentro dos contactos (no papel do anúncio, junto dos botões), e não no rodapé',
      /<div class="anuncio__papel">.*?<div class="acoes">.*?<\/div>\s*<p class="urgencias">As mensagens não são lidas a toda a hora\. Em situação de crise ou de urgência, ligue 112 ou o SNS 24 \(808 24 24 24\)\.<\/p>/s.test(doCaderno('contactos')) &&
        !html.slice(html.indexOf('<footer')).includes('ligue 112'),
    );
    verificar(
      'marta: os separadores de índice são o menu, e o nome do cabeçalho fica para os leitores de ecrã (a folha já o mostra)',
      /<nav class="separadores" aria-label="Principal"><a class="separador separador--1" href="#horarios">Horas<\/a>/.test(html) &&
        html.includes('<span class="topo__nome topo__nome--na-capa">Marta Exemplo</span>') &&
        html.includes('<p class="folha-nome"><span class="folha-nome__rotulo">Nome</span> <span class="folha-nome__nome mao">Marta Exemplo</span> <span class="folha-nome__titulo mao">psicóloga clínica</span></p>'),
    );
    verificar(
      'marta: a sala colada com uma só fita-cola e o post-it das vagas com as próximas horas, sem setas nem anotações',
      /<section class="rosto rosto--sala" id="inicio"/.test(html) &&
        /<figure class="colada"><span class="fita" aria-hidden="true"><\/span><img[^>]+alt=""/.test(html) &&
        (html.match(/class="fita/g) ?? []).length === 1 &&
        !/anotacao|clip|marcado"/.test(html.slice(html.indexOf('<main'))) &&
        /<div class="post-it post-it--vagas"><p class="post-it__vagas"><span class="ponto ponto--sim" aria-hidden="true"><\/span>Aceito novos pacientes<\/p><div class="post-it__proximas" data-com-horarios>/.test(html) &&
        (doCaderno('inicio').match(/data-atalho="/g) ?? []).length === 3 &&
        doCaderno('inicio').includes('<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>'),
    );
    verificar(
      'marta: o botão de marcar direito e os dados em resumo',
      /<a class="botao botao--acento" href="https:\/\/wa\.me\/351900000004[^"]*" data-contacto="whatsapp">Marcar consulta<\/a>/.test(doCaderno('inicio')) && !html.includes('etiqueta') && html.includes('<ul class="rotulos" aria-label="Em resumo">'),
    );
    verificar(
      'marta: o horário da escola (um dia por coluna), os vistos, as cartolinas, o percurso e as notas',
      (doCaderno('horarios').match(/class="horario__dia separador--\d"/g) ?? []).length === 4 &&
        doCaderno('ajuda').includes('<p class="intro">Acompanho ') &&
        (doCaderno('ajuda').match(/class="visto"/g) ?? []).length === 6 &&
        (doCaderno('consultas').match(/<li class="cartolina">/g) ?? []).length === 3 &&
        (doCaderno('caminho').match(/<li class="paragem/g) ?? []).length === 3 &&
        doCaderno('caminho').includes('<span class="junto">3810-000</span>') &&
        (doCaderno('caminho').match(/<figure class="colada">/g) ?? []).length === 2 &&
        (doCaderno('perguntas').match(/<details class="nota">/g) ?? []).length >= 4,
    );
    verificar(
      'marta: o anúncio com as tiras do telefone (só a primeira se lê e se alcança), duas arrancadas, e os dados no mesmo papel',
      (doCaderno('contactos').match(/<a class="tira" href="tel:\+351900000004" data-contacto="telefone"/g) ?? []).length === 6 &&
        doCaderno('contactos').includes('aria-label="Ligar para o +351 900 000 004"><span><i>Marta</i> · 900 000 004</span></a>') &&
        (doCaderno('contactos').match(/aria-hidden="true" tabindex="-1"/g) ?? []).length === 5 &&
        (doCaderno('contactos').match(/class="tira tira--arrancada"/g) ?? []).length === 2 &&
        doCaderno('contactos').includes('<dl class="anuncio__dados">') &&
        !/cartao-pautado|post-it--quadro/.test(html),
    );
    verificar(
      'marta: na psicologia, "consulta", e a sala do topo não se repete no caminho',
      html.includes('>A primeira consulta</h2>') && html.includes('>Marcar consulta</a>') && !doCaderno('caminho').includes('marta-exemplo-1.jpg'),
    );

    // ---------- A Sala (9/11/2026), com a Inês, só da psicologia ----------
    html = paginas.sala;
    const daSala = (id) => html.slice(html.indexOf(`id="${id}"`), html.indexOf('</section>', html.indexOf(`id="${id}"`)));
    verificar(
      'ines-sala: a parte legal da psicologia e a caixa de crise comum, junto dos botões dos contactos (e não no rodapé)',
      html.includes('<dt>Cédula profissional</dt><dd>N.º 00000, emitida pela Ordem dos Psicólogos Portugueses (Portugal)</dd>') &&
        html.includes('Código Deontológico</a>') &&
        /<div class="acoes">.*?<\/div>\s*<p class="urgencias">As mensagens não são lidas a toda a hora\. Em situação de crise ou de urgência, ligue 112 ou o SNS 24 \(808 24 24 24\)\.<\/p>/s.test(daSala('contactos')) &&
        !html.slice(html.indexOf('<footer')).includes('ligue 112'),
    );
    verificar(
      'ines-sala: a entrada (a placa de latão com o nome e o título, as vagas numa linha e a porta aberta com o retrato no vão, recortado pelo foco)',
      /<section class="entrada entrada--retrato" id="inicio"/.test(html) &&
        html.includes('<p class="placa"><span class="placa__nome">Inês Exemplo</span><span class="placa__titulo">Psicóloga clínica</span></p>') &&
        html.includes('<p class="vagas vagas--sim"><span class="vagas__ponto" aria-hidden="true"></span>Aceito novos pacientes</p>') &&
        daSala('inicio').includes('<a class="ver-horarios" href="#horarios" data-com-horarios>Ver os horários livres</a>') &&
        /<div class="porta__vao" style="--fx:0\.47;--fy:0\.41;--proporcao:0\.8"><img class="porta__retrato"[^>]+alt="Fotografia de Inês Exemplo"[^>]+fetchpriority="high"/.test(html) &&
        html.includes('<svg class="porta__desenho" viewBox="0 0 300 472"') &&
        html.includes('<span class="topo__nome topo__nome--na-capa">Inês Exemplo</span>'),
    );
    verificar('ines-sala: a frase de abertura com «em Braga» e «e online» juntos', html.includes('<h1 id="t-inicio">Psicologia clínica para adultos, em Braga e online.</h1>'));
    verificar(
      'ines-sala: o monograma numa placa de latão, a frase com o botão de marcar e «Ligar» com o número',
      html.includes('fill="var(--latao)"/><rect x="8" y="8"') &&
        /<div class="acoes"><a class="botao botao--acento" href="https:\/\/wa\.me\/351900000000[^"]*" data-contacto="whatsapp">Marcar consulta<\/a><a class="ligar" href="tel:\+351900000000" data-contacto="telefone">.*?Ligar · 900 000 000<\/a><\/div>/.test(html),
    );
    verificar(
      'ines-sala: a placa do horário, a estante (uma lombada por área), os cartões de visita, o caminho de porta em porta e as fotografias emolduradas',
      (daSala('horarios').match(/<li class="dia">/g) ?? []).length === 4 &&
        (daSala('ajuda').match(/<span class="livro">/g) ?? []).length === 6 &&
        (daSala('ajuda').match(/<p class="areas__texto">/g) ?? []).length === 6 &&
        (daSala('consultas').match(/<li class="cartao-visita">/g) ?? []).length === 2 &&
        (daSala('caminho').match(/<li class="paragem/g) ?? []).length === 4 &&
        daSala('caminho').includes('<span class="paragem__n">1 · A rua</span><h3>Rua do Exemplo, 10, <span class="junto">4700-000</span> Braga</h3>') &&
        daSala('caminho').includes('<li class="paragem paragem--online">') &&
        (daSala('caminho').match(/<li class="moldura-fina">/g) ?? []).length === 3,
    );
    verificar(
      'ines-sala: as duas cadeiras, a janela, o ecrã, o retrato pendurado com os diplomas, as placas de direção, as cartas e a campainha',
      daSala('como-trabalho').includes('<svg class="cadeiras"') &&
        daSala('primeira-consulta').includes('<div class="janela" aria-hidden="true">') &&
        daSala('online').includes('<div class="portatil__ecra">') &&
        daSala('sobre').includes('<figure class="pendurado">') &&
        daSala('sobre').includes('Experiência e formação') &&
        daSala('sobre').includes('Consultas desde 2018') &&
        (daSala('sobre').match(/<li><span>/g) ?? []).length === 4 &&
        (daSala('quando-nao').match(/<li><span>/g) ?? []).length === 3 &&
        (daSala('perguntas').match(/<details class="carta">/g) ?? []).length >= 4 &&
        (daSala('contactos').match(/<span class="campainha__botao" aria-hidden="true"><\/span>/g) ?? []).length === 3,
    );
    verificar(
      'ines-sala: o sol da janela muda de secção para secção (--sol, da entrada aos contactos)',
      html.includes('id="inicio" aria-labelledby="t-inicio" style="--sol:0"') && /id="contactos" aria-labelledby="t-contactos" data-tom="parede" style="--sol:1[0-4]"/.test(html),
    );
    verificar('ines-sala: na psicologia, sempre "consulta"', html.includes('>A primeira consulta</h2>') && html.includes('<h3>A sala de consulta</h3>') && !/[Ss]ess(ão|ões)/.test(html.slice(html.indexOf('<main'), html.indexOf('<footer'))));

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
          (pagina.match(/data-quando="/g) ?? []).length === (familia === 'mosaico' ? 6 : 4), // a nutricao é uma clínica: duas horas por dia
        primeiro?.[0],
      );
    }

    // ---------- As três sóbrias da psicologia (17/12/2026): a Lado, a Tarde e a Índice ----------
    const sobrias = {};
    for (const [nome, familia, letra] of [
      ['duarte', 'lado', 'familjen-v1.woff2'],
      ['sofia', 'tarde', 'brygada-v1.woff2'],
      ['beatriz', 'indice', 'franklin-v1.woff2'],
    ]) {
      html = await texto(`/exemplos/${nome}`);
      sobrias[familia] = html;
      const seccoes = [...comuns, ...(familia === 'tarde' ? [] : ['online'])];
      const faltam = seccoes.filter((id) => !html.includes(`id="${id}"`) || !html.includes(`id="t-${id}"`));
      verificar(`${nome}: desenha-se com a família ${familia}, com a letra pré-carregada`, html.includes(`data-familia="${familia}"`) && html.includes(`href="/recursos/sites/familias/${familia}.css"`) && html.includes(`href="/recursos/sites/letras/${letra}" as="font"`));
      verificar(`${nome}: todas as secções, cada uma com o título ligado`, faltam.length === 0, faltam.join(', '));
      const doFundo = html.slice(html.indexOf('id="contactos"'));
      verificar(
        `${nome}: a parte legal da psicologia e a caixa de crise junto dos contactos`,
        html.includes('emitida pela Ordem dos Psicólogos Portugueses (Portugal)</dd>') && html.includes('Código Deontológico</a>') && /class="urgencias">[^<]*ligue 112/.test(doFundo.slice(0, doFundo.indexOf('</section>'))),
      );
      verificar(
        `${nome}: a frase é o único h1, há um botão de marcar forte, as quatro horas contam-se só na secção e nada vem de fora`,
        (html.match(/<h1[ >]/g) ?? []).length === 1 &&
          html.includes('<h1 id="t-inicio"') &&
          /<a class="botao botao--(acento|claro)[^"]*" href="https:\/\/wa\.me[^"]*" data-contacto="whatsapp">Marcar consulta<\/a>/.test(html) &&
          (html.match(/data-quando="/g) ?? []).length === 4 &&
          html.includes('<a class="ver-horarios" href="#horarios" data-com-horarios>') &&
          !/<(script|img|link|source)[^>]+(src|href|srcset)="https?:/i.test(html.replace(/<link rel="canonical"[^>]*>/g, '')),
      );
      verificar(`${nome}: sem cartões inclinados, selos, etiquetas nem formas geradas`, !/<svg class="padrao|rotate\(|selo|etiqueta|post-it/.test(html.slice(html.indexOf('<body'), html.indexOf('<dialog'))));
      verificar(`${nome}: o aviso de privacidade no mesmo desenho`, (await texto(`/exemplos/${nome}/privacidade`)).includes(`data-familia="${familia}"`));
    }
    const atalhos = /<div class="proxima" data-com-horarios><p>Próxima hora livre<\/p><ol>(?:<li><a href="#horarios" data-atalho="[^"]+" data-atalho-quem="eu">[^<]+<\/a><\/li>){3}<\/ol><\/div>/g;
    verificar(
      'duarte: o retrato na coluna fixa, com o nome, o menu e o botão; a próxima hora ali e na barra do telemóvel, que está sempre à vista',
      /<header class="topo ficha">\s*<div class="ficha__fotografia"><img src="[^"]+duarte-exemplo-retrato\.jpg" alt="Fotografia de Duarte Exemplo"/.test(sobrias.lado) &&
        (sobrias.lado.match(atalhos) ?? []).length === 2 &&
        sobrias.lado.includes('<div class="barra-movel barra-lado" data-sempre>'),
    );
    verificar(
      'sofia: a fotografia da sala abre a página, e o contacto fica na abertura, com as vagas em texto',
      /<figure class="abertura__foto abertura__foto--sala"><img src="[^"]+sofia-exemplo-2\.jpg"/.test(sobrias.tarde) && /<div class="abertura__agora"><p class="vagas vagas--sim">/.test(sobrias.tarde) && sobrias.tarde.includes('<ul class="precos">'),
    );
    const opcoes = [...sobrias.indice.matchAll(/<a class="opcao" href="([^"]+)" data-contacto="whatsapp" data-servico="([^"]+)">/g)];
    verificar(
      'beatriz: logo a seguir à frase, uma opção por consulta, com o preço e o seu pedido no WhatsApp',
      opcoes.length === 3 &&
        sobrias.indice.indexOf('id="consultas"') < sobrias.indice.indexOf('id="ajuda"') &&
        new Set(opcoes.map(([, ligacao]) => ligacao)).size === 3 &&
        opcoes.every(([, ligacao, servico]) => decodeURIComponent(ligacao).toLowerCase().includes(servico.toLowerCase())),
      opcoes.map(([, ligacao]) => decodeURIComponent(ligacao)).join(' | '),
    );
    Object.assign(paginas, sobrias);

    // "Não são peles": as famílias partilham menos de 35% das classes do conteúdo (o topo, o rodapé e a parte legal são
    // comuns de propósito, por isso só conta o que está entre a abertura e os contactos; as peças comuns do base.css e os
    // nomes das secções também não contam)
    const doBase = new Set([...fs.readFileSync(path.join(__dirname, '..', 'modelos', 'sites', 'base.css'), 'utf8').matchAll(/\.([a-z][\w-]*)/g)].map((achado) => achado[1]));
    const classesDe = (pagina) => {
      const conteudo = pagina.slice(pagina.indexOf('id="inicio"'), pagina.indexOf('id="contactos"'));
      return new Set([...conteudo.matchAll(/class="([^"]+)"/g)].flatMap((achado) => achado[1].split(/\s+/)).filter((classe) => !doBase.has(classe) && !/^seccao(--|$)/.test(classe)));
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
    r = await obter('/recursos/sites/letras/caveat-v1.woff2');
    verificar('as letras do Caderno (Fredoka e Caveat) servem-se', r.status === 200 && (await obter('/recursos/sites/letras/fredoka-v1.woff2')).status === 200);
    const daSpectral = await Promise.all(['spectral-300-v1.woff2', 'spectral-400-v1.woff2', 'spectral-italico-v1.woff2'].map((letra) => obter(`/recursos/sites/letras/${letra}`)));
    const dasSobrias = await Promise.all(['familjen', 'brygada', 'franklin'].flatMap((letra) => [`${letra}-v1.woff2`, `${letra}-v1-ext.woff2`]).map((letra) => obter(`/recursos/sites/letras/${letra}`)));
    verificar('as letras da Lado, da Tarde e da Índice servem-se', dasSobrias.every((resposta) => resposta.status === 200));
    verificar('as letras da Sala (a Spectral a 300, a 400 e em itálico) servem-se', daSpectral.every((resposta) => resposta.status === 200));
    // As cores do CSS de cada família vêm só das variáveis da paleta (as do Caderno, fixas, também: identidade/paleta.js)
    const pastaDasFamilias = path.join(__dirname, '..', 'modelos', 'sites', 'familias');
    const escritas = fs
      .readdirSync(pastaDasFamilias)
      .filter((ficheiro) => ficheiro.endsWith('.css'))
      .filter((ficheiro) => /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|oklch)\(/i.test(fs.readFileSync(path.join(pastaDasFamilias, ficheiro), 'utf8').replace(/\/\*[^]*?\*\//g, '')));
    verificar('nenhuma família escreve cores no CSS: só usa as variáveis da paleta', escritas.length === 0, escritas.join(', '));

    // ---------- Na página principal, "Os desenhos": os nove exemplos, com as imagens de scripts/exemplos.cjs ----------
    html = await texto('/');
    const exemplosNaPrincipal = ['ines', 'rita', 'nutricao', 'teresa', 'marta', 'ines-sala', 'duarte', 'sofia', 'beatriz'];
    verificar(
      'a página principal mostra os nove desenhos, cada um a levar ao seu exemplo',
      html.includes('id="desenhos"') && exemplosNaPrincipal.every((nome) => html.includes(`href="/exemplos/${nome}"`) && html.includes(`src="/recursos/principal/exemplos/${nome}.webp"`)),
    );
    verificar(
      'e as quatro da psicologia com «Feito para a psicologia», e os textos dizem nove desenhos',
      html.includes('<span class="desenho__nome" data-carrossel-nome>Sala</span>') &&
        (html.match(/<span class="desenho__feito">Feito para a psicologia<\/span>/g) ?? []).length === 4 &&
        html.includes('Nove desenhos, <em>a tua cor</em>.') &&
        html.includes('Um de nove desenhos, com as tuas cores') &&
        !/(cinco|seis) desenhos/i.test(html),
    );
    const imagens = await Promise.all(exemplosNaPrincipal.map((nome) => obter(`/recursos/principal/exemplos/${nome}.webp`)));
    verificar('e as imagens servem-se', imagens.every((resposta) => resposta.status === 200 && resposta.headers.get('content-type') === 'image/webp'));
    verificar('o resto da pasta da página principal não', (await obter('/recursos/principal/config.json')).status === 404 && (await obter('/recursos/principal/index.html')).status === 404);

    // ---------- As páginas interiores ----------
    html = await texto('/exemplos/ines/privacidade');
    verificar('o aviso de privacidade, no mesmo desenho e com a identificação legal', html.includes('data-familia="editorial"') && html.includes('Que dados recolho') && html.includes('<dt>Cédula profissional</dt><dd>N.º 00000'));
    verificar('nas páginas interiores, o menu leva à página inicial', html.includes('href="/exemplos/ines#consultas"'));
    // Os exemplos mostram só o que o serviço entrega (16/12/2026): sem artigos nem prazos de resposta que ninguém prometeu
    verificar('os exemplos não têm artigos nem prometem um prazo de resposta', Object.values(paginas).every((pagina) => !pagina.includes('id="textos"') && !/próprio dia/.test(pagina)));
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

    // E em Caderno: as três letras (Fredoka, Caveat e Figtree) com as licenças, e as do Mosaico saem
    base.bd
      .prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?")
      .run(JSON.stringify({ familia: 'caderno', semente: 'marta', matiz: 200, croma: 0.1, estrategia: 'analoga', variantes: { inicio: 'tipografico' } }), marta.id);
    r = await publicar(admin, marta.id);
    const emCaderno = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
    verificar(
      'em Caderno, publica-se com o CSS e as três letras do Caderno, com as licenças, e sem as do Mosaico',
      r.status === 200 &&
        emCaderno.includes('href="familias/caderno.css"') &&
        ['fredoka-v1.woff2', 'caveat-v1.woff2', 'figtree-v1.woff2', 'LICENCA-fredoka.txt', 'LICENCA-caveat.txt', 'LICENCA-figtree.txt'].every((ficheiro) => fs.existsSync(path.join(pasta, 'letras', ficheiro))) &&
        !fs.existsSync(path.join(pasta, 'letras', 'bricolage-v1.woff2')),
    );
    // Sem fotografias, a colagem leva o monograma num post-it, colado sobre os recortes de papel gerados
    verificar(
      'em Caderno, sem fotografias: o monograma colado sobre os recortes gerados, e o favicon no post-it',
      /<section class="rosto rosto--tipografico" id="inicio"/.test(emCaderno) && /<span class="colada__recortes" aria-hidden="true"><svg class="padrao padrao--recortes"[^]*?<span class="colada__monograma"><svg/.test(emCaderno),
    );
    // E na Sala (a Marta Teste é psicóloga): as três letras da Spectral e a Figtree, com as licenças, e as do Caderno saem
    base.bd
      .prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?")
      .run(JSON.stringify({ familia: 'sala', semente: 'marta', matiz: 200, croma: 0.1, estrategia: 'analoga', variantes: { inicio: 'tipografico' } }), marta.id);
    r = await publicar(admin, marta.id);
    const naSala = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
    verificar(
      'na Sala, publica-se com o CSS e as letras da Sala, com as licenças, e sem as do Caderno',
      r.status === 200 &&
        naSala.includes('data-familia="sala"') &&
        naSala.includes('href="familias/sala.css"') &&
        naSala.includes('href="letras/spectral-300-v1.woff2" as="font"') &&
        ['spectral-300-v1.woff2', 'spectral-400-v1.woff2', 'spectral-italico-v1.woff2', 'figtree-v1.woff2', 'LICENCA-spectral.txt', 'LICENCA-figtree.txt'].every((ficheiro) => fs.existsSync(path.join(pasta, 'letras', ficheiro))) &&
        !fs.existsSync(path.join(pasta, 'letras', 'fredoka-v1.woff2')),
    );
    // Sem fotografias, o vão da porta só tem a luz; e o favicon é a placa de latão, com as cores escritas
    verificar(
      'na Sala, sem fotografias: a porta aberta só com a luz, e o favicon na placa de latão',
      /<section class="entrada entrada--tipografico" id="inicio"/.test(naSala) && naSala.includes('<div class="porta__vao"></div>') && naSala.includes(encodeURIComponent('fill="#D4BF99"')),
    );
    // A Sala é só da psicologia: um site que muda de profissão passa para a família que a substitui (o Atelier), sem perder
    // a escolha guardada, e volta à Sala se voltar à psicologia
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.profissao', 'nutricao') WHERE id = ?").run(marta.id);
    r = await publicar(admin, marta.id);
    const fora = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
    verificar(
      'a Sala num site que deixou de ser de psicologia publica-se no Atelier, com as letras dele, e a escolha guardada fica',
      r.status === 200 &&
        fora.includes('data-familia="atelier"') &&
        fs.existsSync(path.join(pasta, 'letras', 'fraunces-suave-v1.woff2')) &&
        !fs.existsSync(path.join(pasta, 'letras', 'spectral-300-v1.woff2')) &&
        base.cliente('Marta Teste').dados.identidade.familia === 'sala',
    );
    verificar(
      'no Atelier, sem fotografias: o monograma no arco, limpo',
      /<section class="abertura abertura--tipografico" id="inicio"/.test(fora) && fora.includes('<figure class="arco"><div class="arco__monograma" aria-hidden="true"><svg') && !/sublinhado|padrao--(onda|forma)/.test(fora),
    );
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.profissao', 'psicologia') WHERE id = ?").run(marta.id);
    r = await publicar(admin, marta.id);
    verificar('e volta à Sala quando volta à psicologia', r.status === 200 && fs.readFileSync(path.join(pasta, 'index.html'), 'utf8').includes('data-familia="sala"'));

    // ---------- Sem retrato, com uma fotografia do espaço (desde 9/11/2026, os exemplos têm todos retrato ou a equipa) ----------
    const espaco = new Blob([await fotografia({ largura: 1200, altura: 900, cor: '#C9B79C' })], { type: 'image/jpeg' });
    r = await fazerPedido(
      { nome: 'Rui Espaço', cedula: '12348', email: 'rui.espaco@example.com', identidade: { familia: 'mosaico', semente: 'rui', matiz: 160, croma: 0.08, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio: 'sala' } } },
      { campos: { galeria: espaco } },
    );
    const rui = base.cliente('Rui Espaço');
    verificar('um pedido com uma fotografia do espaço e sem retrato entra', r.status === 200 && rui?.dados.galeria?.length === 1 && !rui.dados.fotografia, JSON.stringify(r.corpo));
    r = await publicar(admin, rui.id);
    const doRui = () => fs.readFileSync(path.join(app.publicar, rui.slug, 'index.html'), 'utf8');
    verificar('no Mosaico, a sala numa fotografia quadrada, na abertura', r.status === 200 && /<figure class="foto">(?:<picture><source[^>]*>)?<img/.test(doRui()));
    base.bd
      .prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?")
      .run(JSON.stringify({ familia: 'essencial', semente: 'rui', matiz: 255, croma: 0.1, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio: 'sala' } }), rui.id);
    r = await publicar(admin, rui.id);
    verificar(
      'na Essencial, sem retrato: a fotografia da sala abre o cartão, e o monograma fica por baixo dela, ao lado do nome',
      r.status === 200 &&
        doRui().includes('<section class="perfil perfil--sala" id="inicio"') &&
        /<figure class="perfil__espaco">(?:<picture><source[^>]*>)?<img[^]*?<\/figure>\s*<div class="perfil__quem"><span class="perfil__monograma" aria-hidden="true"><svg/.test(doRui()) &&
        !doRui().includes('class="perfil__foto"'),
    );
    // No /comecar: a Sala desenha-se na psicologia; noutra profissão (uma proposta guardada de antes), no Atelier
    const previaEm = async (profissao) =>
      (
        await obter('/api/pre-visualizar-pedido', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ respostas: { nome: 'Rui Sala', profissao, identidade: { familia: 'sala', semente: 'rui', matiz: 30, croma: 0.1, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio: 'tipografico' } } } }),
        })
      ).text();
    verificar(
      'a pré-visualização do /comecar na Sala: na psicologia, a Sala; na nutrição, o Atelier',
      (await previaEm('psicologia')).includes('data-familia="sala"') && (await previaEm('nutricao')).includes('data-familia="atelier"'),
    );

    // A pré-visualização do /comecar em Caderno desenha-se sem o script
    r = await obter('/api/pre-visualizar-pedido', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ respostas: { nome: 'Rui Caderno', profissao: 'terapia-da-fala', identidade: { familia: 'caderno', semente: 'rui', matiz: 30, croma: 0.1, estrategia: 'analoga', intensidade: 'suave', variantes: { inicio: 'tipografico' } } } }),
    });
    const previa = await r.text();
    verificar('a pré-visualização do /comecar em Caderno, sem o script e com "sessão" na terapia da fala', r.status === 200 && previa.includes('data-familia="caderno"') && !previa.includes('<script>\n') && previa.includes('>Marcar sessão</a>'));

    // Uma identidade com valores estranhos não parte nada: fica com o que é válido
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?").run(JSON.stringify({ familia: 'editorial', matiz: 'azul', croma: 9, estrategia: '<b>' }), marta.id);
    r = await publicar(admin, marta.id);
    verificar('uma identidade com valores inválidos publica-se na mesma, com os valores certos', r.status === 200 && !fs.readFileSync(path.join(pasta, 'index.html'), 'utf8').includes('<b>'));
    base.bd.prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?").run(JSON.stringify({ familia: 'inventada' }), marta.id);
    r = await publicar(admin, marta.id);
    verificar('uma família que não existe publica-se na família que a migração lhe dá', r.status === 200 && /data-familia="(editorial|atelier|mosaico|essencial|caderno|sala|lado|tarde|indice)"/.test(fs.readFileSync(path.join(pasta, 'index.html'), 'utf8')));
  } finally {
    base?.bd.close();
    await app.parar();
  }
});
