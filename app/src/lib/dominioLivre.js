// Se um domínio está livre: os .pt no WHOIS do DNS.pt (whois.dns.pt, porta 43, que responde "No Match" quando está
// livre e "Domain Status:" quando existe) e os .com no RDAP da Verisign (404 quando está livre). As respostas guardam-se
// 15 minutos. Sem resposta, 'desconhecido': o cliente pode pedir na mesma, e confirma-se no registador antes de registar.
// Os testes apontam os dois para servidores falsos (DOMINIOS_WHOIS_PT e DOMINIOS_RDAP_COM). Só no servidor.
import net from 'node:net';
import { erroDoDominio } from './dominio';

const GUARDAR = 15 * 60 * 1000;
const ESPERA = 6000;
const vistos = globalThis.__dominiosVistos ?? (globalThis.__dominiosVistos = new Map());

function whois(dominio) {
  const [anfitriao, porta] = (process.env.DOMINIOS_WHOIS_PT || 'whois.dns.pt:43').split(':');
  return new Promise((resolver) => {
    let texto = '';
    const ligacao = net.connect(Number(porta) || 43, anfitriao, () => ligacao.write(`${dominio}\r\n`));
    ligacao.setTimeout(ESPERA, () => {
      ligacao.destroy();
      resolver(null);
    });
    ligacao.on('data', (parte) => (texto += parte));
    ligacao.on('end', () => resolver(texto));
    ligacao.on('error', () => resolver(null));
  });
}

async function perguntar(dominio) {
  if (dominio.endsWith('.pt')) {
    const texto = await whois(dominio);
    if (texto === null) return 'desconhecido';
    if (/No Match/i.test(texto)) return 'livre';
    return /Domain Status:/i.test(texto) ? 'ocupado' : 'desconhecido';
  }
  try {
    const raiz = process.env.DOMINIOS_RDAP_COM || 'https://rdap.verisign.com/com/v1/';
    const resposta = await fetch(`${raiz}domain/${dominio}`, { headers: { accept: 'application/rdap+json' }, signal: AbortSignal.timeout(ESPERA) });
    if (resposta.status === 404) return 'livre';
    return resposta.ok ? 'ocupado' : 'desconhecido';
  } catch {
    return 'desconhecido';
  }
}

/** 'livre', 'ocupado', 'desconhecido' (sem resposta do registo) ou 'invalido', para um domínio já arrumado */
export async function estadoDoDominio(dominio) {
  if (erroDoDominio(dominio)) return 'invalido';
  const visto = vistos.get(dominio);
  if (visto && Date.now() - visto.em < GUARDAR) return visto.estado;
  const estado = await perguntar(dominio);
  if (estado !== 'desconhecido') vistos.set(dominio, { estado, em: Date.now() });
  return estado;
}
