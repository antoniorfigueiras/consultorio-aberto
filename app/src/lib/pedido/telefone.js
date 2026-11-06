// Os telefones com indicativo: a lista dos países, quantos algarismos tem um número em cada um e como se junta tudo.
// Corre no browser e no servidor. Os números guardam-se como sempre: os de Portugal sem indicativo ("912 345 678") e os
// outros com ele ("+44 7911 123456"). numeroInternacional (lib/sites/modelo.js) junta o 351 aos que têm 9 algarismos: por
// isso, nenhum número de outro país pode dar 9 algarismos com o indicativo (os mínimos daqui garantem-no).

// min e max: os algarismos do número, sem o indicativo. zero: no país, os números escrevem-se com um 0 à frente, que
// sai com o indicativo (em França, 06 12 34 56 78 é +33 6 12 34 56 78)
export const INDICATIVOS = [
  { indicativo: '+351', pais: 'Portugal', min: 9, max: 9 },
  { indicativo: '+49', pais: 'Alemanha', min: 8, max: 11, zero: true },
  { indicativo: '+244', pais: 'Angola', min: 9, max: 9 },
  { indicativo: '+32', pais: 'Bélgica', min: 8, max: 9, zero: true },
  { indicativo: '+55', pais: 'Brasil', min: 10, max: 11 },
  { indicativo: '+238', pais: 'Cabo Verde', min: 7, max: 7 },
  { indicativo: '+34', pais: 'Espanha', min: 9, max: 9 },
  { indicativo: '+1', pais: 'Estados Unidos e Canadá', min: 10, max: 10 },
  { indicativo: '+33', pais: 'França', min: 9, max: 9, zero: true },
  { indicativo: '+353', pais: 'Irlanda', min: 7, max: 9, zero: true },
  { indicativo: '+39', pais: 'Itália', min: 8, max: 11 },
  { indicativo: '+352', pais: 'Luxemburgo', min: 8, max: 9 },
  { indicativo: '+258', pais: 'Moçambique', min: 8, max: 9 },
  { indicativo: '+31', pais: 'Países Baixos', min: 9, max: 9, zero: true },
  { indicativo: '+44', pais: 'Reino Unido', min: 9, max: 10, zero: true },
  { indicativo: '+41', pais: 'Suíça', min: 9, max: 9, zero: true },
];

export const INDICATIVO_PREDEFINIDO = '+351';

export const regraDoIndicativo = (indicativo) => INDICATIVOS.find((regra) => regra.indicativo === indicativo);

const algarismos = (valor) => String(valor ?? '').replace(/\D/g, '');

/**
 * Separa um telefone em indicativo e algarismos do número. Aceita "912 345 678", "+351 912 345 678", "00351 912..." e
 * "+44 07911 123456". Sem indicativo no texto, usa o indicativo dado (o da lista ao lado do campo) ou o de Portugal.
 */
export function separarTelefone(valor, indicativo = INDICATIVO_PREDEFINIDO) {
  const texto = String(valor ?? '').trim();
  let regra = regraDoIndicativo(indicativo) ?? regraDoIndicativo(INDICATIVO_PREDEFINIDO);
  let numero = algarismos(texto);
  if (/^(\+|00)/.test(texto)) {
    const internacional = texto.startsWith('00') ? numero.slice(2) : numero;
    // O indicativo mais comprido que bate (o +352 antes do +35...)
    const encontrada = [...INDICATIVOS].sort((a, b) => b.indicativo.length - a.indicativo.length).find((r) => internacional.startsWith(r.indicativo.slice(1)));
    if (encontrada) {
      regra = encontrada;
      numero = internacional.slice(encontrada.indicativo.length - 1);
    } else {
      return { indicativo: '', numero: internacional };
    }
  }
  if (regra.zero && numero.startsWith('0')) numero = numero.slice(1);
  return { indicativo: regra.indicativo, numero };
}

/** O erro do telefone, ou '' se estiver bem. */
export function erroDoTelefone(valor, indicativo) {
  const { indicativo: doNumero, numero } = separarTelefone(valor, indicativo);
  if (!numero) return 'Escreve o teu telefone.';
  const regra = regraDoIndicativo(doNumero);
  // Um indicativo que não está na lista (só se for escrito à mão, com +): basta parecer um número internacional
  if (!regra) return numero.length >= 10 && numero.length <= 15 ? '' : 'O telefone não parece completo: confirma o indicativo e o número.';
  if (numero.length < regra.min || numero.length > regra.max) {
    const quantos = regra.min === regra.max ? `${regra.min}` : `entre ${regra.min} e ${regra.max}`;
    return `Um telefone de ${regra.pais} tem ${quantos} algarismos (sem o indicativo).`;
  }
  if (regra.indicativo === '+351' && !/^[239]/.test(numero)) return 'Um telefone português começa por 2, 3 ou 9.';
  return '';
}

/**
 * O telefone como se guarda, a partir do indicativo e do número escritos no formulário: os de Portugal sem indicativo,
 * com os algarismos em grupos de três ("912 345 678"), e os outros com ele ("+44 7911 123456", como foi escrito).
 */
export function juntarTelefone(indicativo, valor) {
  const texto = String(valor ?? '').trim().replace(/\s+/g, ' ');
  const separado = separarTelefone(texto, indicativo);
  if (!separado.numero) return '';
  if (separado.indicativo === '+351' && separado.numero.length === 9) return separado.numero.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
  if (!separado.indicativo) return texto;
  const regra = regraDoIndicativo(separado.indicativo);
  // O número como foi escrito, sem o indicativo que vinha nele nem o 0 da frente
  const semIndicativo = /^(\+|00)/.test(texto) ? separado.numero : texto.replace(regra.zero ? /^0\s*/ : /^$/, '');
  return `${separado.indicativo} ${semIndicativo}`.trim();
}
