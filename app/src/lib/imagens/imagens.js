import { atualizarCliente } from '../base/bd';
import { MAXIMO_GALERIA, guardarFotografia, lerFotografia, lerLogotipo, temFicheiro } from './fotografias';

// O logótipo e as fotografias do consultório (a galeria), mudados no painel ou na app "O meu consultório".
// O retrato continua nas rotas da fotografia. 'equipa' é a fotografia de um profissional de uma clínica (pelo id dele).

export const TIPOS_DE_IMAGEM = ['logotipo', 'galeria', 'equipa'];

const guardar = (cliente, dados) => atualizarCliente(cliente.id, { slug: cliente.slug, dados: { ...cliente.dados, ...dados } });

// Junta uma imagem: o logótipo troca o que houver; as fotografias do consultório vão até 4; a de um profissional da equipa
// troca a dele (membro: o id). Devolve { cliente } ou { erro }.
export async function juntarImagem(cliente, tipo, ficheiro, membro = '') {
  if (!TIPOS_DE_IMAGEM.includes(tipo)) return { erro: 'Tipo de imagem desconhecido.' };
  const equipa = cliente.dados.equipa ?? [];
  if (tipo === 'equipa' && !equipa.some((pessoa) => pessoa.id === membro)) return { erro: 'Guarda primeiro a equipa, e depois junta a fotografia.' };
  if (!temFicheiro(ficheiro)) return { erro: tipo === 'logotipo' ? 'Escolhe um logótipo.' : 'Escolhe uma fotografia.' };
  const galeria = cliente.dados.galeria ?? [];
  if (tipo === 'galeria' && galeria.length >= MAXIMO_GALERIA) {
    return { erro: `Podes ter até ${MAXIMO_GALERIA} fotografias do consultório. Tira uma antes de juntar outra.` };
  }
  // As do espaço até 2400 px; as da equipa, pequenas no site, até 1200 (lib/imagens/fotografias.js)
  const lida = tipo === 'logotipo' ? await lerLogotipo(ficheiro) : await lerFotografia(ficheiro, tipo === 'equipa' ? 'equipa' : 'espaco');
  if (lida.erro) return { erro: lida.erro };
  const nome = await guardarFotografia(cliente.slug, lida);
  if (tipo === 'equipa') return { cliente: guardar(cliente, { equipa: equipa.map((pessoa) => (pessoa.id === membro ? { ...pessoa, fotografia: nome } : pessoa)) }) };
  return { cliente: guardar(cliente, tipo === 'logotipo' ? { logotipo: nome, logotipoTom: lida.tom } : { galeria: [...galeria, nome] }) };
}

// Tira o logótipo, ou uma das fotografias do consultório (pelo nome do ficheiro)
export function tirarImagem(cliente, tipo, nome) {
  if (tipo === 'logotipo') return guardar(cliente, { logotipo: '', logotipoTom: '' });
  if (tipo === 'equipa') return guardar(cliente, { equipa: (cliente.dados.equipa ?? []).map((pessoa) => (pessoa.fotografia === nome ? { ...pessoa, fotografia: '' } : pessoa)) });
  return guardar(cliente, { galeria: (cliente.dados.galeria ?? []).filter((outra) => outra !== nome) });
}

// Põe uma fotografia do consultório em primeiro: é a que fica em grande no estilo "Fotografia"
export function porEmPrimeiro(cliente, nome) {
  const galeria = cliente.dados.galeria ?? [];
  if (!galeria.includes(nome)) return cliente;
  return guardar(cliente, { galeria: [nome, ...galeria.filter((outra) => outra !== nome)] });
}
