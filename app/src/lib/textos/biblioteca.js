// A biblioteca de textos (modelos/textos/<profissão>.json): as frases de abertura e os textos das áreas, escritos e
// revistos uma vez, em três tons, e sempre aprovados pelo verificador (lib/textos/verificador.js; o teste "textos" confirma).
// Aqui só se escolhe e se preenche: a biblioteca de cada profissão chega como argumento, lida no servidor.
// Corre no browser e no servidor.
import { resumo } from '../sites/identidade/aleatorio.js';
import { emCidade } from './cidades.js';

export const TONS = { proximo: 'Próximo', sereno: 'Sereno', sobrio: 'Sóbrio' };

/** O "onde" das frases, como no /comecar (lib/pedido/assistente.js): "em Braga e online", "no Porto" ou "online" */
export function ondeDaFrase({ cidade = '', presencial = true, online = false } = {}) {
  if (presencial && cidade) return `${emCidade(cidade)}${online ? ' e online' : ''}`;
  return online ? 'online' : '';
}

/** As frases de abertura de um tom, preenchidas (sem "onde", a frase acaba antes dele; ondeTexto: um "onde" já escrito) */
export function aberturas(biblioteca, { clinica = false, tom = 'sereno', ondeTexto, ...onde } = {}) {
  const texto = ondeTexto ?? ondeDaFrase(onde);
  return (biblioteca.aberturas[clinica ? 'clinica' : 'individual'][tom] ?? []).map((frase) =>
    frase.replace(/,? \{onde\}/, (marca) => (texto ? marca.replace('{onde}', texto) : '')),
  );
}

/** O texto de uma área num tom, ou '' se a área não está na biblioteca (uma área escrita pela pessoa) */
export const textoDaArea = (biblioteca, area, tom = 'sereno') => biblioteca.areas[area]?.[tom] ?? '';

/**
 * Escolhe uma das versões: a menos usada (usos: quantos sites da mesma cidade já têm cada uma) e, entre as menos
 * usadas, a que a semente do site tirar, sempre a mesma para o mesmo site.
 */
export function escolherVersao(versoes, { usos = {}, semente = '' } = {}) {
  if (!versoes.length) return '';
  const minimo = Math.min(...versoes.map((versao) => usos[versao] ?? 0));
  const menosUsadas = versoes.filter((versao) => (usos[versao] ?? 0) === minimo);
  return menosUsadas[resumo(`${semente}|versao`) % menosUsadas.length];
}
