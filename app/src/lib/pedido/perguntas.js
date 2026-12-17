// As perguntas frequentes próprias do site (dados.perguntas): até 8, cada uma com a pergunta e a resposta. Aparecem antes
// das perguntas da profissão (profissoes.json), em lib/sites/contexto.js. Corre no browser e no servidor: não pode
// importar módulos do Node.
import { verificarTexto } from '../textos/verificador';
import { daProfissao } from './profissao';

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

// ---------- Todas as perguntas do site: as próprias e as da profissão, pela ordem escolhida ----------
// No editor (componentes/editar/EditarPerguntas.js), as da profissão podem tirar-se (dados.perguntasOcultas) e todas
// mudam de ordem (dados.ordemDasPerguntas). Guardam-se pela chave: as próprias pelo id ('p…'), as da profissão pelo texto
// ('profissao:…'). Uma pergunta nova da profissão aparece sozinha, no fim.

// O texto sem acentos, pontuação nem maiúsculas: para reconhecer a mesma pergunta escrita de outra maneira
export const chaveDaPergunta = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

/** As chaves das perguntas da profissão que um site novo não mostra (lib/pedido/profissao.js): para dados.perguntasOcultas */
export const perguntasTiradas = (profissao) => daProfissao(profissao).perguntasTiradas.map((pergunta) => `profissao:${chaveDaPergunta(pergunta)}`);

export const PERGUNTA_DE_DESMARCAR = 'E se precisar de desmarcar?';

/**
 * As da profissão (profissoes.json) e a de desmarcar, com a regra do site (sem regra, não vai), cada uma com a chave.
 * clinica: numa clínica, a respostaClinica, se a pergunta a tiver (no plural: «diga-nos», «outro da equipa»), em vez da
 * resposta na primeira pessoa. A chave é a da pergunta, que é a mesma nos dois casos.
 */
export const perguntasDaProfissao = (daProfissao = [], desmarcacao = '', { clinica = false } = {}) =>
  [...daProfissao, ...(desmarcacao ? [{ pergunta: PERGUNTA_DE_DESMARCAR, resposta: desmarcacao }] : [])].map(({ pergunta, resposta, respostaClinica }) => ({
    chave: `profissao:${chaveDaPergunta(pergunta)}`,
    pergunta,
    resposta: clinica && respostaClinica ? respostaClinica : resposta,
    daProfissao: true,
  }));

/**
 * As perguntas frequentes do site, pela ordem: as próprias (dados.perguntas) e as da profissão, menos as tiradas e as que
 * a pessoa escreveu à sua maneira (para não repetir). Com dados.ordemDasPerguntas, por essa ordem; as que não estão lá
 * ficam no fim, pela ordem de sempre (as próprias primeiro).
 */
export function perguntasDoSite(dados = {}, daProfissao = [], desmarcacao = '') {
  const proprias = (Array.isArray(dados.perguntas) ? dados.perguntas : [])
    .filter((item) => item?.pergunta && item?.resposta)
    .map((item, i) => ({ chave: item.id ?? `p${i}`, pergunta: item.pergunta, resposta: item.resposta }));
  const escritas = new Set(proprias.map((item) => chaveDaPergunta(item.pergunta)));
  const ocultas = new Set(Array.isArray(dados.perguntasOcultas) ? dados.perguntasOcultas : []);
  const outras = perguntasDaProfissao(daProfissao, desmarcacao, { clinica: dados.tipo === 'clinica' }).filter((item) => !ocultas.has(item.chave) && !escritas.has(chaveDaPergunta(item.pergunta)));
  const ordem = Array.isArray(dados.ordemDasPerguntas) ? dados.ordemDasPerguntas : [];
  const posicao = (chave) => (ordem.includes(chave) ? ordem.indexOf(chave) : ordem.length);
  return [...proprias, ...outras]
    .map((item, i) => ({ item, i }))
    .sort((a, b) => posicao(a.item.chave) - posicao(b.item.chave) || a.i - b.i)
    .map(({ item }) => item);
}

const CHAVE = /^(p[a-z0-9]{1,24}|profissao:[a-z0-9 ]{1,200})$/;

/** A ordem e as tiradas que o editor envia (listas de chaves, ou o texto JSON delas). Devolve a lista limpa, ou null se não se lê */
export function normalizarChavesDasPerguntas(entrada) {
  let lista = entrada;
  if (typeof lista === 'string') {
    try {
      lista = lista.trim() ? JSON.parse(lista) : [];
    } catch {
      return null;
    }
  }
  if (!Array.isArray(lista)) return null;
  return [...new Set(lista.map(String).filter((chave) => CHAVE.test(chave)))].slice(0, 40);
}
