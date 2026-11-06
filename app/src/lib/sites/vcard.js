import { fotografiaParaContacto } from '../imagens/fotografias';
import { comPredefinicoes, numeroInternacional, profissoes } from './modelo';

// Cartão de contacto (vCard 3.0): o botão "Guardar contacto" do site guarda o profissional nos contactos do telemóvel

const escaparValor = (texto) => String(texto).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

// Linhas com mais de 75 bytes continuam na seguinte, começada por um espaço (sem partir os acentos ao meio)
function dobrar(linha) {
  const partes = [];
  let atual = '';
  let bytes = 0;
  for (const caracter of linha) {
    const tamanho = Buffer.byteLength(caracter);
    if (bytes + tamanho > (partes.length ? 74 : 75)) {
      partes.push(atual);
      atual = '';
      bytes = 0;
    }
    atual += caracter;
    bytes += tamanho;
  }
  partes.push(atual);
  return partes.join('\r\n ');
}

/**
 * dados: os dados do cliente. url: o endereço do site, se houver. fotografia: JPG pequeno em base64, se houver.
 * ordem: a ordem profissional (por exemplo, Ordem dos Psicólogos Portugueses).
 */
export function vcard(dados, { url = '', fotografia = '', ordem = '' } = {}) {
  const partes = dados.nome.trim().split(/\s+/);
  const apelido = partes.length > 1 ? partes.at(-1) : '';
  const nomes = (partes.length > 1 ? partes.slice(0, -1) : partes).join(' ');
  const whatsapp = dados.whatsapp && numeroInternacional(dados.whatsapp) !== numeroInternacional(dados.telefone) ? dados.whatsapp : '';

  // Uma clínica é uma organização: o nome vai como ORG, sem nome próprio nem cédula (as cédulas são da equipa)
  const clinica = dados.tipo === 'clinica';
  const linhas = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    clinica ? 'N:;;;;' : `N:${escaparValor(apelido)};${escaparValor(nomes)};;;`,
    clinica && `ORG:${escaparValor(dados.nome)}`,
    `FN:${escaparValor(dados.nome)}`,
    `TITLE:${escaparValor(dados.titulo)}`,
    `TEL;TYPE=CELL,VOICE:+${numeroInternacional(dados.telefone)}`,
    whatsapp && `TEL;TYPE=CELL:+${numeroInternacional(whatsapp)}`,
    `EMAIL;TYPE=INTERNET:${escaparValor(dados.email)}`,
    dados.morada && `ADR;TYPE=WORK:;;${escaparValor(dados.morada)};;;;Portugal`,
    url && `URL:${url}`,
    !clinica && `NOTE:${escaparValor(`Cédula profissional n.º ${dados.cedula}${ordem ? ` (${ordem})` : ''}`)}`,
    fotografia && `PHOTO;ENCODING=b;TYPE=JPEG:${fotografia}`,
    'END:VCARD',
  ];
  return `${linhas.filter(Boolean).map(dobrar).join('\r\n')}\r\n`;
}

// O cartão de um cliente, com a fotografia pequena. url: o endereço do site, quando se sabe.
export async function contactoDoCliente(cliente, url = '') {
  const dados = comPredefinicoes(cliente.dados);
  // Numa clínica, o cartão é da organização: sem retrato
  const retrato = dados.tipo === 'clinica' ? '' : dados.fotografia;
  return vcard(dados, { url, fotografia: await fotografiaParaContacto(retrato), ordem: profissoes()[dados.profissao]?.ordem ?? '' });
}

export const respostaVcard = (texto, nome) =>
  new Response(texto, {
    headers: {
      'content-type': 'text/vcard; charset=utf-8',
      'content-disposition': `inline; filename="contacto.vcf"; filename*=UTF-8''${encodeURIComponent(nome)}.vcf`,
      'cache-control': 'no-cache',
    },
  });
