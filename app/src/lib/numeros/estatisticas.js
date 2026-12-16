import { createHash, randomBytes } from 'node:crypto';
import { contactosPorCliente, contarEstatistica, contarVisitaPrincipal, estatisticasDesde, obterClientePorSlug } from '../base/bd';
import { PAGINAS_PRINCIPAIS, limparOrigem } from './campanhas';
import { urlPublico } from '../base/caminhos';
import { agoraEmLisboa, somarDias } from '../agenda/disponibilidade';
import { profissaoDoDiretorio } from '../pedido/profissao';

// Estatísticas dos sites: quantas visitas, quantos toques nos contactos e de onde vêm as visitas.
// Só se guardam os totais de cada dia. Nada identifica quem visita: nem cookies, nem o IP.

// Os números são para o painel: o cliente não os vê na app, e recebe-os quando os pedir (decidido a 16/12/2026).

// Os toques que contam como contacto, com o nome que aparece no painel
export const CONTACTOS = {
  whatsapp: 'Mensagens',
  telefone: 'Chamadas',
  email: 'Emails',
  marcacao: 'Marcação online',
  horario: 'Pedidos de horário',
  lista: 'Lista de espera',
  guardar: 'Contactos guardados',
};

export const ORIGENS = {
  google: 'Google',
  maps: 'Google Maps',
  pesquisa: 'Outros motores de pesquisa',
  instagram: 'Instagram',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  diretorio: 'Diretório do Consultório Aberto',
  rede: 'Sites de colegas',
  principal: 'Página principal do Consultório Aberto',
  direto: 'Link direto, QR ou WhatsApp',
  outros: 'Outros sites',
};

// "colegas com vagas" não é um contacto: é o paciente a ir ver outros psicólogos
const TIPOS = new Set(['visita', 'texto', 'rede', ...Object.keys(CONTACTOS)]);

// As ligações nossas para os sites levam ?de=: o perfil no Google Maps (lib/presenca/google.js), o diretório e a rede
// (componentes/publico/CartaoColega.js) e os fundadores na página principal (lib/pagamentos/fundadores.js)
const MARCADAS = new Set(['maps', 'diretorio', 'rede', 'principal']);

// De onde veio a visita, a partir do domínio e da primeira parte do caminho que o site envia (por exemplo, www.google.com/),
// ou do ?de= das nossas ligações
export function origemDaVisita(de) {
  if (de === 'interno') return null;
  if (!de) return 'direto';
  if (MARCADAS.has(de)) return de;
  const [dominio, caminho = ''] = String(de).toLowerCase().split('/');
  const nosso = urlPublico() ? new URL(urlPublico()).hostname : 'consultorioaberto.pt';
  if (dominio === nosso || dominio === `www.${nosso}`) return profissaoDoDiretorio(caminho) ? 'diretorio' : caminho === 'rede' ? 'rede' : 'outros';
  if (/(^|\.)google\.[a-z.]+$/.test(dominio)) return 'google';
  if (/(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org|search\.brave\.com)$/.test(dominio)) return 'pesquisa';
  if (/(^|\.)instagram\.com$/.test(dominio)) return 'instagram';
  if (/(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(dominio)) return 'facebook';
  if (/(^|\.)(linkedin\.com|lnkd\.in)$/.test(dominio)) return 'linkedin';
  return 'outros';
}

// Recarregar a página ou tocar duas vezes no mesmo botão conta uma vez. Para isso, o servidor lembra-se por pouco tempo
// de um resumo do IP com um segredo que muda a cada arranque: não dá para chegar ao IP, e nada disto vai para o disco.
const SEGREDO = (globalThis.__segredoEstatisticas ??= randomBytes(16).toString('hex'));
const recentes = (globalThis.__eventosRecentes ??= new Map());
const JANELA_VISITA = 30 * 60_000;
const JANELA_TOQUE = 60_000;

function repetido(chave, janela, agora) {
  if (recentes.size > 50_000 || agora > (globalThis.__limpezaEventos ?? 0)) {
    globalThis.__limpezaEventos = agora + 60_000;
    for (const [antiga, quando] of recentes) if (quando < agora - JANELA_VISITA) recentes.delete(antiga);
  }
  if (recentes.get(chave) > agora - janela) return true;
  recentes.set(chave, agora);
  return false;
}

/**
 * Regista um evento enviado pelo site (modelos/site/site.js). Devolve true se contou.
 * { ip, site: o endereço do cliente, tipo, texto: o texto lido (tipo "texto"), de: de onde veio a visita }
 */
export function registarEvento({ ip, site, tipo, texto, de }) {
  if (!TIPOS.has(tipo)) return false;
  const cliente = obterClientePorSlug(String(site ?? ''));
  if (cliente?.estado !== 'publicado') return false;

  let chaveTipo = tipo;
  if (tipo === 'texto') {
    if (!(cliente.dados.textos ?? []).some((candidato) => candidato.slug === texto)) return false;
    chaveTipo = `texto:${texto}`;
  }

  const pessoa = createHash('sha256').update(`${SEGREDO} ${ip}`).digest('base64url').slice(0, 16);
  const visita = tipo === 'visita' || tipo === 'texto';
  if (repetido(`${pessoa} ${cliente.id} ${chaveTipo}`, visita ? JANELA_VISITA : JANELA_TOQUE, Date.now())) return false;

  const dia = agoraEmLisboa().dia;
  contarEstatistica(cliente.id, dia, chaveTipo);
  if (visita) {
    const origem = origemDaVisita(de);
    if (origem) contarEstatistica(cliente.id, dia, `de:${origem}`);
  }
  return true;
}

/**
 * Uma visita a uma página do Consultório Aberto para psicólogos (modelos/principal/origem.js). Devolve true se contou.
 * { ip, pagina: inicio, calculadora ou comecar, de: a origem que a página recebeu do servidor (lib/numeros/origens.js) }
 */
export function registarVisitaPrincipal({ ip, pagina, de }) {
  if (!Object.hasOwn(PAGINAS_PRINCIPAIS, pagina)) return false;
  const origem = limparOrigem(de) || 'direto';
  const pessoa = createHash('sha256').update(`${SEGREDO} ${ip}`).digest('base64url').slice(0, 16);
  if (repetido(`${pessoa} principal ${pagina}`, JANELA_VISITA, Date.now())) return false;
  contarVisitaPrincipal(agoraEmLisboa().dia, pagina, origem);
  return true;
}

// Passados estes dias sem ninguém tocar num contacto, o painel avisa-te: há tempo de melhorar o site antes da renovação
export const DIAS_SEM_CONTACTOS = 60;

export const ultimosContactos = () => contactosPorCliente(Object.keys(CONTACTOS));

/**
 * Um site publicado há pelo menos 60 dias, a aceitar pacientes, sem contactos nesse tempo. contactos: o do cliente em
 * ultimosContactos. Sem visitas nenhumas, conta desde o pedido (o publicadoEm muda sempre que o site se publica outra vez).
 */
export function semContactos(cliente, contactos, hoje = agoraEmLisboa().dia) {
  if (cliente.estado !== 'publicado' || cliente.dados.vagas === 'nao') return false;
  return (contactos?.ultimo ?? contactos?.desde ?? cliente.criadoEm.slice(0, 10)) <= somarDias(hoje, -DIAS_SEM_CONTACTOS);
}

const variacao = (agora, antes) => (antes ? Math.round(((agora - antes) / antes) * 100) : null);

/**
 * Resumo dos últimos dias (por omissão, 30), comparado com os dias anteriores.
 * textos: os textos do cliente, para pôr o título ao lado das leituras.
 */
export function resumoEstatisticas(clienteId, { dias = 30, textos = [] } = {}) {
  const hoje = agoraEmLisboa().dia;
  const inicio = somarDias(hoje, -(dias - 1));
  const linhas = estatisticasDesde(clienteId, somarDias(inicio, -dias));
  const atuais = linhas.filter((linha) => linha.dia >= inicio);
  const anteriores = linhas.filter((linha) => linha.dia < inicio);

  const somar = (lista, condicao) => lista.reduce((total, linha) => (condicao(linha) ? total + linha.total : total), 0);
  const eVisita = (linha) => linha.tipo === 'visita' || linha.tipo.startsWith('texto:');
  const eContacto = (linha) => Object.hasOwn(CONTACTOS, linha.tipo);

  const visitas = somar(atuais, eVisita);
  const contactos = somar(atuais, eContacto);
  const visitasAntes = somar(anteriores, eVisita);
  const contactosAntes = somar(anteriores, eContacto);

  return {
    dias,
    visitas,
    contactos,
    variacaoVisitas: variacao(visitas, visitasAntes),
    variacaoContactos: variacao(contactos, contactosAntes),
    porDia: Array.from({ length: dias }, (_, i) => {
      const dia = somarDias(inicio, i);
      return { dia, visitas: somar(atuais, (linha) => linha.dia === dia && eVisita(linha)) };
    }),
    contactosPorTipo: Object.entries(CONTACTOS)
      .map(([tipo, nome]) => ({ tipo, nome, total: somar(atuais, (linha) => linha.tipo === tipo) }))
      .filter((item) => item.total)
      .sort((a, b) => b.total - a.total),
    origens: Object.entries(ORIGENS)
      .map(([chave, nome]) => ({ chave, nome, total: somar(atuais, (linha) => linha.tipo === `de:${chave}`) }))
      .filter((item) => item.total)
      .sort((a, b) => b.total - a.total),
    leituras: textos
      .map((texto) => ({ slug: texto.slug, titulo: texto.titulo, total: somar(atuais, (linha) => linha.tipo === `texto:${texto.slug}`) }))
      .filter((item) => item.total)
      .sort((a, b) => b.total - a.total),
    colegas: somar(atuais, (linha) => linha.tipo === 'rede'),
  };
}
