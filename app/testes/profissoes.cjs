// As quatro profissões (lib/profissao.js e modelos/site/profissoes.json): cada uma tem tudo o que o assistente, a validação
// e os sites precisam, a cédula de cada uma segue o formato da sua ordem, e as perguntas frequentes não prometem nada.
// Depois, na app: a pré-visualização sai com a ordem e as regras certas, e as profissões escondidas não recebem pedidos.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP, arrancarApp, executar, fazerPedido, json, obter, verificar } = require('./ajudas.cjs');

const PROIBIDAS = /\b(cura|curar|garant\w*|eficaz|o melhor|únic[oa]|milagr\w*|sem efeitos secundários)\b/i;

// Cédulas válidas e inválidas de cada profissão (pesquisa/10-outras-profissoes.md)
const CEDULAS = {
  psicologia: { certas: ['12345', '000123', '12 345'], erradas: ['1234N', '1234567', 'C-012345678'] },
  nutricao: { certas: ['1092N', '0383D', '1234 n'], erradas: ['12345', 'N1234', '1234X'] },
  fisioterapia: { certas: ['1059', '14485'], erradas: ['1059N', 'C-012345678', '1234567'] },
  'terapia-da-fala': { certas: ['C-046349170', 'C046349170', '046349170', 'C- 070380171'], erradas: ['12', 'C-12', '1234N'] },
};

executar(async () => {
  const { PROFISSOES, PROFISSAO_PREDEFINIDA, cedulaValida, daProfissao } = await import(pathToFileURL(path.join(APP, 'src', 'lib', 'profissao.js')).href);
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
      `${profissao.nome}: a ordem (ou a ACSS), as regras, a conservação dos registos e o Google`,
      Boolean(dados.ordem) && ['ordem', 'acss'].includes(dados.regulador) && /^https:\/\//.test(dados.codigo ?? '') && (dados.regulador === 'acss' ? Boolean(dados.codigoNome) : Boolean(dados.estatuto)) &&
        /5 anos/.test(dados.conservacao ?? '') && Boolean(dados.categoriaGoogle),
    );
    verificar(
      `${profissao.nome}: as 6 perguntas frequentes, sem promessas`,
      dados.perguntas?.length === 6 && dados.perguntas.every(({ pergunta, resposta }) => pergunta?.endsWith('?') && resposta?.length > 20 && !PROIBIDAS.test(resposta)),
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
  verificar('na fisioterapia, sempre "Fisioterapeuta" e nenhuma "clínica" nos títulos', PROFISSOES.fisioterapia.titulos.join() === 'Fisioterapeuta' && !PROFISSOES.fisioterapia.titulosClinica.some((titulo) => /cl[ií]nica/i.test(titulo)));
  verificar('uma profissão que não existe conta como psicologia', daProfissao('inventada') === PROFISSOES[PROFISSAO_PREDEFINIDA] && cedulaValida('12345', 'inventada'));

  // ---------- Na app ----------
  const app = await arrancarApp();
  try {
    const previa = async (respostas) => (await obter('/api/pre-visualizar-pedido', { method: 'POST', ...json({ respostas }) })).text();
    let html = await previa({ profissao: 'nutricao', nome: 'Marta Nutri', cedula: '1092N', paraQuem: ['Adultos'], onde: 'online' });
    verificar(
      'a pré-visualização de uma nutricionista: a frase, a cédula da Ordem dos Nutricionistas e as regras',
      html.includes('Nutrição para adultos') && html.includes('1092N') && html.includes('Ordem dos Nutricionistas') && html.includes('Lei n.º 51/2010') && html.includes('ordemdosnutricionistas.pt'),
    );
    verificar('e as perguntas frequentes da nutrição', html.includes('Preciso de ter uma doença para marcar?') && !html.includes('Como sei se preciso de um psicólogo?'));
    html = await previa({ profissao: 'terapia-da-fala', nome: 'Rui Fala', cedula: 'C-046349170', onde: 'online' });
    verificar(
      'a de um terapeuta da fala: a cédula da ACSS e o Decreto-Lei 320/99, sem "Código Deontológico"',
      html.includes('C-046349170') && html.includes('ACSS') && html.includes('Decreto-Lei n.º 320/99') && !html.includes('Código Deontológico'),
    );
    html = await previa({ nome: 'Inês Psi', cedula: '12345', onde: 'online' });
    verificar('sem profissão, continua a ser psicologia', html.includes('Ordem dos Psicólogos Portugueses') && html.includes('Lei n.º 57/2008'));

    // As profissões escondidas ainda não recebem pedidos; a cédula segue o formato de cada uma
    let r = await fazerPedido({ profissao: 'nutricao', nome: 'Marta Nutri', cedula: '1092N' });
    verificar('uma profissão escondida ainda não recebe pedidos', r.status === 400 && Boolean(r.corpo.erros?.profissao), JSON.stringify(r.corpo));
    r = await fazerPedido({ nome: 'Inês Psi', cedula: '1092N' });
    verificar('a cédula de um psicólogo com letra é recusada, com o formato da Ordem', r.status === 400 && /só tem algarismos/.test(r.corpo.erros?.cedula ?? ''), JSON.stringify(r.corpo.erros));
  } finally {
    await app.parar();
  }
});
