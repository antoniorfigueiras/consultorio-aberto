import { exemploAtualizado, obterClientePorSlug } from '../base/bd';
import { agoraEmLisboa, somarDias } from '../agenda/disponibilidade';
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
  exemploAtualizado();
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

// A faixa no topo de cada página do site de exemplo: diz que é um exemplo (a Inês e os números não existem,
// e o retrato é de uma modelo do Pexels: modelos/exemplo/CREDITOS.md). E o Google não as indexa (noindex, desde
// 10/11/2026): são sites inventados, com a cédula 00000 e fotografias de modelos, que não podem aparecer a quem procura
// um psicólogo. A página inicial liga para elas, por isso sem isto o Google encontrava-as.
export const comFaixaDeExemplo = (html) =>
  html
    .replace(/<meta name="robots"[^>]*>\s*/g, '')
    .replace(/<head([^>]*)>/, '<head$1>\n<meta name="robots" content="noindex">')
    .replace(
      /<body([^>]*)>/,
      '<body$1>\n<div class="faixa-exemplo"><p>Este é um site de exemplo, feito com o Consultório Aberto. <a href="/">Fazer o meu</a></p></div>',
    );
