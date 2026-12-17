// O que muda de profissão para profissão no assistente (/comecar), na validação e nos textos do site: os títulos, os
// públicos, as áreas, as durações, a cédula e as especialidades. Corre no browser e no servidor, e não importa nada
// (os testes leem-no diretamente). O que é da parte legal e dos sites (a ordem, o estatuto, o código, a conservação dos
// registos, as perguntas frequentes e as cores) está em modelos/site/profissoes.json.
// As regras de cada profissão, com as fontes: pesquisa/10-outras-profissoes.md (e 06-revisao-juridica.md, para a psicologia).

export const PROFISSAO_PREDEFINIDA = 'psicologia';

// Os formatos das cédulas (os espaços não contam):
// - Ordem dos Psicólogos: só algarismos, até 6 (o exemplo da Ordem é "Cédula Profissional 000000"), também nos júnior;
// - Ordem dos Nutricionistas: algarismos e uma letra, N nos nutricionistas e D nos dietistas (1092N, 0383D);
// - Ordem dos Fisioterapeutas: só algarismos;
// - terapeutas da fala: a cédula da ACSS, "C-" e 9 algarismos (C-046349170), que também se escreve sem o hífen ou sem o C.
//   Não há especificação oficial: aceitam-se 6 a 9 algarismos, para não recusar uma cédula verdadeira.
export const PROFISSOES = {
  psicologia: {
    // As perguntas de modelos/site/profissoes.json que um site novo não mostra: são iguais em todos, e a pessoa pode pô-las
    // no editor (lib/pedido/perguntas.js, perguntasTiradas)
    perguntasTiradas: ['Como sei se preciso de um psicólogo?', 'O que conto nas consultas fica entre nós?', 'Quantas consultas vou precisar?', 'E se não me sentir à vontade?'],
    nome: 'Psicologia',
    profissional: { feminino: 'psicóloga', masculino: 'psicólogo', plural: 'psicólogos' },
    diretorio: 'psicologos',
    titulos: ['Psicóloga clínica', 'Psicólogo clínico', 'Psicóloga', 'Psicólogo'],
    titulosClinica: ['Clínica de psicologia', 'Centro de psicologia', 'Consultório de psicologia'],
    // Os exemplos dos campos de escrever o título
    exemploTitulo: 'Psicóloga educacional',
    exemploTituloClinica: 'Clínica de psicologia e terapia familiar',
    paraQuem: ['Crianças', 'Adolescentes', 'Adultos', 'Casais', 'Famílias', 'Idosos'],
    areas: [
      'Ansiedade',
      'Depressão',
      'Stress e burnout',
      'Luto',
      'Autoestima',
      'Relações',
      'Trauma',
      'Sono',
      'Parentalidade',
      'Perturbações alimentares',
      'Dificuldades de aprendizagem',
      'Orientação vocacional',
    ],
    duracoes: ['45', '50', '60'],
    duracao: '50',
    servico: 'Consulta de psicologia',
    // "Consultas de 50 minutos" no selo do site e no cartão do diretório; "Cada consulta custa" nos documentos
    sessoes: 'Consultas',
    sessao: 'consulta',
    // O tipo no JSON-LD dos sites (schema.org): LocalBusiness, para o Google
    jsonLd: { tipo: 'ProfessionalService' },
    // A frase do topo do site: "Psicologia clínica para adultos, em Braga e online."
    especialidade: (titulo) => (/cl[ií]nic/i.test(titulo) ? 'Psicologia clínica' : 'Psicologia'),
    cedula: {
      formato: /^\d{1,6}$/,
      exemplo: '12345',
      erro: 'A cédula da Ordem dos Psicólogos só tem algarismos (até 6), por exemplo 12345.',
      ajuda: 'Aparece no site, junto ao nome da Ordem. Dá confiança a quem te procura.',
      numerica: true,
    },
    // Os títulos de especialidade da Ordem entram com a pergunta da especialidade (pesquisa/08)
    especialidades: [],
    // O espaço precisa de licença de funcionamento, além do registo na ERS (Portaria 88/2024/1)?
    licenca: false,
  },
  nutricao: {
    perguntasTiradas: ['Preciso de ter uma doença para marcar?', 'Quantas consultas vou precisar?'],
    nome: 'Nutrição',
    profissional: { feminino: 'nutricionista', masculino: 'nutricionista', plural: 'nutricionistas' },
    diretorio: 'nutricionistas',
    // Os dietistas também estão na Ordem dos Nutricionistas, com a cédula em D
    titulos: ['Nutricionista', 'Dietista'],
    titulosClinica: ['Clínica de nutrição', 'Consultório de nutrição', 'Centro de nutrição'],
    exemploTitulo: 'Nutricionista',
    exemploTituloClinica: 'Clínica de nutrição e bem-estar',
    paraQuem: ['Crianças', 'Adolescentes', 'Adultos', 'Grávidas', 'Desportistas', 'Idosos'],
    areas: [
      'Alimentação saudável',
      'Gestão do peso',
      'Nutrição desportiva',
      'Gravidez e amamentação',
      'Alimentação infantil',
      'Diabetes',
      'Colesterol e tensão arterial',
      'Saúde digestiva',
      'Alergias e intolerâncias',
      'Alimentação vegetariana',
      'Perturbações alimentares',
      'Envelhecimento',
    ],
    duracoes: ['30', '45', '60'],
    duracao: '45',
    servico: 'Consulta de nutrição',
    sessoes: 'Consultas',
    sessao: 'consulta',
    jsonLd: { tipo: 'MedicalBusiness', especialidade: 'DietNutrition' },
    especialidade: () => 'Nutrição',
    cedula: {
      formato: /^\d{1,5}[ND]$/i,
      exemplo: '1234N',
      erro: 'A cédula da Ordem dos Nutricionistas tem algarismos e uma letra no fim (N ou D), por exemplo 1234N.',
      ajuda: 'Aparece no site, junto ao nome da Ordem, com a letra do fim (N ou D). Dá confiança a quem te procura.',
      numerica: false,
    },
    // As três especialidades da Ordem (Regulamento 1361/2024): só quem tem o título as pode usar
    especialidades: ['Alimentação Coletiva e Restauração', 'Nutrição Clínica', 'Nutrição Comunitária e Saúde Pública'],
    licenca: false,
  },
  fisioterapia: {
    perguntasTiradas: ['Quantas sessões vou precisar?', 'Também há exercícios para fazer em casa?'],
    nome: 'Fisioterapia',
    profissional: { feminino: 'fisioterapeuta', masculino: 'fisioterapeuta', plural: 'fisioterapeutas' },
    diretorio: 'fisioterapeutas',
    // O código pede sempre o termo "Fisioterapeuta" (Regulamento 457/2023, artigo 19.º)
    titulos: ['Fisioterapeuta'],
    // "Clínica" fica de fora: a Portaria 88/2024/1 pede às unidades de fisioterapia nomes que não enganem
    titulosClinica: ['Gabinete de fisioterapia', 'Unidade de fisioterapia', 'Espaço de fisioterapia'],
    exemploTitulo: 'Fisioterapeuta',
    exemploTituloClinica: 'Gabinete de fisioterapia e reabilitação',
    // O título de quem trabalha sozinho tem de ter este termo (Regulamento 457/2023, artigo 19.º)
    termoNoTitulo: { formato: /fisioterapeuta/i, erro: 'O código da Ordem pede que o título diga sempre «Fisioterapeuta».' },
    paraQuem: ['Crianças', 'Adolescentes', 'Adultos', 'Desportistas', 'Grávidas', 'Idosos'],
    areas: [
      'Dor nas costas e no pescoço',
      'Lesões desportivas',
      'Recuperação depois de cirurgia',
      'Ombro, joelho e anca',
      'Dor crónica',
      'Postura e ergonomia',
      'Reabilitação neurológica',
      'Fisioterapia respiratória',
      'Pavimento pélvico',
      'Pós-parto',
      'Prevenção de quedas',
      'Desenvolvimento infantil',
    ],
    duracoes: ['30', '45', '60'],
    duracao: '45',
    servico: 'Sessão de fisioterapia',
    sessoes: 'Sessões',
    sessao: 'sessão',
    jsonLd: { tipo: 'Physiotherapy' },
    especialidade: () => 'Fisioterapia',
    cedula: {
      formato: /^\d{1,6}$/,
      exemplo: '1234',
      erro: 'A cédula da Ordem dos Fisioterapeutas só tem algarismos, por exemplo 1234.',
      ajuda: 'Aparece no site, junto ao nome da Ordem. Dá confiança a quem te procura.',
      numerica: true,
    },
    // O Regulamento 491/2025 criou três áreas de especialidade, mas ainda ninguém tem o título
    especialidades: [],
    licenca: true,
    // Código Deontológico, artigo 21.º: o preçário fica à vista no espaço (o site não o substitui)
    notaDoEspaco: 'O código da Ordem também pede um preçário à vista no consultório, além dos preços no site.',
  },
  'terapia-da-fala': {
    perguntasTiradas: ['Com quem trabalha um terapeuta da fala?', 'Quantas sessões vou precisar?'],
    nome: 'Terapia da fala',
    profissional: { feminino: 'terapeuta da fala', masculino: 'terapeuta da fala', plural: 'terapeutas da fala' },
    diretorio: 'terapeutas-da-fala',
    titulos: ['Terapeuta da fala'],
    titulosClinica: ['Gabinete de terapia da fala', 'Centro de terapia da fala', 'Unidade de terapia da fala'],
    exemploTitulo: 'Terapeuta da fala',
    exemploTituloClinica: 'Centro de terapia da fala e desenvolvimento',
    paraQuem: ['Bebés', 'Crianças', 'Adolescentes', 'Adultos', 'Idosos', 'Famílias'],
    areas: [
      'Atraso de linguagem',
      'Dificuldades na fala',
      'Gaguez',
      'Voz',
      'Deglutição',
      'Leitura e escrita',
      'Perturbação do espetro do autismo',
      'Comunicação depois de um AVC',
      'Motricidade orofacial',
      'Comunicação aumentativa',
      'Bilinguismo',
      'Perturbações da linguagem',
    ],
    duracoes: ['30', '45', '60'],
    duracao: '45',
    servico: 'Sessão de terapia da fala',
    sessoes: 'Sessões',
    sessao: 'sessão',
    jsonLd: { tipo: 'MedicalBusiness', especialidade: 'SpeechPathology' },
    especialidade: () => 'Terapia da fala',
    cedula: {
      formato: /^C?-?\d{6,9}$/i,
      exemplo: 'C-012345678',
      erro: 'A cédula profissional da ACSS tem um C e algarismos, por exemplo C-012345678.',
      ajuda: 'É a cédula profissional emitida pela ACSS. Aparece no site e dá confiança a quem te procura.',
      numerica: false,
    },
    // Não há especialidades oficiais na terapia da fala
    especialidades: [],
    licenca: true,
  },
};

// Os dados de uma profissão; uma que não existe conta como a predefinida
export const daProfissao = (chave) => PROFISSOES[chave] ?? PROFISSOES[PROFISSAO_PREDEFINIDA];
export const profissaoValida = (chave) => Object.hasOwn(PROFISSOES, String(chave ?? ''));
// A profissão de um diretório público (psicologos, nutricionistas, ...), ou undefined
export const profissaoDoDiretorio = (slug) => Object.keys(PROFISSOES).find((chave) => PROFISSOES[chave].diretorio === slug);

export const cedulaValida = (valor, profissao = PROFISSAO_PREDEFINIDA) => daProfissao(profissao).cedula.formato.test(String(valor ?? '').replace(/\s+/g, ''));

// "Psicólogo", "Fisioterapeuta": o nome da profissão, com maiúscula, para um título por omissão
export const comMaiuscula = (texto) => (texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : texto);
