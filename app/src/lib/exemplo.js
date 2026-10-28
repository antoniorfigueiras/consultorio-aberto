import { obterClientePorSlug } from './bd';
import { agoraEmLisboa, somarDias } from './disponibilidade';
import { configPrincipal } from './modelo';

const HORARIOS_DE_EXEMPLO = [
  { hora: '10:00', onde: 'consultorio' },
  { hora: '18:30', onde: 'online' },
  { hora: '09:00', onde: 'consultorio' },
  { hora: '17:00', onde: 'online' },
];

// O site de exemplo da página principal (modelos/exemplo.json). Os horários livres são sempre os dos próximos dias úteis,
// para o exemplo nunca ficar sem eles.
export function clienteDeExemplo() {
  const cliente = obterClientePorSlug(configPrincipal().exemplo);
  if (!cliente) return null;

  const hoje = agoraEmLisboa().dia;
  const diasUteis = [];
  for (let n = 1; diasUteis.length < HORARIOS_DE_EXEMPLO.length; n++) {
    const dia = somarDias(hoje, n);
    const diaDaSemana = new Date(`${dia}T12:00:00Z`).getUTCDay();
    if (diaDaSemana !== 0 && diaDaSemana !== 6) diasUteis.push(dia);
  }
  const horariosLivres = HORARIOS_DE_EXEMPLO.map((horario, i) => ({ dia: diasUteis[i], ...horario }));
  return { ...cliente, dados: { ...cliente.dados, horariosLivres } };
}
