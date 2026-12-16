// A ferramenta grátis «O teu site está em ordem?» (/site-em-ordem), para psicólogos que já têm site: dez perguntas e a
// lista do que falta, com o que fazer em cada uma. Não lê o site de ninguém nem guarda as respostas.
// Corre no browser e no servidor: não pode importar módulos do Node.
// As regras são as de pesquisa/06-revisao-juridica.md. Se mudarem lá, mudam aqui (e a data em VERIFICADO).

export const VERIFICADO = 'outubro de 2026';

export const RESPOSTAS = [
  { valor: 'sim', nome: 'Sim' },
  { valor: 'nao', nome: 'Não' },
  { valor: 'nao-sei', nome: 'Não sei' },
];

// «Sim» é sempre a resposta em que está tudo bem. falta: o nome curto na lista do resultado; fazer: o que fazer se for
// «Não»; confirmar: onde ver, se for «Não sei»; fonte: de onde vem a regra (só no primeiro grupo)
export const GRUPOS = [
  {
    id: 'regras',
    titulo: 'O que as regras pedem',
    perguntas: [
      {
        id: 'cedula',
        pergunta: 'O número da tua cédula está à vista, com a Ordem que a emite?',
        falta: 'A cédula profissional',
        fazer: 'Escreve o número da cédula e «emitida pela Ordem dos Psicólogos Portugueses» junto ao teu nome ou no fundo da página.',
        confirmar: 'Vê o fundo da página inicial e a página «Sobre mim».',
        fonte: 'Regulamento da ERS n.º 1058/2016',
      },
      {
        id: 'ers',
        pergunta: 'O número de registo na ERS está no site?',
        ajuda: 'Se só dás consultas na clínica de outra pessoa, o registo é da clínica. Nesse caso, conta o teu NIF.',
        falta: 'O registo na ERS',
        fazer: 'Põe o número de registo na ERS ao pé da cédula. O da entidade começa por E.',
        confirmar: 'Procura «ERS» no fundo do site. O teu número está na área privada do site da ERS.',
        fonte: 'Regulamento da ERS n.º 1058/2016',
      },
      {
        id: 'identificacao',
        pergunta: 'Estão lá o teu nome, o NIF, a morada profissional e um email?',
        falta: 'O NIF, a morada profissional e o email',
        fazer: 'Junta-os no fundo da página. Também são precisos para quem só dá consultas online.',
        confirmar: 'Vê o fundo da página e a dos contactos: têm de lá estar os quatro.',
        fonte: 'Decreto-Lei n.º 7/2004, artigo 10.º',
      },
      {
        id: 'livro',
        pergunta: 'Há uma ligação bem visível para o Livro de Reclamações Eletrónico?',
        falta: 'O Livro de Reclamações Eletrónico',
        fazer: 'Regista-te em livroreclamacoes.pt, que é grátis, e põe a ligação no site em destaque.',
        confirmar: 'Procura «Livro de Reclamações» no fundo do site e toca na ligação, para ver se abre.',
        fonte: 'Decreto-Lei n.º 156/2005, artigo 5.º-B',
      },
      {
        id: 'privacidade',
        pergunta: 'Tem um aviso de privacidade que diz o que fazes aos dados de quem te contacta?',
        falta: 'O aviso de privacidade',
        fazer: 'Escreve quem trata os dados, para quê, durante quanto tempo e como se pede para os apagar. A ligação fica no fundo da página e junto ao formulário, se tiveres um.',
        confirmar: 'Procura «Privacidade» no fundo do site, e confirma que fala de ti e não de um modelo por preencher.',
        fonte: 'RGPD, artigo 13.º',
      },
      {
        id: 'testemunhos',
        pergunta: 'Está sem testemunhos de pacientes e sem promessas de resultados?',
        falta: 'Testemunhos ou promessas, por tirar',
        fazer: 'Tira as opiniões de pacientes, as estrelas e frases como «vais ultrapassar a ansiedade». No lugar delas, explica como trabalhas.',
        confirmar: 'Relê a página inicial à procura de opiniões, de estrelas do Google e de frases que garantam um resultado.',
        fonte: 'Código Deontológico, ponto 5.15',
      },
    ],
  },
  {
    id: 'visitas',
    titulo: 'O que quem te procura precisa',
    perguntas: [
      {
        id: 'contacto',
        pergunta: 'No telemóvel, dá para te ligar ou mandar mensagem com um toque?',
        falta: 'O contacto a um toque',
        fazer: 'Transforma o número num botão de ligar ou de WhatsApp, logo no primeiro ecrã do telemóvel.',
        confirmar: 'Abre o site no teu telemóvel e toca no número.',
      },
      {
        id: 'preco',
        pergunta: 'Diz quanto custa e quanto dura uma consulta?',
        falta: 'O preço e a duração',
        fazer: 'Escreve o preço e os minutos, com o que está incluído. Poupa a pergunta a quem tem vergonha de a fazer.',
        confirmar: 'Procura o símbolo € no site.',
      },
      {
        id: 'atual',
        pergunta: 'O que lá está ainda é verdade: a morada, o horário e se tens vagas?',
        falta: 'A informação atualizada',
        fazer: 'Corrige o que mudou, e põe um lembrete para veres o site de três em três meses.',
        confirmar: 'Lê o site como se não te conhecesses: a morada, o horário, o preço e as vagas.',
      },
      {
        id: 'dominio',
        pergunta: 'O endereço do site (o domínio) está em teu nome?',
        ajuda: 'Às vezes fica em nome de quem fez o site, e é difícil mudar mais tarde.',
        falta: 'O domínio em teu nome',
        fazer: 'Pede a quem fez o site que passe o domínio para o teu nome. Se um dia mudares de site, o endereço vai contigo.',
        confirmar: 'Pergunta a quem fez o site, ou procura a fatura do domínio: o titular é quem manda nele.',
      },
    ],
  },
];

export const PERGUNTAS = GRUPOS.flatMap((grupo) => grupo.perguntas.map((pergunta) => ({ ...pergunta, grupo: grupo.id })));

const VALORES = RESPOSTAS.map((resposta) => resposta.valor);

/** Só as respostas que existem, de um formulário ou do endereço da página: { cedula: 'sim', ers: 'nao'… } */
export const respostasValidas = (origem = {}) =>
  Object.fromEntries(PERGUNTAS.filter(({ id }) => VALORES.includes(origem[id])).map(({ id }) => [id, origem[id]]));

/** O resultado, ou null enquanto faltarem respostas: { emOrdem, falta, confirmar }, com as regras antes do resto */
export function resultadoDoTeste(respostas) {
  if (PERGUNTAS.some(({ id }) => !respostas[id])) return null;
  const com = (valor) => PERGUNTAS.filter(({ id }) => respostas[id] === valor);
  return { emOrdem: com('sim').length, falta: com('nao'), confirmar: com('nao-sei') };
}

const contar = (n, uma, varias) => `${n} ${n === 1 ? uma : varias}`;

/** O título do resultado: «Faltam 3 coisas e 1 está por confirmar.» */
export function tituloDoResultado({ falta, confirmar }) {
  if (!falta.length && !confirmar.length) return 'O teu site está em ordem.';
  if (!falta.length) return `Só ${confirmar.length === 1 ? 'falta' : 'faltam'} confirmar ${contar(confirmar.length, 'coisa', 'coisas')}.`;
  const faltam = `${falta.length === 1 ? 'Falta' : 'Faltam'} ${contar(falta.length, 'coisa', 'coisas')}`;
  return confirmar.length ? `${faltam} e ${confirmar.length === 1 ? '1 está' : `${confirmar.length} estão`} por confirmar.` : `${faltam}.`;
}

/** A lista em texto, para guardar ou para enviar a quem fez o site */
export function listaEmTexto({ falta, confirmar }, endereco) {
  const bloco = (titulo, itens, campo) => (itens.length ? [titulo, ...itens.map((item) => `- ${item.falta}: ${item[campo]}${item.fonte ? ` (${item.fonte})` : ''}`), ''] : []);
  return [...bloco('Falta no site:', falta, 'fazer'), ...bloco('Por confirmar:', confirmar, 'confirmar'), `Lista feita em ${endereco}`].join('\n');
}
