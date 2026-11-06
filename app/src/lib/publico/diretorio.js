import { listarClientes } from '../base/bd';
import { configPrincipal, profissoesVisiveis } from '../sites/modelo';
import { comMaiuscula, daProfissao } from '../pedido/profissao';

// Diretórios públicos, um por profissão (/psicologos, /nutricionistas, /fisioterapeutas, /terapeutas-da-fala):
// os pacientes procuram por cidade e por área.

// "Viana do Castelo" passa a "viana-do-castelo"
export const slugCidade = (cidade) =>
  String(cidade ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Os diretórios abertos (os das profissões visíveis), com o endereço e as palavras de cada um
export const diretorios = () => Object.keys(profissoesVisiveis()).map(palavrasDoDiretorio);

// "psicólogo", "Psicólogos", "/psicologos" e "1 psicólogo" ou "12 psicólogos", para os textos de cada diretório
export function palavrasDoDiretorio(profissao) {
  const { profissional, diretorio } = daProfissao(profissao);
  return {
    profissao,
    caminho: `/${diretorio}`,
    um: profissional.masculino,
    varios: profissional.plural,
    Varios: comMaiuscula(profissional.plural),
    total: (n) => (n === 1 ? `1 ${profissional.masculino}` : `${n} ${profissional.plural}`),
  };
}

// Quem tem vagas aparece primeiro. Ninguém paga para subir.
// «Não mostrar» fica entre as poucas vagas e sem vagas: não se sabe
const ORDEM_VAGAS = { sim: 0, poucas: 1, oculto: 1.5, nao: 2 };

// Sites publicados de uma profissão que não pediram para sair do diretório. Uma clínica aparece no diretório da sua
// profissão principal.
export function noDiretorio(profissao = 'psicologia') {
  return listarClientes()
    .filter((cliente) => cliente.estado === 'publicado' && cliente.dados.diretorio !== 'nao' && (cliente.dados.profissao ?? 'psicologia') === profissao)
    .sort(
      (a, b) =>
        (ORDEM_VAGAS[a.dados.vagas] ?? 0) - (ORDEM_VAGAS[b.dados.vagas] ?? 0) || a.dados.nome.localeCompare(b.dados.nome, 'pt'),
    );
}

// Um diretório só se mostra ao público (no rodapé da página principal, no sitemap.xml, ao Google e na página da rede)
// com pelo menos minimoNoDiretorio profissionais publicados (config.json): com um ou dois, parecia abandonado. Antes
// disso, a página existe para quem lá chegar pelo endereço, mas nada aponta para ela. CONSULTORIO_MINIMO_DIRETORIO
// sobrepõe-se ao config.json (os testes usam-no).
export const minimoNoDiretorio = () => Number(process.env.CONSULTORIO_MINIMO_DIRETORIO ?? configPrincipal().minimoNoDiretorio) || 10;
export const diretorioAberto = (profissao) => noDiretorio(profissao).length >= minimoNoDiretorio();

// Com poucos profissionais numa página, os cartões cabem todos à vista: os filtros de área e de língua só aparecem a
// partir deste número (abaixo, eram mais fichas do que pessoas, e a página parecia vazia)
export const FILTROS_A_PARTIR_DE = 6;

export const daCidade = (lista, slug) => lista.filter((cliente) => slugCidade(cliente.dados.cidade) === slug);
export const online = (lista) => lista.filter((cliente) => cliente.dados.online !== 'nao');
export const comArea = (lista, area) => (area ? lista.filter((cliente) => (cliente.dados.areas ?? []).includes(area)) : lista);

// As cidades do diretório, com quantos profissionais tem cada uma (as maiores primeiro)
export function cidades(lista) {
  const porCidade = new Map();
  for (const cliente of lista) {
    const slug = slugCidade(cliente.dados.cidade);
    if (!slug) continue;
    const atual = porCidade.get(slug) ?? { slug, nome: cliente.dados.cidade.trim(), total: 0 };
    atual.total++;
    porCidade.set(slug, atual);
  }
  return [...porCidade.values()].sort((a, b) => b.total - a.total || a.nome.localeCompare(b.nome, 'pt'));
}

// As áreas que aparecem numa lista, por ordem alfabética
export const areas = (lista) => [...new Set(lista.flatMap((cliente) => cliente.dados.areas ?? []))].sort((a, b) => a.localeCompare(b, 'pt'));

// Línguas além do português: as que aparecem numa lista, para o filtro, e quem dá consultas numa delas
export const linguas = (lista) =>
  [...new Set(lista.flatMap((cliente) => cliente.dados.linguas ?? []))].filter((nome) => nome !== 'Português').sort((a, b) => a.localeCompare(b, 'pt'));
export const comLingua = (lista, lingua) => (lingua ? lista.filter((cliente) => (cliente.dados.linguas ?? []).includes(lingua)) : lista);

// "12 psicólogos, 8 com vagas agora. ", para a descrição que o Google mostra nos resultados ('' com a lista vazia)
export function resumoParaOGoogle(lista, profissao = 'psicologia') {
  if (!lista.length) return '';
  const comVagas = lista.filter((cliente) => ['sim', 'poucas'].includes(cliente.dados.vagas ?? 'sim')).length;
  const total = palavrasDoDiretorio(profissao).total(lista.length);
  return comVagas && comVagas < lista.length ? `${total}, ${comVagas} com vagas agora. ` : `${total}. `;
}
