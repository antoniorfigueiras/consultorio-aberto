// Os sites de exemplo do novo desenho (/exemplos/<nome>): fictícios, lidos de modelos/exemplos/<nome>.json, sem passar
// pela base de dados. As fotografias vêm da pasta indicada em "imagens" (dentro de modelos/), com os créditos ao lado.
// Os horários livres são sempre os dos próximos dias úteis, para os exemplos nunca ficarem sem eles.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MODELOS, dentroDe } from '../base/caminhos';
import { agoraEmLisboa, somarDias } from '../agenda/disponibilidade';

const HORARIOS_DE_EXEMPLO = [
  { hora: '10:00', onde: 'consultorio' },
  { hora: '18:30', onde: 'online' },
  { hora: '09:00', onde: 'consultorio' },
  { hora: '17:00', onde: 'online' },
];
// Numa clínica, duas horas por dia, uma de cada pessoa da equipa à vez: é o que faz aparecer o «Com quem?»
const HORARIOS_DE_CLINICA = [
  { hora: '10:00', onde: 'consultorio' },
  { hora: '18:30', onde: 'online' },
  { hora: '09:00', onde: 'consultorio' },
  { hora: '17:00', onde: 'online' },
  { hora: '11:00', onde: 'consultorio' },
  { hora: '19:00', onde: 'consultorio' },
];

export const nomeDeExemploValido = (nome) => /^[a-z0-9-]{1,40}$/.test(String(nome));

/** O cliente de um exemplo, ou null se não existir */
export function clienteDeExemploNovo(nome) {
  if (!nomeDeExemploValido(nome)) return null;
  const ficheiro = dentroDe(path.join(MODELOS, 'exemplos'), `${nome}.json`);
  let exemplo;
  try {
    exemplo = JSON.parse(readFileSync(ficheiro, 'utf8'));
  } catch {
    return null;
  }
  const hoje = agoraEmLisboa().dia;
  const diasUteis = [];
  for (let n = 1; diasUteis.length < HORARIOS_DE_EXEMPLO.length; n++) {
    const dia = somarDias(hoje, n);
    const diaDaSemana = new Date(`${dia}T12:00:00Z`).getUTCDay();
    if (diaDaSemana !== 0 && diaDaSemana !== 6) diasUteis.push(dia);
  }
  // Só onde a pessoa dá consultas: sem online, tudo no consultório; sem morada, tudo online
  const ondePode = (onde) => (exemplo.dados.online === 'nao' ? 'consultorio' : !exemplo.dados.morada ? 'online' : onde);
  const equipa = exemplo.dados.tipo === 'clinica' ? (exemplo.dados.equipa ?? []) : [];
  const horas = equipa.length
    ? HORARIOS_DE_CLINICA.map((horario, i) => ({ dia: diasUteis[Math.floor(i / 2)], ...horario, quem: equipa[i % equipa.length].id }))
    : HORARIOS_DE_EXEMPLO.map((horario, i) => ({ dia: diasUteis[i], ...horario }));
  const horariosLivres = exemplo.dados.vagas === 'nao' ? [] : horas.map((horario) => ({ ...horario, onde: ondePode(horario.onde) }));
  return {
    id: 0,
    slug: `exemplo-${nome}`,
    estado: 'exemplo',
    pastaImagens: exemplo.imagens,
    atualizadoEm: '2026-11-02T09:00:00.000Z',
    dados: { ...exemplo.dados, horariosLivres },
  };
}

/** O caminho de uma imagem de um exemplo, ou null (só ficheiros de imagem da pasta do exemplo) */
export function imagemDeExemplo(cliente, ficheiro) {
  if (!/^[\w.-]+\.(jpe?g|png|webp)$/i.test(ficheiro)) return null;
  return dentroDe(path.join(MODELOS, cliente.pastaImagens), ficheiro);
}
