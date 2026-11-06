// O domínio próprio de um site, tratado por nós (pedido a 3/11/2026): o que o cliente escreve, arrumado e verificado,
// e as sugestões a partir do nome. Por agora, .pt e .com. Se está livre, vê-se no servidor (lib/presenca/dominioLivre.js); o
// registo faz-se à mão, na OVHcloud, em nome do cliente (o painel mostra os dados e os passos).
// Corre no browser e no servidor.

export const TERMINACOES = ['pt', 'com'];

// As partículas dos nomes não entram nas sugestões ("Joana da Silva" dá joanasilva.pt)
const PARTICULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

/** O domínio escrito, arrumado: minúsculas, sem https://, www., caminho nem espaços */
export const arrumarDominio = (texto) =>
  String(texto ?? '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[/?#].*$/, '')
    .replace(/\s+/g, '');

/** O erro de um domínio (já arrumado), ou '' se pode ser pedido */
export function erroDoDominio(dominio) {
  if (!dominio) return 'Escreve o domínio que queres, por exemplo joanasilva.pt.';
  const ponto = dominio.indexOf('.');
  const nome = ponto < 0 ? dominio : dominio.slice(0, ponto);
  const terminacao = ponto < 0 ? '' : dominio.slice(ponto + 1);
  if (!TERMINACOES.includes(terminacao)) return 'Para já, tratamos de domínios .pt e .com (por exemplo, joanasilva.pt).';
  if (/[^a-z0-9-]/.test(nome)) return 'Só letras sem acentos, algarismos e hífenes.';
  if (nome.length < 2 || nome.length > 63) return 'O nome tem de ter entre 2 e 63 caracteres.';
  if (nome.startsWith('-') || nome.endsWith('-')) return 'O nome não pode começar nem acabar num hífen.';
  if (nome.includes('--')) return 'Sem dois hífenes seguidos.';
  return '';
}

/** As sugestões a partir do nome (o primeiro e o último): joanasilva.pt, joana-silva.pt e joanasilva.com */
export function sugestoesDeDominio(nome) {
  const palavras = String(nome ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((palavra) => palavra && !PARTICULAS.has(palavra));
  if (!palavras.length) return [];
  const escolhidas = palavras.length > 1 ? [palavras[0], palavras[palavras.length - 1]] : palavras;
  const juntas = escolhidas.join('');
  return [...new Set([`${juntas}.pt`, `${escolhidas.join('-')}.pt`, `${juntas}.com`])].filter((dominio) => !erroDoDominio(dominio));
}
