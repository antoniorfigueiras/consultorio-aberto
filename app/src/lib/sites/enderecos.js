// Os sites sem domínio próprio vivem em consultorioaberto.pt/<endereço>/. Estes endereços são das páginas da app
// (e das que já estão pensadas), por isso nenhum cliente os pode ter. Uma página nova na raiz de src/app tem de entrar
// aqui: o teste testes/enderecos.cjs confirma-o.
export const ENDERECOS_RESERVADOS = new Set([
  // As páginas e rotas que existem
  'acordo-dados',
  'api',
  'clinicas',
  'comecar',
  'consentimento-informado',
  'exemplo',
  'exemplos',
  'lancamento',
  'meu',
  'painel',
  'pre-visualizar',
  'privacidade',
  'psicologos',
  'quanto-cobrar',
  'recursos',
  'rede',
  'sites',
  'termos',
  // As que estão pensadas: as outras profissões e páginas comuns
  'nutricionistas',
  'fisioterapeutas',
  'terapeutas-da-fala',
  'ajuda',
  'blog',
  'contacto',
  'contactos',
  'convite',
  'convites',
  'entrar',
  'guias',
  'precos',
  'sair',
  'sobre',
]);
