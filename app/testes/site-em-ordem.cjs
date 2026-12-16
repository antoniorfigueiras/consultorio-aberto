// A ferramenta grátis «O teu site está em ordem?» (/site-em-ordem): as dez perguntas, o resultado sem JavaScript (as
// respostas no endereço), que nada se guarda, as ligações e a visita contada. E o site que já têm, no pedido (/comecar).
const { abrirBaseDeDados, arrancarApp, entrarNoPainel, executar, fazerPedido, obter, texto, verificar } = require('./ajudas.cjs');

const PERGUNTAS = ['cedula', 'ers', 'identificacao', 'livro', 'privacidade', 'testemunhos', 'contacto', 'preco', 'atual', 'dominio'];
const endereco = (mudancas = {}) => `/site-em-ordem?${new URLSearchParams({ ...Object.fromEntries(PERGUNTAS.map((id) => [id, 'sim'])), ...mudancas })}`;

executar(async () => {
  let app = await arrancarApp({ env: { CONSULTORIO_PRE_LANCAMENTO: 'sim' } });
  let base;
  try {
    // ---------- A página ----------
    let html = await texto('/site-em-ordem?de=grupo-psicologos');
    verificar('tem as dez perguntas, cada uma com três respostas', PERGUNTAS.every((id) => (html.match(new RegExp(`type="radio"[^>]*name="${id}"|name="${id}"[^>]*type="radio"`, 'g')) ?? []).length === 3));
    verificar('sem respostas, não mostra nenhum resultado', !html.includes('id="resultado"'));
    verificar('com o endereço canónico sem parâmetros e a pré-visualização para as redes', /rel="canonical" href="[^"?]+\/site-em-ordem"/.test(html) && html.includes('<meta property="og:title" content="O teu site está em ordem?"'));
    verificar('diz que não guarda as respostas, e de quando são as regras', html.includes('Não guardamos as respostas') && /Regras verificadas em (<!-- -->)?outubro de 2026/.test(html));
    verificar('conta a visita com a origem', /pagina\\*":\\*"teste\\*",\\*"de\\*":\\*"grupo-psicologos/.test(html));
    verificar('a campanha segue no formulário', html.includes('<input type="hidden" name="de" value="grupo-psicologos"/>'));
    verificar('o menu tem-na marcada', html.includes('href="/site-em-ordem" aria-current="page"'));

    // ---------- O resultado, sem JavaScript ----------
    html = await texto(endereco());
    verificar('com tudo a «Sim», está em ordem e não tenta vender nada', html.includes('O teu site está em ordem.') && !html.includes('id="passar"') && !html.includes('Copiar a lista'));
    html = await texto(endereco({ ers: 'nao', livro: 'nao', preco: 'nao', dominio: 'nao-sei' }));
    verificar('diz quantas faltam e quantas estão por confirmar', html.includes('Faltam 3 coisas e 1 está por confirmar.'));
    verificar('com o que fazer e a fonte da regra', html.includes('Põe o número de registo na ERS ao pé da cédula.') && html.includes('Decreto-Lei n.º 156/2005, artigo 5.º-B'));
    verificar('o que está por confirmar diz onde se vê', html.includes('o titular é quem manda nele'));
    verificar('as regras vêm antes do resto', html.indexOf('<strong>O registo na ERS') < html.indexOf('<strong>O preço e a duração'));
    verificar('e, antes de abrir, leva à lista', html.includes('id="passar"') && html.includes('href="/#lista">Avisa-me no lançamento') && !html.includes('href="/comecar">Começar'));
    verificar('com uma só em falta, no singular', (await texto(endereco({ cedula: 'nao' }))).includes('Falta 1 coisa.'));
    verificar('só por confirmar', (await texto(endereco({ cedula: 'nao-sei', ers: 'nao-sei' }))).includes('Só faltam confirmar 2 coisas.'));
    html = await texto(endereco({ cedula: '<b>olá</b>' }));
    verificar('uma resposta inventada não conta nem aparece', !html.includes('id="resultado"') && !html.includes('<b>olá'));

    // ---------- Onde se encontra ----------
    html = await texto('/');
    verificar('a página principal leva lá: na abertura, na secção de quem já tem site e no rodapé', (html.match(/href="\/site-em-ordem"/g) ?? []).length >= 4 && html.includes('id="ja-tens-site"') && html.includes('Já tens site? Passamo-lo para&nbsp;cá.'));
    verificar('a abertura fala a quem começa e a quem já tem consultório', html.includes('Para psicólogos, a começar ou já com consultório'));
    verificar('está no mapa do site e no aviso de privacidade', (await texto('/sitemap.xml')).includes('/site-em-ordem') && (await texto('/privacidade')).includes('ao teste do site'));
    const contar = () => obter('/api/estatisticas', { method: 'POST', headers: { 'content-type': 'text/plain;charset=UTF-8', 'x-forwarded-for': '203.0.113.9', 'user-agent': 'Mozilla/5.0 Chrome/130' }, body: JSON.stringify({ principal: 'teste', de: 'grupo-psicologos' }) });
    await contar();
    base = abrirBaseDeDados(app);
    verificar('a visita fica contada, só em totais', Number(base.bd.prepare("SELECT SUM(total) AS total FROM visitas_principal WHERE pagina = 'teste' AND origem = 'grupo-psicologos'").get().total) === 1);
    base.fechar();
    base = null;
    await app.parar();

    // ---------- Depois de abrir: o botão leva ao /comecar, e o pedido leva o site que já têm ----------
    app = await arrancarApp();
    verificar('depois de abrir, leva ao /comecar', (await texto(endereco({ cedula: 'nao' }))).includes('href="/comecar">Começar o meu site'));
    let r = await fazerPedido({ nome: 'Marta Antiga', siteAtual: 'https://www.martaantiga.pt/' });
    base = abrirBaseDeDados(app);
    verificar('o pedido guarda o endereço do site que já têm', r.status === 200 && base.cliente('Marta Antiga').dados.siteAtual === 'martaantiga.pt', JSON.stringify(base.cliente('Marta Antiga').dados.siteAtual));
    r = await fazerPedido({ nome: 'Rui Errado', siteAtual: 'javascript:alert(1)' });
    verificar('um endereço que não é um site é recusado', r.status === 400 && !base.cliente('Rui Errado'));
    await fazerPedido({ nome: 'Ana Nova' });
    verificar('quem não tem site não fica com nada a mais', !('siteAtual' in base.cliente('Ana Nova').dados));
    const admin = await entrarNoPainel();
    html = await texto(`/painel/${base.cliente('Marta Antiga').id}`, admin);
    verificar('o painel mostra-o, para passar os textos e as fotografias', html.includes('href="https://martaantiga.pt"') && html.includes('Já tem site'));
    verificar('e não aparece no pedido de quem não tem', !(await texto(`/painel/${base.cliente('Ana Nova').id}`, admin)).includes('id="t-site-atual"'));
  } finally {
    base?.fechar();
    await app.parar();
  }
});
