import { listarClientes } from './bd';

// Diretório público (/psicologos): os pacientes procuram por cidade e por área.

// "Viana do Castelo" passa a "viana-do-castelo"
export const slugCidade = (cidade) =>
  String(cidade ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Quem tem vagas aparece primeiro. Ninguém paga para subir.
const ORDEM_VAGAS = { sim: 0, poucas: 1, nao: 2 };

// Sites publicados de uma profissão que não pediram para sair do diretório (por agora, só há o diretório dos psicólogos)
export function noDiretorio(profissao = 'psicologia') {
  return listarClientes()
    .filter((cliente) => cliente.estado === 'publicado' && cliente.dados.diretorio !== 'nao' && (cliente.dados.profissao ?? 'psicologia') === profissao)
    .sort(
      (a, b) =>
        (ORDEM_VAGAS[a.dados.vagas] ?? 0) - (ORDEM_VAGAS[b.dados.vagas] ?? 0) || a.dados.nome.localeCompare(b.dados.nome, 'pt'),
    );
}

export const daCidade = (lista, slug) => lista.filter((cliente) => slugCidade(cliente.dados.cidade) === slug);
export const online = (lista) => lista.filter((cliente) => cliente.dados.online !== 'nao');
export const comArea = (lista, area) => (area ? lista.filter((cliente) => (cliente.dados.areas ?? []).includes(area)) : lista);

// As cidades do diretório, com quantos psicólogos tem cada uma (as maiores primeiro)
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
export function resumoParaOGoogle(lista) {
  if (!lista.length) return '';
  const comVagas = lista.filter((cliente) => (cliente.dados.vagas ?? 'sim') !== 'nao').length;
  const total = lista.length === 1 ? '1 psicólogo' : `${lista.length} psicólogos`;
  return comVagas && comVagas < lista.length ? `${total}, ${comVagas} com vagas agora. ` : `${total}. `;
}
