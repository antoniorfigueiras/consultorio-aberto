// O verificador dos textos dos sites: as palavras que os códigos das profissões não deixam usar na publicidade
// (bloqueios) e as que pedem cuidado (avisos). Serve para a biblioteca de textos, para o texto que cada profissional
// escreve e para o que muda na app. As regras vêm de pesquisa/06 (psicologia) e pesquisa/10 (as outras três).
// Corre no browser e no servidor: não importa nada.

// Cada regra: o padrão (sem acentos e em minúsculas), as profissões a que se aplica (todas, sem a lista) e o motivo,
// escrito para o profissional. As palavras só contam inteiras: "procura" não é "cura".
const BLOQUEIOS = [
  {
    padrao: /garant(e|es|em|ia|ias|ido|ida|idos|idas|imos|ir|o)/,
    // "Garantimos a confidencialidade" é uma obrigação, não uma promessa de resultados
    excecao: /^.{0,40}(confidencial|sigilo|privacidade|dados|seguranca)/,
    motivo: 'Os códigos das profissões não deixam prometer resultados. Descreve o que fazes, sem garantias.',
  },
  { padrao: /cur(a|as|ar|ado|ada|ados|adas|amos|ativo|ativa)/, motivo: 'Nenhum código deixa falar em cura.' },
  { padrao: /eficaz(es)?|eficacia/, motivo: 'Dizer que um tratamento é eficaz é prometer resultados.' },
  { padrao: /(o|a|os|as) melhor(es)?/, motivo: 'Comparações com outros profissionais não são permitidas.' },
  { padrao: /(o|a|os|as) unic(o|a|os|as)/, motivo: 'Comparações com outros profissionais não são permitidas.' },
  { padrao: /inovador(a|es|as)?|pioneir(o|a|os|as)/, motivo: 'A publicidade em saúde é informativa: sem autoelogios.' },
  { padrao: /sem (efeitos (secundarios|colaterais)|riscos?|dor)/, motivo: 'Não se pode prometer que um tratamento não tem efeitos nem riscos.' },
  { padrao: /100 ?%/, motivo: 'Os códigos das profissões não deixam prometer resultados.' },
  { padrao: /milagr(e|es|oso|osa|osos|osas)/, motivo: 'Os códigos das profissões não deixam prometer resultados.' },
  {
    padrao: /(perder|perca|percas|emagrecer|emagreca|emagrecas) (ate )?\d+ ?(kg|quilos)/,
    profissoes: ['nutricao'],
    motivo: 'Prometer uma perda de peso é prometer resultados (Ordem dos Nutricionistas).',
  },
  {
    padrao: /especialistas?/,
    semTitulo: true,
    motivo: 'Só quem tem o título de especialista atribuído pela Ordem pode usar a palavra.',
  },
  {
    padrao: /psicoterap(ia|ias|euta|eutas|eutico|eutica)/,
    profissoes: ['psicologia'],
    semTitulo: true,
    motivo: 'Na Ordem dos Psicólogos, a psicoterapia é uma especialidade avançada: só com o título.',
  },
];

const AVISOS = [
  { padrao: /gratis|gratuit(o|a|os|as)|descontos?|promoc(ao|oes)|ofertas?/, motivo: 'Preços grátis ou com desconto não servem para atrair pacientes: só se forem verdade para todos, sem letras pequenas.' },
  { padrao: /testemunhos?|(opinioes|avaliacoes) d(e|os|as) (nossos |meus |nossas |minhas )?(pacientes|clientes|utentes)|estrelas/, motivo: 'Os testemunhos e as avaliações de pacientes devem evitar-se.' },
  { padrao: /especializad(o|a|os|as)/, semTitulo: true, motivo: '"Especializado" sugere um título de especialidade. Sem ele, escreve "com formação em" ou "trabalho sobretudo com".' },
  // Só os elogios a quem trabalha: "uma excelente fonte de proteína" e "valores de referência" não contam
  {
    padrao: /excelencia|excelentes? (profissional|profissionais|equipa|servico|servicos|atendimento|acompanhamento)|(uma|a) referencia (em|no|na|nos|nas)|prestigi(o|ado|ada)|conceituad(o|a|os|as)|lider(es)? (em|no|na|nos|nas)/,
    motivo: 'A publicidade em saúde é informativa: sem elogios à competência.',
  },
  { padrao: /fisio/, profissoes: ['fisioterapia'], motivo: 'O código pede "fisioterapeuta" e "fisioterapia" sempre por extenso.' },
  // As palavras das dietas e das promessas sobre o corpo (9/11/2026). Perder X kg já bloqueia (acima); estas avisam,
  // porque a Ordem dos Nutricionistas pede só dados objetivos (Regulamento 587/2016, guia GO 05/2020)
  {
    padrao: /perder peso|emagrec(er|imento|a|as|e|em)|detox|desintoxica(cao|r)|superalimentos?|queimar gordura|queima de gordura/,
    motivo: 'Evita prometer mudanças no corpo: descreve o acompanhamento ("Gestão do peso", "Alimentação saudável"), não o resultado.',
  },
];

// Sem acentos e em minúsculas, com o mesmo comprimento (para a posição de cada palavra servir no texto original)
const simples = (texto) =>
  texto
    .normalize('NFC')
    .split('')
    .map((letra) => letra.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()[0] ?? letra)
    .join('');

// As ocorrências de uma regra no texto (palavras inteiras), com o trecho tal como está escrito
function encontrar(regra, original, texto) {
  const padrao = new RegExp(`(?<![\\p{L}\\p{N}])(?:${regra.padrao.source})(?![\\p{L}\\p{N}])`, 'gu');
  const encontradas = [];
  for (const achado of texto.matchAll(padrao)) {
    const fim = achado.index + achado[0].length;
    if (regra.excecao?.test(texto.slice(fim))) continue;
    encontradas.push({ trecho: original.normalize('NFC').slice(achado.index, fim), motivo: regra.motivo });
  }
  return encontradas;
}

/**
 * Verifica um texto. profissao: a do site (ou a de quem o escreve); especialidade: true se a pessoa tem um título de
 * especialidade atribuído pela Ordem. Devolve { ok, bloqueios, avisos }, cada um uma lista de { trecho, motivo }.
 */
export function verificarTexto(original, { profissao = 'psicologia', especialidade = false } = {}) {
  const texto = simples(String(original ?? ''));
  const aplica = (regra) => (!regra.profissoes || regra.profissoes.includes(profissao)) && !(regra.semTitulo && especialidade);
  const bloqueios = BLOQUEIOS.filter(aplica).flatMap((regra) => encontrar(regra, String(original ?? ''), texto));
  const avisos = AVISOS.filter(aplica).flatMap((regra) => encontrar(regra, String(original ?? ''), texto));
  return { ok: bloqueios.length === 0, bloqueios, avisos };
}
