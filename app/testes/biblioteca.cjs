// Os textos da biblioteca nos sites (src/lib/textos/textosDoSite.js): ao receber o pedido, a frase de abertura e o texto de
// cada área saem da biblioteca, no tom do gosto (e sóbrio na terapia da fala); dois sites da mesma cidade não ficam com
// a mesma frase; as quatro famílias mostram o texto por baixo do nome da área; e no painel e na app cada texto muda-se
// (com "Outra versão"), passando pelo verificador.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, abrirBaseDeDados, arrancarApp, entrarComoCliente, entrarNoPainel, executar, fazerPedido, guardarNoPainel, json, obter, publicar, texto, verificar } = require('./ajudas.cjs');

const lerJson = (...partes) => JSON.parse(fs.readFileSync(path.join(APP, 'modelos', ...partes), 'utf8'));
const escapar = (valor) => String(valor).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// A secção das áreas de uma página
const seccaoDasAreas = (html) => html.match(/<section[^>]*id="ajuda"[\s\S]*?<\/section>/)?.[0] ?? '';

executar(async () => {
  const { aberturas } = await import(pathToFileURL(path.join(APP, 'src', 'lib', 'textos', 'biblioteca.js')).href);
  const psicologia = lerJson('textos', 'psicologia.json');
  const terapiaDaFala = lerJson('textos', 'terapia-da-fala.json');
  const app = await arrancarApp();
  let base;
  try {
    // ---------- O pedido: o tom do gosto, a frase de abertura e os textos das áreas ----------
    const respostas = { onde: 'ambos', cidade: 'Braga', areas: ['Ansiedade', 'Luto', 'Escrita criativa'], gosto: { sentir: 'casa', cores: '', intensidade: '' } };
    let r = await fazerPedido({ ...respostas, nome: 'Ana Biblioteca' });
    verificar('o pedido entra', r.status === 200, JSON.stringify(r.corpo));
    base = abrirBaseDeDados(app);
    const ana = base.cliente('Ana Biblioteca');
    const proximas = aberturas(psicologia, { tom: 'proximo', cidade: 'Braga', presencial: true, online: true });
    verificar('"Em casa" dá o tom próximo', ana.dados.tom === 'proximo', ana.dados.tom);
    verificar('a frase de abertura é uma das da biblioteca, nesse tom e com a cidade', proximas.includes(ana.dados.frase), ana.dados.frase);
    verificar(
      'e cada área da biblioteca tem o seu texto, no mesmo tom (a escrita pela pessoa fica sem)',
      ana.dados.textosDasAreas?.Ansiedade === psicologia.areas.Ansiedade.proximo && ana.dados.textosDasAreas?.Luto === psicologia.areas.Luto.proximo && !('Escrita criativa' in ana.dados.textosDasAreas),
      JSON.stringify(ana.dados.textosDasAreas),
    );
    r = await fazerPedido({ ...respostas, nome: 'Bia Biblioteca' });
    const bia = base.cliente('Bia Biblioteca');
    verificar('outro site da mesma cidade, com as mesmas respostas, fica com outra frase', r.status === 200 && proximas.includes(bia.dados.frase) && bia.dados.frase !== ana.dados.frase, `${ana.dados.frase} | ${bia.dados.frase}`);
    await fazerPedido({ ...respostas, nome: 'Clara Serena', gosto: { sentir: 'maos', cores: '', intensidade: '' } });
    verificar('"Em boas mãos" dá o tom sereno', base.cliente('Clara Serena').dados.tom === 'sereno');
    await fazerPedido({ ...respostas, nome: 'Dina Sem Gosto', gosto: undefined });
    verificar('sem gosto, o tom sereno', base.cliente('Dina Sem Gosto').dados.tom === 'sereno');
    r = await fazerPedido({ ...respostas, nome: 'Eva Terapeuta', profissao: 'terapia-da-fala', titulo: 'Terapeuta da fala', cedula: 'C-021015180', areas: ['Gaguez', 'Voz'] });
    const eva = base.cliente('Eva Terapeuta');
    verificar(
      'na terapia da fala, o tom é sempre o sóbrio (o código da APTF), mesmo com "Em casa"',
      r.status === 200 && eva?.dados.tom === 'sobrio' && eva.dados.textosDasAreas?.Gaguez === terapiaDaFala.areas.Gaguez.sobrio,
      JSON.stringify(r.corpo),
    );

    // ---------- A pré-visualização do /comecar ----------
    r = await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas: { nome: 'Fá Previa', gosto: { sentir: 'maos' } } }) });
    let html = await r.text();
    const serenas = aberturas(psicologia, { tom: 'sereno', ondeTexto: 'na tua cidade e online' });
    verificar('a pré-visualização já mostra a frase da biblioteca, "na tua cidade" antes de haver cidade', serenas.some((frase) => html.includes(escapar(frase))), serenas.join(' | '));
    verificar('e os textos das áreas', html.includes(escapar(psicologia.areas[Object.keys(psicologia.areas)[0]].sereno)) || /indice__texto|quadro__texto|corrigidas__texto|areas__texto/.test(html));

    // ---------- O site publicado ----------
    const admin = await entrarNoPainel();
    await publicar(admin, ana.id);
    html = fs.readFileSync(path.join(app.publicar, ana.slug, 'index.html'), 'utf8');
    const areas = seccaoDasAreas(html);
    verificar('o site publicado tem a frase de abertura', html.includes(escapar(ana.dados.frase)));
    verificar('e o texto de cada área, por baixo do nome', areas.includes(escapar(psicologia.areas.Ansiedade.proximo)) && areas.includes('Escrita criativa'));

    // As nove famílias, nos exemplos (cada um com os textos das áreas no seu tom)
    for (const [exemplo, classe] of [['ines', 'indice__texto'], ['rita', 'areas__texto'], ['nutricao', 'quadro__texto'], ['teresa', 'areas__texto'], ['marta', 'corrigidas__texto'], ['ines-sala', 'areas__texto'], ['duarte', 'areas__texto'], ['sofia', 'areas__texto'], ['beatriz', 'areas__texto']]) {
      const { dados } = lerJson('exemplos', `${exemplo}.json`);
      const pagina = seccaoDasAreas(await texto(`/exemplos/${exemplo}`));
      const textos = Object.values(dados.textosDasAreas ?? {});
      verificar(
        `${dados.identidade.familia}: as áreas do exemplo com o texto de cada uma (${classe})`,
        textos.length > 0 && textos.every((t) => pagina.includes(escapar(t))) && pagina.includes(`class="${classe}"`),
      );
    }
    // Sem nenhum texto, as áreas ficam como antes (só os nomes)
    await fazerPedido({ ...respostas, nome: 'Gil Sem Textos', areas: ['Escrita criativa'] });
    const gil = base.cliente('Gil Sem Textos');
    await publicar(admin, gil.id);
    html = seccaoDasAreas(fs.readFileSync(path.join(app.publicar, gil.slug, 'index.html'), 'utf8'));
    verificar('sem textos (áreas que a biblioteca não tem), só os nomes, como antes', html.includes('Escrita criativa') && !/__texto"|__descricao"|--com-texto/.test(html.replace(/azulejo__texto"/g, '')));

    // ---------- No painel: o texto de cada área e "Outra versão" ----------
    html = await texto(`/painel/${ana.id}`, admin);
    verificar('o painel tem "Outra versão" na frase de abertura e o texto de cada área', html.includes('Outra versão<span class="escondido"> de frase de abertura</span>') && html.includes('O texto de cada área'));
    r = await guardarNoPainel(admin, base, 'Ana Biblioteca', { textosDasAreas: JSON.stringify({ Ansiedade: 'O meu texto sobre a ansiedade.', Luto: '', 'Fora da lista': 'Não fica.' }) });
    verificar(
      'guarda o texto escrito à mão; um vazio e um de uma área que não está na lista saem',
      r.status === 200 && JSON.stringify(base.cliente('Ana Biblioteca').dados.textosDasAreas) === JSON.stringify({ Ansiedade: 'O meu texto sobre a ansiedade.' }),
      JSON.stringify(base.cliente('Ana Biblioteca').dados.textosDasAreas),
    );
    r = await guardarNoPainel(admin, base, 'Ana Biblioteca', { textosDasAreas: JSON.stringify({ Ansiedade: 'A cura para a ansiedade.' }) });
    verificar('o verificador não deixa passar promessas', r.status === 400 && /cura/i.test(r.corpo.erros?.textosDasAreas ?? ''), JSON.stringify(r.corpo.erros));
    r = await guardarNoPainel(admin, base, 'Ana Biblioteca', { textosDasAreas: JSON.stringify({ Ansiedade: 'a'.repeat(221) }) });
    verificar('nem textos com mais de 220 caracteres', r.status === 400 && Boolean(r.corpo.erros?.textosDasAreas));
    r = await guardarNoPainel(admin, base, 'Ana Biblioteca', { areas: 'Luto', textosDasAreas: JSON.stringify({ Ansiedade: 'Já não está na lista.', Luto: 'O texto do luto.' }) });
    verificar('tirar uma área tira também o texto dela', r.status === 200 && JSON.stringify(base.cliente('Ana Biblioteca').dados.textosDasAreas) === JSON.stringify({ Luto: 'O texto do luto.' }));

    // ---------- Na app ----------
    const sessao = await entrarComoCliente(admin, bia.id);
    html = await texto('/meu/site/textos', sessao);
    verificar('a app também tem o texto de cada área e "Outra versão"', html.includes('O texto de cada área') && html.includes('Outra versão'));
    r = await obter('/api/meu/site', { method: 'PUT', ...json({ textosDasAreas: JSON.stringify({ Ansiedade: 'Escrito na app.' }) }, sessao) });
    const corpo = await r.json();
    verificar(
      'a app guarda o texto de uma área, e devolve-o',
      r.status === 200 && corpo.textosDasAreas?.Ansiedade === 'Escrito na app.' && base.cliente('Bia Biblioteca').dados.textosDasAreas.Ansiedade === 'Escrito na app.',
      JSON.stringify(corpo),
    );
    r = await obter('/api/meu/site', { method: 'PUT', ...json({ textosDasAreas: JSON.stringify({ Ansiedade: 'O melhor acompanhamento da cidade.' }) }, sessao) });
    verificar('e também passa pelo verificador', r.status === 400 && Boolean((await r.json()).erros?.textosDasAreas));
  } finally {
    base?.fechar();
    await app.parar();
  }
});
