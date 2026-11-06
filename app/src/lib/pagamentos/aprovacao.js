// A aprovação do site pelo cliente, antes de pagar e de publicar ("Vês o site pronto antes de pagar"). No painel, "Enviar para
// aprovação" guarda a versão do site e manda ao cliente o link da app, que abre /meu/aprovar: o site, só para ele, com
// "Aprovar" e "Pedir alterações". Tudo fica em dados.aprovacao:
//   { estado: 'enviado' | 'alteracoes' | 'aprovado', versao, enviadoEm, envios, alteracoes: [{ em, seccoes, texto }],
//     aprovadoEm, aprovadaVersao }
// O link de cada envio guarda-se à parte (lib/base/bd.js, definirLinkDeAprovacao).
// A versão é uma impressão digital do que o site mostra: um site que mudou depois de o cliente o abrir não se aprova
// sem ele ver a versão nova. As etapas estão em lib/pagamentos/etapas.js (também no browser).
import { createHash } from 'node:crypto';

export const SECCOES_DAS_ALTERACOES = [
  { valor: 'textos', nome: 'Os textos' },
  { valor: 'fotografias', nome: 'As fotografias' },
  { valor: 'aspeto', nome: 'O aspeto (o desenho e as cores)' },
  { valor: 'dados', nome: 'Os contactos e os preços' },
  { valor: 'outra', nome: 'Outra coisa' },
];
export const MAXIMO_TEXTO_DAS_ALTERACOES = 600;
// Os pedidos de alterações guardados (os últimos), para o painel
const ALTERACOES_GUARDADAS = 10;

// O que não muda o site: a própria aprovação e o que só serve ao painel
const FORA_DA_VERSAO = ['aprovacao', 'termosAceites', 'identidadesAnteriores', 'vagasAtualizadoEm'];

/** A impressão digital do que o site mostra (os dados, sem os que não mudam o site) */
export function versaoDoSite(cliente) {
  const dados = Object.fromEntries(Object.entries(cliente.dados ?? {}).filter(([chave]) => !FORA_DA_VERSAO.includes(chave)));
  return createHash('sha1').update(JSON.stringify(dados)).digest('hex').slice(0, 16);
}

/**
 * O que a lei obriga a mostrar no site e falta (ver pesquisa/06-revisao-juridica.md): o registo na ERS, o NIF e a morada
 * onde o profissional está estabelecido. [{ chave, texto, artigo }]
 */
export function faltaLegal(dados = {}) {
  return [
    !dados.ers && { chave: 'ers', texto: 'o registo na ERS', artigo: 'o' },
    !dados.nif && { chave: 'nif', texto: 'o NIF', artigo: 'o' },
    !dados.morada && !dados.moradaProfissional && { chave: 'morada', texto: 'a morada profissional', artigo: 'a' },
  ].filter(Boolean);
}

/** "o registo na ERS, o NIF e a morada profissional" */
export const listaDoQueFalta = (falta) => {
  const textos = falta.map((item) => item.texto);
  return textos.length > 1 ? `${textos.slice(0, -1).join(', ')} e ${textos.at(-1)}` : (textos[0] ?? '');
};

/** A aprovação depois de "Enviar para aprovação" (no painel): a versão de agora, à espera do cliente */
export function aprovacaoEnviada(cliente, agora = new Date().toISOString()) {
  const anterior = cliente.dados.aprovacao ?? {};
  return { ...anterior, estado: 'enviado', versao: versaoDoSite(cliente), enviadoEm: agora, envios: (anterior.envios ?? 0) + 1, alteracoes: anterior.alteracoes ?? [] };
}

// Só se aprova ou se pedem alterações a um site enviado e ainda não publicado
const podeResponder = (cliente) => cliente.estado === 'por_rever' && ['enviado', 'alteracoes', 'aprovado'].includes(cliente.dados.aprovacao?.estado);

/**
 * O cliente aprova: a versão que viu tem de ser a de agora, os dados que a lei pede têm de estar no site, e confirma os
 * dados e as fotografias. Devolve { aprovacao } ou { erro, estado } (o estado HTTP).
 */
export function aprovar(cliente, { versao, confirmo } = {}, agora = new Date().toISOString()) {
  if (!podeResponder(cliente)) return { erro: 'O teu site ainda não está pronto para aprovares.', estado: 409 };
  if (cliente.dados.aprovacao.estado === 'aprovado') return { erro: 'Já aprovaste o teu site.', estado: 409 };
  if (versao !== versaoDoSite(cliente)) return { erro: 'O site mudou entretanto. Vê a versão nova antes de aprovares.', estado: 409, mudou: true };
  const falta = faltaLegal(cliente.dados);
  if (falta.length) return { erro: `Ainda falta ${listaDoQueFalta(falta)} no site, que a lei pede. Envia-nos e tratamos disso.`, estado: 400 };
  if (confirmo !== true) return { erro: 'Confirma que os dados estão certos e que podes usar as fotografias.', estado: 400 };
  return { aprovacao: { ...cliente.dados.aprovacao, estado: 'aprovado', aprovadoEm: agora, aprovadaVersao: versao } };
}

/** O cliente pede alterações: as secções (das de SECCOES_DAS_ALTERACOES) e o que quer mudar. Devolve { aprovacao } ou { erro, estado }. */
export function pedirAlteracoes(cliente, { seccoes = [], texto = '' } = {}, agora = new Date().toISOString()) {
  if (!podeResponder(cliente)) return { erro: 'O teu site ainda não está pronto para aprovares.', estado: 409 };
  if (cliente.dados.aprovacao.estado === 'aprovado') return { erro: 'Já aprovaste o teu site. Para mudar alguma coisa, envia-nos mensagem.', estado: 409 };
  const escolhidas = SECCOES_DAS_ALTERACOES.map((seccao) => seccao.valor).filter((valor) => Array.isArray(seccoes) && seccoes.includes(valor));
  const escrito = String(texto ?? '').replace(/\r\n/g, '\n').trim();
  if (!escolhidas.length && !escrito) return { erro: 'Diz-nos o que queres mudar.', estado: 400 };
  if (escrito.length > MAXIMO_TEXTO_DAS_ALTERACOES) return { erro: `Escreve até ${MAXIMO_TEXTO_DAS_ALTERACOES} caracteres.`, estado: 400 };
  const alteracoes = [...(cliente.dados.aprovacao.alteracoes ?? []), { em: agora, seccoes: escolhidas, texto: escrito }].slice(-ALTERACOES_GUARDADAS);
  return { aprovacao: { ...cliente.dados.aprovacao, estado: 'alteracoes', alteracoes } };
}
