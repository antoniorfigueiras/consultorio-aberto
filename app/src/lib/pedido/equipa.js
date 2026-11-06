// A equipa do site de uma clínica: cada profissional com nome, profissão, título, cédula, áreas, uma frase e fotografia.
// Corre no browser e no servidor: não pode importar módulos do Node.
import { MAXIMO_EQUIPA } from './assistente';
import { comMaiuscula, daProfissao, profissaoValida } from './profissao';

const texto = (valor) => String(valor ?? '').trim().replace(/\s+/g, ' ');

// Um id curto para um profissional novo: a fotografia fica ligada ao id, e não à posição na lista
export const idNovo = () => `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/**
 * Valida a equipa que o painel ou a app enviam (uma lista, ou o texto JSON dela). Devolve { equipa } ou { erro }.
 * A fotografia de cada um não vem do formulário: fica a que já estava guardada com o mesmo id (atual). A profissão de
 * cada um (numa clínica multidisciplinar) vem do formulário ou fica a que estava; sem nenhuma, é a da clínica (principal).
 */
export function normalizarEquipa(entrada, atual = [], principal = 'psicologia') {
  let lista = entrada;
  if (typeof lista === 'string') {
    try {
      lista = lista.trim() ? JSON.parse(lista) : [];
    } catch {
      return { erro: 'Não foi possível ler a equipa.' };
    }
  }
  if (!Array.isArray(lista)) return { erro: 'Não foi possível ler a equipa.' };
  if (lista.length > MAXIMO_EQUIPA) return { erro: `No máximo ${MAXIMO_EQUIPA} profissionais.` };

  const fotografias = new Map(atual.map((membro) => [membro.id, membro.fotografia ?? '']));
  const profissoesAntes = new Map(atual.map((membro) => [membro.id, membro.profissao]));
  const equipa = [];
  for (const [i, bruto] of lista.entries()) {
    const quem = `O profissional ${i + 1}`;
    const id = /^m[a-z0-9]{1,20}$/.test(String(bruto?.id ?? '')) ? bruto.id : idNovo();
    const profissao = [bruto?.profissao, profissoesAntes.get(id), principal].find(profissaoValida) ?? 'psicologia';
    const membro = {
      id,
      nome: texto(bruto?.nome),
      profissao,
      titulo: texto(bruto?.titulo) || comMaiuscula(daProfissao(profissao).profissional.masculino),
      cedula: texto(bruto?.cedula),
      areas: (Array.isArray(bruto?.areas) ? bruto.areas : String(bruto?.areas ?? '').split(',')).map(texto).filter(Boolean).slice(0, 6),
      sobre: texto(bruto?.sobre),
    };
    if (membro.nome.length < 2) return { erro: `${quem} precisa do nome.` };
    if (!membro.cedula) return { erro: `${quem} (${membro.nome}) precisa do número da cédula: a lei pede-o no site.` };
    if (membro.nome.length > 80 || membro.titulo.length > 80 || membro.cedula.length > 20) return { erro: `${quem} tem um campo demasiado longo.` };
    if (membro.sobre.length > 400) return { erro: `A frase de ${membro.nome} pode ter até 400 caracteres.` };
    if (membro.areas.some((area) => area.length > 40)) return { erro: `Cada área de ${membro.nome} pode ter até 40 caracteres.` };
    equipa.push({ ...membro, fotografia: fotografias.get(membro.id) ?? '' });
  }
  return { equipa };
}
