// De onde vêm os psicólogos que visitam o Consultório Aberto (lib/numeros/origens.js). Sem nada do servidor:
// também serve no browser, para o painel montar as ligações das campanhas.

// As páginas para psicólogos que contam visitas
export const PAGINAS_PRINCIPAIS = {
  inicio: 'Página principal',
  calculadora: 'Calculadora',
  comecar: 'Começaram o site',
  consentimento: 'Consentimento grátis',
  teste: 'Teste do site',
  guias: 'Guias',
  clinicas: 'Para clínicas',
};

// Os nomes das origens conhecidas. As outras são os nomes das tuas campanhas, como os escreveste no ?de=.
export const NOMES_DAS_ORIGENS = {
  google: 'Google',
  pesquisa: 'Outros motores de pesquisa',
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  diretorio: 'Diretório do Consultório Aberto',
  rede: 'Sites de colegas',
  convite: 'Convites de clientes',
  colega: 'Convites de colegas da lista',
  lista: 'Email do lançamento',
  assinatura: 'Assinatura nos sites dos clientes',
  direto: 'Link direto, QR ou WhatsApp',
  // O link das conversas de novembro com psicólogos (pesquisa/18-conversas.md)
  conversas: 'Conversas com psicólogos',
  outros: 'Outros sites',
};

// "Sessão UMinho!" passa a "sessao-uminho": o nome de uma campanha no ?de=, sem acentos nem espaços
export const limparOrigem = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

export const nomeDaOrigem = (chave) => NOMES_DAS_ORIGENS[chave] ?? chave;
