// As perguntas frequentes próprias do site (dados.perguntas): até 8, cada uma com a pergunta e a resposta. Aparecem antes
// das perguntas da profissão (profissoes.json), em lib/sites/contexto.js. Corre no browser e no servidor: não pode
// importar módulos do Node.
import { verificarTexto } from '../textos/verificador';

export const MAXIMO_PERGUNTAS = 8;

const texto = (valor) => String(valor ?? '').trim().replace(/\s+/g, ' ');

// Um id curto para uma pergunta nova (para a lista do editor não trocar os campos ao subir, descer ou tirar)
export const idDePergunta = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Valida as perguntas que o painel ou a app enviam (uma lista, ou o texto JSON dela). Devolve { perguntas } ou { erro }.
 * As que vêm sem nada escrito saem; uma pergunta sem resposta (ou o contrário) é um erro. As duas passam pelo
 * verificador (lib/textos/verificador.js), como os outros textos livres.
 */
export function normalizarPerguntas(entrada, { profissao = 'psicologia' } = {}) {
  let lista = entrada;
  if (typeof lista === 'string') {
    try {
      lista = lista.trim() ? JSON.parse(lista) : [];
    } catch {
      return { erro: 'Não foi possível ler as perguntas.' };
    }
  }
  if (!Array.isArray(lista)) return { erro: 'Não foi possível ler as perguntas.' };

  const perguntas = [];
  for (const bruto of lista) {
    const item = {
      id: /^p[a-z0-9]{1,20}$/.test(String(bruto?.id ?? '')) ? bruto.id : idDePergunta(),
      pergunta: texto(bruto?.pergunta),
      resposta: texto(bruto?.resposta),
    };
    if (!item.pergunta && !item.resposta) continue;
    const qual = `A pergunta ${perguntas.length + 1}`;
    if (!item.pergunta) return { erro: `${qual} tem a resposta, mas falta a pergunta.` };
    if (!item.resposta) return { erro: `Falta a resposta a «${item.pergunta}».` };
    if (item.pergunta.length > 120) return { erro: `${qual} pode ter até 120 caracteres.` };
    if (item.resposta.length > 600) return { erro: `A resposta a «${item.pergunta}» pode ter até 600 caracteres.` };
    const { bloqueios } = verificarTexto(`${item.pergunta}\n${item.resposta}`, { profissao, especialidade: true });
    if (bloqueios.length) return { erro: `Em «${item.pergunta}», «${bloqueios[0].trecho}» não pode ir no site: ${bloqueios[0].motivo}` };
    perguntas.push(item);
  }
  if (perguntas.length > MAXIMO_PERGUNTAS) return { erro: `No máximo ${MAXIMO_PERGUNTAS} perguntas.` };
  return { perguntas };
}

// Para comparar as perguntas do site sem os ids, que o editor cria
export const semIds = (lista = []) => lista.map(({ id, ...resto }) => resto);
