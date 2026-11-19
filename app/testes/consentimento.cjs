// A ferramenta grátis do consentimento informado (/consentimento-informado): o formulário, os dois documentos (o mesmo
// modelo que os clientes têm na app), os erros, e que nada fica guardado. Antes de abrir, leva à lista de lançamento.
const { abrirBaseDeDados, arrancarApp, executar, obter, texto, verificar } = require('./ajudas.cjs');

const DADOS = {
  nome: 'Inês Exemplo', titulo: 'Psicóloga clínica', cedula: '00000', onde: 'ambos', cidade: 'Braga', morada: 'Rua do Exemplo, 10, 4700-000 Braga',
  duracao: '50', preco: '55', telefone: '+351 900 000 000', email: 'ines@example.com',
};
const pedirDocumento = (campos) => obter('/consentimento-informado/documento', { method: 'POST', body: new URLSearchParams(campos) });

executar(async () => {
  let app = await arrancarApp({ env: { CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  let base;
  try {
    // ---------- A página ----------
    let html = await texto('/consentimento-informado?de=instagram');
    verificar('a página tem o formulário, que abre o documento num separador novo', html.includes('action="/consentimento-informado/documento"') && html.includes('target="_blank"'));
    verificar('com os dois documentos', html.includes('value="consentimento"') && html.includes('value="contrato"'));
    verificar(
      'com o endereço canónico (sem o ?de= das campanhas) e a pré-visualização para as redes',
      /rel="canonical" href="[^"?]+\/consentimento-informado"/.test(await texto('/consentimento-informado?de=facebook')) && html.includes('<meta property="og:title"') && html.includes('<meta property="og:image"'),
    );
    verificar('e diz que não guarda nada', /não guardamos nada do que escreves/i.test(html));
    verificar('o preço da calculadora (?preco=37) chega já escrito', /id="d-preco"[^>]*value="37"/.test(await texto('/consentimento-informado?preco=37')));
    verificar('um preço que não é um preço não entra', !(await texto('/consentimento-informado?preco=<b>1</b>')).includes('<b>1</b>'));
    verificar(
      'escolhe-se o documento em cartões (o consentimento já escolhido), com um botão só, e a folha ao lado mostra como fica',
      /<input type="radio" name="peca"[^>]*checked=""[^>]*value="consentimento"/.test(html) && html.includes('Criar o documento') && html.includes('class="previa"'),
    );
    verificar(
      'o cabeçalho (escuro, com a abertura verde) fica no topo, com o menu da página principal, como na calculadora',
      html.includes('<header class="topo topo--escuro">') &&
        html.includes('class="abertura-pinho abertura-pinho--pousada"') &&
        html.includes('class="topo__menu"') &&
        html.includes('href="/consentimento-informado" aria-current="page"') &&
        html.includes('Voltar ao início') &&
        ['o-que-diz', 'o-teu-site'].every((id) => html.includes(`id="${id}" data-seccao="`)),
    );
    verificar(
      'antes de abrir, só para psicólogos: a profissão vai escondida, sem as outras',
      html.includes('<input type="hidden" id="d-profissao" name="profissao" value="psicologia"/>') && !html.includes('nutricionistas') && !html.includes('Na nutrição') && html.includes('<title>Consentimento informado para psicólogos: modelo grátis'),
    );
    verificar('antes de abrir, leva à lista de lançamento', html.includes('href="/#lista"') && !html.includes('href="/comecar"'));
    verificar('e conta a visita na origem certa', html.includes('consentimento') && html.includes('instagram'));

    // ---------- Os documentos ----------
    let r = await pedirDocumento({ ...DADOS, peca: 'consentimento' });
    html = await r.text();
    verificar('o consentimento sai preenchido', r.status === 200 && html.includes('Inês Exemplo') && html.includes('n.º 00000') && html.includes('Ordem dos Psicólogos Portugueses'));
    verificar('com os contactos, o preço e as consultas online', html.includes('ines@example.com') && html.includes('55 €') && html.includes('Consultas online'));
    verificar(
      'com o que o Código Deontológico de 2024 pede (direito de terminar, limites do sigilo, redes sociais, gravações e registos)',
      ['sem ter de se justificar', 'na minha defesa, num processo judicial ou disciplinar', 'redes sociais', 'só se faz com o seu consentimento escrito', 'durante 5 anos'].every((frase) => html.includes(frase)),
    );
    verificar(
      'com as secções numeradas, a declaração formal ("Eu, ___, declaro que") e feito em duplicado',
      html.includes('documento--numerado') && html.includes('<h2>Declaração de consentimento</h2>') && html.includes('Eu, <span class="linha"></span>, declaro que:') && html.includes('Feito em duplicado'),
    );
    verificar('pronto a imprimir, e o Voltar leva ao formulário', html.includes('window.print') || html.includes('Imprimir'));
    verificar(
      'tem a barra de formatação, mas a versão grátis não guarda as mudanças (e diz porquê)',
      html.includes('data-editor') && !html.includes('data-guardar="') && html.includes('Na versão grátis, as mudanças não ficam guardadas'),
    );
    verificar('o Voltar leva ao formulário', html.includes('href="/consentimento-informado"'));
    r = await pedirDocumento({ ...DADOS, onde: 'consultorio', peca: 'contrato' });
    html = await r.text();
    verificar('o contrato terapêutico também', r.status === 200 && html.includes('Contrato terapêutico') && html.includes('Inês Exemplo'));
    verificar('com as secções numeradas, o paciente identificado na abertura e feito em duplicado', html.includes('documento--numerado') && html.includes('e <span class="linha"></span>, paciente, é feito este acordo') && html.includes('Feito em duplicado, em Braga, a'));
    verificar('e sem consultas online, não fala delas no consentimento', !(await (await pedirDocumento({ ...DADOS, onde: 'consultorio', peca: 'consentimento' })).text()).includes('<h2>Consultas online</h2>'));

    // ---------- Os erros ----------
    r = await pedirDocumento({ ...DADOS, cedula: '', peca: 'consentimento' });
    verificar('sem a cédula, volta ao formulário', r.status === 303 && r.headers.get('location') === '/consentimento-informado?erro=cedula#formulario', r.headers.get('location'));
    verificar('a dizer o que falta', (await texto('/consentimento-informado?erro=cedula')).includes('Escreve o número da tua cédula profissional, como está no cartão da Ordem ou da ACSS'));
    r = await pedirDocumento({ ...DADOS, cedula: 'OPP 12A', peca: 'consentimento' });
    verificar('uma cédula que não é da Ordem (letras) também volta', r.headers.get('location')?.includes('erro=cedula'));
    r = await pedirDocumento({ ...DADOS, cedula: '1234567', peca: 'consentimento' });
    verificar('e uma com mais de 6 algarismos', r.headers.get('location')?.includes('erro=cedula'));
    r = await pedirDocumento({ ...DADOS, cedula: ' 012 345 ', peca: 'consentimento' });
    verificar('os espaços não contam', r.status === 200);

    // ---------- O telefone, com o indicativo ----------
    r = await pedirDocumento({ ...DADOS, indicativo: '+351', telefone: '912345678', peca: 'consentimento' });
    verificar('um número português sai em grupos de três, sem indicativo', (await r.text()).includes('912 345 678'));
    r = await pedirDocumento({ ...DADOS, indicativo: '+44', telefone: '07911 123456', peca: 'consentimento' });
    verificar('um número de outro país sai com o indicativo e sem o 0 da frente', (await r.text()).includes('+44 7911 123456'));
    r = await pedirDocumento({ ...DADOS, indicativo: '+351', telefone: '9123456789', peca: 'consentimento' });
    verificar('em Portugal, mais de 9 algarismos não passa', r.headers.get('location')?.includes('erro=contactos'));
    r = await pedirDocumento({ ...DADOS, indicativo: '+351', telefone: '812345678', peca: 'consentimento' });
    verificar('nem um número que não começa por 2, 3 ou 9', r.headers.get('location')?.includes('erro=contactos'));
    r = await pedirDocumento({ ...DADOS, indicativo: '+33', telefone: '612345678', peca: 'consentimento' });
    verificar('em França, 9 algarismos passam', r.status === 200);
    html = await texto('/consentimento-informado');
    verificar(
      'o telefone tem a lista dos indicativos, com Portugal escolhido, e as sugestões do título são fichas (sem a lista do browser)',
      /<select id="d-telefone-indicativo" name="indicativo" aria-label="Indicativo do país">/.test(html) &&
        /<option value="\+351" selected="">Portugal \(\+351\)<\/option>/.test(html) &&
        !html.includes('<datalist') &&
        html.includes('aria-label="Sugestões para como te apresentas"'),
    );
    html = await texto('/consentimento-informado');
    verificar(
      'cada campo tem o lugar da mensagem da verificação ao vivo, ligado ao campo para os leitores de ecrã',
      ['nome', 'titulo', 'cedula', 'cidade', 'morada', 'preco', 'telefone', 'email'].every(
        (campo) => html.includes(`aria-describedby="d-${campo}-erro"`) && html.includes(`id="d-${campo}-erro" aria-live="polite" hidden=""`),
      ),
    );
    r = await pedirDocumento({ ...DADOS, onde: 'consultorio', cidade: '', peca: 'consentimento' });
    verificar('com consultório, a cidade faz falta', r.headers.get('location')?.includes('erro=onde'));
    verificar('um erro inventado não aparece', !(await texto('/consentimento-informado?erro=<b>olá</b>')).includes('olá'));
    r = await pedirDocumento({ ...DADOS, peca: 'cartaz-qr' });
    verificar('só estes dois documentos', r.status === 303 && r.headers.get('location') === '/consentimento-informado');
    r = await obter('/consentimento-informado/documento');
    verificar('o endereço do documento, aberto diretamente, volta ao formulário', r.status === 303 && r.headers.get('location') === '/consentimento-informado');

    verificar('está no mapa do site', (await texto('/sitemap.xml')).includes('/consentimento-informado'));
    verificar('e no rodapé da página principal', (await texto('/')).includes('href="/consentimento-informado"'));

    // ---------- Nada fica guardado (a ferramenta nem abre a base de dados: as páginas de cima é que a criaram) ----------
    base = abrirBaseDeDados(app);
    verificar('não fica nenhum cliente nem pedido', Number(base.bd.prepare("SELECT COUNT(*) AS n FROM clientes WHERE estado <> 'exemplo'").get().n) === 0);
    base.fechar();
    base = null;
  } finally {
    base?.fechar();
    await app.parar();
  }

  // ---------- Depois de abrir, leva ao /comecar ----------
  app = await arrancarApp({ pasta: app.pasta, env: { CONSULTORIO_PRE_LANCAMENTO: 'nao' } });
  try {
    const html = await texto('/consentimento-informado');
    verificar('depois de abrir, leva ao /comecar', html.includes('href="/comecar"') && !html.includes('href="/#lista"'));
  } finally {
    await app.parar();
  }
});
