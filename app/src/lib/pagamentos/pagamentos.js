// Pagamentos e renovações: a entrada inclui o primeiro ano, e cada anuidade acrescenta outro.
// Corre no browser e no servidor: não pode importar módulos do Node.
import { agoraEmLisboa, diaPorExtenso, somarDias } from '../agenda/disponibilidade';

// "Domínio": o primeiro ano do domínio tratado por nós, quando é pedido depois de paga a entrada (os anos seguintes vêm
// na anuidade). Não conta um ano de site.
export const TIPOS_PAGAMENTO = { entrada: 'Entrada', anuidade: 'Anuidade', dominio: 'Domínio (o primeiro ano)' };
const MAXIMO_NOTA = 200;
// O aviso de renovação aparece quando faltam estes dias
export const DIAS_DE_AVISO = 30;

export const euros = (centimos) => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(centimos / 100);
export const dataCompleta = (dia) => diaPorExtenso(dia, { day: 'numeric', month: 'long', year: 'numeric' });

// O mesmo dia, um ano depois (29 de fevereiro passa a 1 de março)
const umAnoDepois = (dia) => {
  const [ano, mes, diaDoMes] = dia.split('-').map(Number);
  return new Date(Date.UTC(ano + 1, mes - 1, diaDoMes)).toISOString().slice(0, 10);
};

const diasEntre = (de, ate) => Math.round((Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / 86_400_000);

// Até quando está pago: cada pagamento conta um ano, a partir do fim do anterior ou do dia em que foi feito, o que for mais
// tarde (o do domínio não conta)
export function pagoAte(pagamentos) {
  let ate = null;
  for (const pagamento of [...pagamentos].filter((pago) => pago.tipo !== 'dominio').sort((a, b) => a.dia.localeCompare(b.dia))) {
    ate = umAnoDepois(ate && ate > pagamento.dia ? ate : pagamento.dia);
  }
  return ate;
}

/**
 * Como está o cliente: { estado: 'sem' | 'pago' | 'renova' | 'atraso', ate, dias, texto }.
 * Só os sites publicados pagam: para os outros, null.
 */
export function estadoDoPagamento(cliente, pagamentos, hoje = agoraEmLisboa().dia) {
  if (cliente.estado !== 'publicado') return null;
  const ate = pagoAte(pagamentos);
  // Um site do piloto (lib/publico/piloto.js) não paga até ao fim do preço de lançamento: não fica "a cobrar" sem pagamentos.
  // Quando a pessoa passar a fundador, a entrada regista-se como sempre e conta o resto.
  if (!ate && cliente.dados?.piloto === 'sim') return { estado: 'piloto', ate: null, dias: null, texto: 'Piloto: grátis até ao fim do preço de lançamento' };
  if (!ate) return { estado: 'sem', ate: null, dias: null, texto: 'Sem pagamentos registados' };
  const dias = diasEntre(hoje, ate);
  if (dias < 0) return { estado: 'atraso', ate, dias, texto: `Em atraso desde ${dataCompleta(ate)}` };
  if (dias <= DIAS_DE_AVISO) return { estado: 'renova', ate, dias, texto: dias === 0 ? 'Renova hoje' : `Renova a ${dataCompleta(ate)}, daqui a ${dias === 1 ? '1 dia' : `${dias} dias`}` };
  return { estado: 'pago', ate, dias, texto: `Pago até ${dataCompleta(ate)}` };
}

// "99", "99,00", "99 €" ou "1.234,50" passam a cêntimos. Devolve null se não for um valor válido.
export function paraCentimos(texto) {
  const limpo = String(texto ?? '').replace(/[€\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(limpo)) return null;
  const centimos = Math.round(Number(limpo) * 100);
  return centimos > 0 && centimos <= 10_000_000 ? centimos : null;
}

// Valida um pagamento novo. Devolve { pagamento } ou { erros }.
export function normalizarPagamento(entrada, hoje = agoraEmLisboa().dia) {
  const dia = String(entrada?.dia ?? '');
  const tipo = String(entrada?.tipo ?? '');
  // 0 também vale: uma anuidade paga toda com o desconto dos convites regista-se na mesma, para contar o ano
  const valorCentimos = /^\s*0+([.,]0+)?\s*€?\s*$/.test(String(entrada?.valor ?? '')) ? 0 : paraCentimos(entrada?.valor);
  const nota = String(entrada?.nota ?? '').replace(/\s+/g, ' ').trim();
  const erros = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || Number.isNaN(Date.parse(`${dia}T00:00:00Z`)) || new Date(`${dia}T00:00:00Z`).toISOString().slice(0, 10) !== dia) {
    erros.dia = 'Escolhe o dia do pagamento.';
  } else if (dia > somarDias(hoje, 1)) {
    erros.dia = 'O dia do pagamento não pode ser no futuro.';
  }
  if (!Object.hasOwn(TIPOS_PAGAMENTO, tipo)) erros.tipo = 'Escolhe o tipo de pagamento.';
  if (valorCentimos === null) erros.valor = 'Escreve o valor, por exemplo 99 ou 149,50.';
  if (nota.length > MAXIMO_NOTA) erros.nota = `A nota pode ter até ${MAXIMO_NOTA} caracteres.`;
  return Object.keys(erros).length ? { erros } : { pagamento: { dia, tipo, valorCentimos, nota } };
}
