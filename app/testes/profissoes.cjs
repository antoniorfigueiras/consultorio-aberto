// As quatro profissões (lib/pedido/profissao.js e modelos/site/profissoes.json): cada uma tem tudo o que o assistente, a validação
// e os sites precisam, a cédula de cada uma segue o formato da sua ordem, e as perguntas frequentes não prometem nada.
// Depois, na app: a pré-visualização sai com a ordem e as regras certas, o /comecar começa pela profissão, e os pedidos de
// cada profissão (e de uma clínica com duas) seguem as regras de cada uma.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, fazerPedido, json, obter, publicar, servicoDeEmail, texto, verificar } = require('./ajudas.cjs');

const PROIBIDAS = /\b(cura|curar|garant\w*|eficaz|o melhor|únic[oa]|milagr\w*|sem efeitos secundários)\b/i;

// Cédulas válidas e inválidas de cada profissão (pesquisa/10-outras-profissoes.md)
const CEDULAS = {
  psicologia: { certas: ['12345', '000123', '12 345'], erradas: ['1234N', '1234567', 'C-012345678'] },
  nutricao: { certas: ['1092N', '0383D', '1234 n'], erradas: ['12345', 'N1234', '1234X'] },
  fisioterapia: { certas: ['1059', '14485'], erradas: ['1059N', 'C-012345678', '1234567'] },
  'terapia-da-fala': { certas: ['C-046349170', 'C046349170', '046349170', 'C- 070380171'], erradas: ['12', 'C-12', '1234N'] },
};

executar(async () => {
  const { PROFISSOES, PROFISSAO_PREDEFINIDA, cedulaValida, daProfissao } = await import(pathToFileURL(path.join(APP, 'src', 'lib', 'pedido', 'profissao.js')).href);
  const doJson = JSON.parse(fs.readFileSync(path.join(APP, 'modelos', 'site', 'profissoes.json'), 'utf8'));

  // ---------- Os dados de cada profissão ----------
  verificar('as mesmas quatro profissões no módulo e no JSON', Object.keys(PROFISSOES).sort().join() === Object.keys(doJson).sort().join() && Object.keys(PROFISSOES).length === 4);
  for (const [chave, profissao] of Object.entries(PROFISSOES)) {
    const dados = doJson[chave];
    verificar(
      `${profissao.nome}: títulos, públicos, áreas, durações e serviço`,
      profissao.titulos.length >= 1 && profissao.titulosClinica.length >= 2 && profissao.paraQuem.length >= 5 && profissao.areas.length >= 10 &&
        profissao.duracoes.includes(profissao.duracao) && Boolean(profissao.servico) && Boolean(profissao.profissional?.plural),
    );
    verificar(
      `${profissao.nome}: as perguntas que um site novo não mostra existem no JSON, e ficam as do encaminhamento e da fatura`,
      profissao.perguntasTiradas.length >= 2 && profissao.perguntasTiradas.every((tirada) => dados.perguntas.some(({ pergunta }) => pergunta === tirada)) && !profissao.perguntasTiradas.some((tirada) => /fatura|encaminhamento|prescrição/i.test(tirada)),
      profissao.perguntasTiradas.join(' | '),
    );
    verificar(
      `${profissao.nome}: a ordem (ou a ACSS), as regras, a conservação dos registos e o Google`,
      Boolean(dados.ordem) && ['ordem', 'acss'].includes(dados.regulador) && /^https:\/\//.test(dados.codigo ?? '') && (dados.regulador === 'acss' ? Boolean(dados.codigoNome) : Boolean(dados.estatuto)) &&
        /5 anos/.test(dados.conservacao ?? '') && Boolean(dados.categoriaGoogle),
    );
    verificar(
      `${profissao.nome}: as perguntas frequentes (5 ou 6, sem repetir a primeira consulta, que tem a secção dela) e o texto da primeira consulta, sem promessas`,
      [5, 6].includes(dados.perguntas?.length) && !dados.perguntas.some(({ pergunta }) => /primeira (consulta|sessão)/i.test(pergunta)) && dados.primeiraConsulta?.length > 40 && !PROIBIDAS.test(dados.primeiraConsulta) && dados.perguntas.every(({ pergunta, resposta }) => pergunta?.endsWith('?') && resposta?.length > 20 && !PROIBIDAS.test(resposta)),
      dados.perguntas?.map(({ resposta }) => resposta.match(PROIBIDAS)?.[0]).filter(Boolean).join(', '),
    );
    const { certas, erradas } = CEDULAS[chave];
    verificar(
      `${profissao.nome}: a cédula segue o formato (${certas[0]})`,
      certas.every((cedula) => cedulaValida(cedula, chave)) && erradas.every((cedula) => !cedulaValida(cedula, chave)) && cedulaValida(profissao.cedula.exemplo, chave),
      [...certas.filter((cedula) => !cedulaValida(cedula, chave)), ...erradas.filter((cedula) => cedulaValida(cedula, chave))].join(', '),
    );
  }
  verificar('"especialista" só com as especialidades que existem: as 3 da nutrição', PROFISSOES.nutricao.especialidades.length === 3 && PROFISSOES.fisioterapia.especialidades.length === 0 && PROFISSOES['terapia-da-fala'].especialidades.length === 0);
  verificar('a fisioterapia e a terapia da fala precisam de licença, a nutrição não', PROFISSOES.fisioterapia.licenca && PROFISSOES['terapia-da-fala'].licenca && !PROFISSOES.nutricao.licenca);
  verificar('na fisioterapia, a ajuda da licença lembra o preçário à vista no consultório', /preçário à vista/.test(PROFISSOES.fisioterapia.notaDoEspaco) && !PROFISSOES['terapia-da-fala'].notaDoEspaco);
  verificar('na fisioterapia, sempre "Fisioterapeuta" e nenhuma "clínica" nos títulos', PROFISSOES.fisioterapia.titulos.join() === 'Fisioterapeuta' && !PROFISSOES.fisioterapia.titulosClinica.some((titulo) => /cl[ií]nica/i.test(titulo)));
  verificar('uma profissão que não existe conta como psicologia', daProfissao('inventada') === PROFISSOES[PROFISSAO_PREDEFINIDA] && cedulaValida('12345', 'inventada'));

  // ---------- Na app ----------
  const correio = await servicoDeEmail();
  const app = await arrancarApp({ env: correio.env });
  try {
    const previa = async (respostas) => (await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas }) })).text();
    let html = await previa({ profissao: 'nutricao', nome: 'Marta Nutri', cedula: '1092N', paraQuem: ['Adultos'], onde: 'online' });
    verificar(
      'a pré-visualização de uma nutricionista: a frase da biblioteca da nutrição (no tom sereno, sem gosto), a cédula da Ordem dos Nutricionistas e as regras',
      JSON.parse(fs.readFileSync(path.join(APP, 'modelos', 'textos', 'nutricao.json'), 'utf8')).aberturas.individual.sereno.some((frase) => html.includes(frase.replace('{onde}', 'online'))) && html.includes('1092N') && html.includes('Ordem dos Nutricionistas') && html.includes('Lei n.º 51/2010') && html.includes('ordemdosnutricionistas.pt'),
    );
    verificar('e as perguntas frequentes da nutrição', html.includes('As consultas online funcionam?') && !html.includes('Como sei se preciso de um psicólogo?'));
    html = await previa({ profissao: 'terapia-da-fala', nome: 'Rui Fala', cedula: 'C-046349170', onde: 'online' });
    verificar(
      'a de um terapeuta da fala: a cédula da ACSS e o Decreto-Lei 320/99, sem "Código Deontológico"',
      html.includes('C-046349170') && html.includes('ACSS') && html.includes('Decreto-Lei n.º 320/99') && !html.includes('Código Deontológico'),
    );
    html = await previa({ nome: 'Inês Psi', cedula: '12345', onde: 'online' });
    verificar('sem profissão, continua a ser psicologia', html.includes('Ordem dos Psicólogos Portugueses') && html.includes('Lei n.º 57/2008'));

    // ---------- O /comecar começa pela profissão ----------
    html = await texto('/comecar');
    verificar(
      'o /comecar começa pela profissão, com as quatro',
      html.includes('Qual é a tua profissão?') && ['Psicologia', 'Nutrição', 'Fisioterapia', 'Terapia da fala'].every((nome) => html.includes(nome)) && html.includes('data-passo="profissao"'),
    );

    // ---------- Pedidos de cada profissão, com a cédula e as regras de cada uma ----------
    let r = await fazerPedido({ nome: 'Inês Psi', cedula: '1092N' });
    verificar('a cédula de um psicólogo com letra é recusada, com o formato da Ordem', r.status === 400 && /só tem algarismos/.test(r.corpo.erros?.cedula ?? ''), JSON.stringify(r.corpo.erros));
    r = await fazerPedido({ profissao: 'nutricao', nome: 'Marta Nutri', titulo: 'Nutricionista', cedula: '1092N', paraQuem: ['Grávidas'], areas: ['Gestão do peso'] });
    const base = abrirBaseDeDados(app);
    const marta = base.cliente('Marta Nutri');
    verificar('uma nutricionista faz o pedido, com a cédula da Ordem dos Nutricionistas', r.status === 200 && marta?.dados.profissao === 'nutricao' && marta.dados.cedula === '1092N', JSON.stringify(r.corpo));
    r = await fazerPedido({ profissao: 'fisioterapia', nome: 'Rita Fisio', titulo: 'Terapeuta', cedula: '1059' });
    verificar('na fisioterapia, o título tem de dizer "Fisioterapeuta"', r.status === 400 && /Fisioterapeuta/.test(r.corpo.erros?.titulo ?? ''), JSON.stringify(r.corpo.erros));
    r = await fazerPedido({ profissao: 'fisioterapia', nome: 'Rita Fisio', titulo: 'Fisioterapeuta', cedula: '1059', licenca: 'L-123/2024' });
    const rita = base.cliente('Rita Fisio');
    verificar(
      'uma fisioterapeuta faz o pedido, com a licença do espaço',
      r.status === 200 && rita?.dados.profissao === 'fisioterapia' && rita.dados.licenca === 'L-123/2024',
      JSON.stringify(r.corpo),
    );
    r = await fazerPedido({ nome: 'Joana Psi', cedula: '12345', licenca: 'L-999' });
    verificar('a licença só se guarda nas profissões que a pedem', r.status === 200 && !base.cliente('Joana Psi')?.dados.licenca);
    r = await fazerPedido({ profissao: 'terapia-da-fala', nome: 'Rui Fala', titulo: 'Terapeuta da fala', cedula: 'C-046349170' });
    verificar('um terapeuta da fala faz o pedido, com a cédula da ACSS', r.status === 200 && base.cliente('Rui Fala')?.dados.profissao === 'terapia-da-fala');

    // ---------- Uma clínica com duas profissões ----------
    const equipa = [
      { nome: 'Ana Psi', titulo: 'Psicóloga', cedula: '12345', profissao: 'psicologia' },
      { nome: 'Nuno Nutri', titulo: 'Nutricionista', cedula: '12345', profissao: 'nutricao' },
    ];
    r = await fazerPedido({ tipo: 'clinica', nome: 'Clínica Equilíbrio', titulo: 'Clínica de psicologia', equipa });
    verificar('na clínica, a cédula de cada pessoa segue a sua profissão', r.status === 400 && /profissional 2/.test(r.corpo.erros?.equipa ?? ''), JSON.stringify(r.corpo.erros));
    equipa[1].cedula = '1234N';
    r = await fazerPedido({ tipo: 'clinica', nome: 'Clínica Equilíbrio', titulo: 'Clínica de psicologia', equipa });
    const clinica = base.cliente('Clínica Equilíbrio');
    verificar(
      'e a clínica multidisciplinar fica com a profissão de cada um',
      r.status === 200 && clinica?.dados.equipa.map((membro) => membro.profissao).join() === 'psicologia,nutricao',
      JSON.stringify(r.corpo),
    );
    // ---------- Os sites de cada profissão (a família que a migração lhes dá, e a Editorial) ----------
    const admin = await entrarNoPainel();
    const publicado = async (cliente) => {
      await publicar(admin, cliente.id);
      return fs.readFileSync(path.join(app.publicar, cliente.slug, 'index.html'), 'utf8');
    };
    const comIdentidade = (cliente) =>
      base.bd
        .prepare("UPDATE clientes SET dados = json_set(dados, '$.identidade', json(?)) WHERE id = ?")
        .run(JSON.stringify({ familia: 'editorial', semente: cliente.slug, matiz: 200, croma: 0.1, estrategia: 'complementar' }), cliente.id);
    let site = await publicado(rita);
    verificar(
      'o site da fisioterapeuta: a Ordem dela, a licença do espaço e o tipo para o Google',
      site.includes('emitida pela Ordem dos Fisioterapeutas') && site.includes('<dt>Licença de funcionamento</dt><dd>N.º L-123/2024</dd>') && site.includes('"@type":"Physiotherapy"'),
    );
    site = await publicado(base.cliente('Rui Fala'));
    verificar('o do terapeuta da fala: a cédula da ACSS e a lei que regula a profissão', site.includes('emitida pela ACSS') && site.includes('Decreto-Lei n.º 320/99') && site.includes('SpeechPathology'));
    site = await publicado(clinica);
    verificar(
      'o da clínica com duas profissões: o selo, quem emite cada cédula e as regras de cada uma',
      site.includes('Equipa de 2 profissionais') &&
        site.includes('os psicólogos são membros da Ordem dos Psicólogos Portugueses e os nutricionistas são membros da Ordem dos Nutricionistas') &&
        site.includes('Regras das profissões') && site.includes('1234N, Ordem dos Nutricionistas'),
    );
    comIdentidade(rita);
    site = await publicado(base.cliente('Rita Fisio'));
    verificar(
      'em Editorial, a fisioterapeuta tem a licença, o serviço "Sessão" e não tem a caixa de crise',
      site.includes('data-familia="editorial"') && site.includes('Licença de funcionamento') && site.includes('Sessão') && !site.includes('808 24 24 24'),
    );
    comIdentidade(clinica);
    site = await publicado(base.cliente('Clínica Equilíbrio'));
    verificar(
      'e a clínica com psicologia tem-na, com a ordem de cada pessoa e as regras das duas profissões',
      site.includes('808 24 24 24') && site.includes('1234N, Ordem dos Nutricionistas') && site.includes('Regras das profissões') && site.includes('Equipa de 2 profissionais'),
    );
    base.fechar();

    // ---------- Um diretório por profissão ----------
    html = await texto('/fisioterapeutas');
    verificar(
      '/fisioterapeutas mostra a fisioterapeuta publicada, com sessões (não consultas) e o tipo dela para o Google',
      html.includes('<h1 class="titulo-pagina">Encontrar um fisioterapeuta</h1>') && html.includes('Rita Fisio') && html.includes('Sessões de 50 minutos') && html.includes('"@type":"Physiotherapy"') && !html.includes('Clínica Equilíbrio'),
    );
    verificar(
      'com a página da cidade dela (e, com uma só cidade, sem a fila de onde nem filtros, que eram mais do que pessoas)',
      !html.includes('aria-label="Onde"') && !html.includes('aria-label="Área"') && (await texto('/fisioterapeutas/braga')).includes('<h1 class="titulo-pagina">Fisioterapeutas em Braga</h1>') && (await obter('/psicologos/braga')).status === 200,
    );
    html = await texto('/psicologos');
    verificar(
      'o dos psicólogos não a mostra, e a clínica com duas profissões diz quantos profissionais tem',
      !html.includes('Rita Fisio') && html.includes('Clínica Equilíbrio') && html.includes('Clínica com 2 profissionais'),
    );
    html = await texto('/terapeutas-da-fala');
    verificar('/terapeutas-da-fala tem o terapeuta da fala', html.includes('Encontrar um terapeuta da fala') && html.includes('Rui Fala') && html.includes('1 terapeuta da fala'));
    verificar('/nutricionistas existe mesmo sem ninguém publicado', (await texto('/nutricionistas')).includes('Ainda não há nutricionistas'));
    const sitemap = await texto('/sitemap.xml');
    verificar(
      'o sitemap tem os diretórios com gente, e deixa de fora o que está vazio',
      sitemap.includes('/fisioterapeutas</loc>') && sitemap.includes('/terapeutas-da-fala</loc>') && sitemap.includes('/psicologos</loc>') && !sitemap.includes('/nutricionistas'),
    );

    // ---------- A página principal e os guias, para as quatro ----------
    html = await texto('/');
    verificar(
      'a página principal é para profissionais de saúde, com as quatro profissões logo na abertura',
      html.includes('<title>Consultório Aberto · Sites para profissionais de saúde, prontos em 3 dias úteis</title>') &&
        html.includes('Para psicólogos, nutricionistas, fisioterapeutas e terapeutas da fala.') &&
        html.includes('Para que profissões é?') && !html.includes('só para psicólogos'),
    );
    verificar(
      'e o rodapé leva aos diretórios com profissionais (o da nutrição, ainda vazio, não)',
      ['href="/psicologos">Encontrar um psicólogo', 'href="/fisioterapeutas">Encontrar um fisioterapeuta', 'href="/terapeutas-da-fala">Encontrar um terapeuta da fala'].every((ligacao) => html.includes(ligacao)) &&
        !html.includes('Encontrar um nutricionista'),
    );
    html = await texto('/guias/quanto-cobrar-por-consulta-de-psicologia');
    verificar('o guia de quanto cobrar serve às quatro', html.includes('Guia para profissionais de saúde') && html.includes('Nutrição, fisioterapia e terapia da fala') && html.includes('5013'));
    verificar('o do Google Maps continua a ser para psicólogos', (await texto('/guias/google-maps-para-psicologos')).includes('Guia para psicólogos'));

    // ---------- Os documentos para os pacientes de cada profissão ----------
    const documento = (cliente, peca, membro = '') => texto(`/meu/imprimir/${peca}?cliente=${cliente.id}${membro ? `&membro=${membro}` : ''}`, admin);
    const semPsicologia = (doc) => !/psicológ|Psicólogos Portugueses/.test(doc) && !/{{/.test(doc);
    let doc = await documento(marta, 'consentimento');
    verificar(
      'o consentimento da nutricionista: o acompanhamento nutricional, a Ordem dela e nada de psicologia',
      doc.includes('Acompanhamento nutricional') && doc.includes('membro da Ordem dos Nutricionistas com a cédula profissional n.º 1092N') && semPsicologia(doc),
    );
    verificar('e, por ainda não ter sido revisto, o aviso "Modelo por rever"', doc.includes('Modelo por rever'));
    verificar('sem a defesa num processo nos limites do sigilo, que o código dela não prevê', doc.includes('quando a lei ou um tribunal o exigir') && !doc.includes('na minha defesa'));
    doc = await documento(rita, 'consentimento');
    verificar(
      'o da fisioterapeuta fala em sessões, explica o contacto físico e diz que o preçário está à vista',
      doc.includes('Cada sessão custa') && doc.includes('contacto físico') && doc.includes('O preçário está à vista no consultório.') && doc.includes('Ordem dos Fisioterapeutas') && semPsicologia(doc),
    );
    const outraVez = abrirBaseDeDados(app);
    const rui = outraVez.cliente('Rui Fala');
    outraVez.fechar();
    doc = await documento(rui, 'contrato');
    verificar('o contrato do terapeuta da fala tem a cédula da ACSS, sem Ordem', doc.includes('emitida pela ACSS') && !doc.includes('membro da') && semPsicologia(doc));
    for (const peca of ['privacidade-pacientes', 'registo-tratamentos']) {
      doc = await documento(rita, peca);
      verificar(`o ${peca} da fisioterapeuta, sem psicologia e com o prazo dela (sem dizer que é um mínimo)`, /5 anos depois do fim do acompanhamento/i.test(doc) && !doc.includes('mínimo') && semPsicologia(doc));
    }
    const nuno = clinica.dados.equipa.find((membro) => membro.profissao === 'nutricao');
    doc = await documento(clinica, 'consentimento', nuno.id);
    verificar('na clínica, os documentos do nutricionista da equipa seguem a profissão dele', doc.includes('Nuno Nutri') && doc.includes('Ordem dos Nutricionistas') && semPsicologia(doc));
    doc = await documento(clinica, 'consentimento');
    verificar('e os da psicóloga continuam os de psicologia, já revistos', doc.includes('Acompanhamento psicológico') && !doc.includes('Modelo por rever'));
    verificar(
      'o aviso de privacidade do site da clínica diz o prazo de cada profissão',
      /na psicologia, durante 5 anos[^;]*Código Deontológico[^;]*; na nutrição, durante 5 anos depois do fim do acompanhamento/.test(fs.readFileSync(path.join(app.publicar, clinica.slug, 'privacidade.html'), 'utf8')),
    );

    // ---------- A ferramenta grátis do consentimento, para as quatro ----------
    html = await texto('/consentimento-informado');
    verificar('a ferramenta grátis pergunta a profissão', html.includes('name="profissao"') && html.includes('value="terapia-da-fala"'));
    const gratis = { peca: 'consentimento', profissao: 'nutricao', nome: 'Inês Gratis', titulo: 'Nutricionista', cedula: '1092N', onde: 'consultorio', cidade: 'Porto', duracao: '45', preco: '50', telefone: '912345678', email: 'ines@exemplo.test' };
    r = await obter('/consentimento-informado/documento', { method: 'POST', body: new URLSearchParams(gratis) });
    doc = await r.text();
    verificar('e faz o consentimento de uma nutricionista', r.status === 200 && doc.includes('Acompanhamento nutricional') && doc.includes('1092N') && semPsicologia(doc), String(r.status));
    r = await obter('/consentimento-informado/documento', { method: 'POST', body: new URLSearchParams({ ...gratis, cedula: '12345' }) });
    verificar('com a cédula no formato da Ordem dela', r.status === 303 && /erro=cedula/.test(r.headers.get('location') ?? ''), `${r.status} ${r.headers.get('location')}`);

    // ---------- A lista de lançamento aceita as quatro ----------
    r = await obter('/api/lancamento', { method: 'POST', ...json({ email: 'fisio@exemplo.test', profissao: 'fisioterapia', consentimento: true }) });
    verificar('a lista de lançamento aceita uma fisioterapeuta', r.status === 200, String(r.status));
  } finally {
    await app.parar();
    await correio.fechar();
  }
});
