import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { marcaDoToken, obterCliente } from './bd';

export const COOKIE_SESSAO = 'ca_sessao';
export const DURACAO_SESSAO = 7 * 24 * 60 * 60;
export const COOKIE_CLIENTE = 'ca_cliente';
export const DURACAO_CLIENTE = 180 * 24 * 60 * 60;

function segredo() {
  const valor = process.env.SESSAO_SEGREDO;
  if (!valor || valor.length < 32) throw new Error('Falta SESSAO_SEGREDO no .env.local (pelo menos 32 caracteres).');
  return valor;
}

const assinar = (texto) => createHmac('sha256', segredo()).update(texto).digest('base64url');

// Compara sem revelar pelo tempo de resposta quantos caracteres estão certos
function iguais(a, b) {
  const ha = createHash('sha256').update(String(a)).digest();
  const hb = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(ha, hb);
}

export function palavraPasseCerta(tentativa) {
  const certa = process.env.ADMIN_PALAVRA_PASSE;
  if (!certa) throw new Error('Falta ADMIN_PALAVRA_PASSE no .env.local.');
  return iguais(tentativa ?? '', certa);
}

export function criarToken() {
  const expira = Math.floor(Date.now() / 1000) + DURACAO_SESSAO;
  const conteudo = `admin.${expira}`;
  return `${conteudo}.${assinar(conteudo)}`;
}

export function tokenValido(token) {
  const partes = String(token ?? '').split('.');
  if (partes.length !== 3) return false;
  const [quem, expira, assinatura] = partes;
  if (quem !== 'admin' || Number(expira) < Date.now() / 1000) return false;
  return iguais(assinatura, assinar(`${quem}.${expira}`));
}

export async function eAdmin() {
  const lista = await cookies();
  return tokenValido(lista.get(COOKIE_SESSAO)?.value);
}

// ---------- Sessão do cliente na app "O meu consultório" ----------

export const hashToken = (token) => createHash('sha256').update(String(token)).digest('hex');

// A sessão leva o início do hash do link: quando se cria um link novo, as sessões do link antigo deixam de valer
export function criarTokenCliente(id) {
  const expira = Math.floor(Date.now() / 1000) + DURACAO_CLIENTE;
  const conteudo = `cliente.${Number(id)}.${expira}.${marcaDoToken(id)}`;
  return `${conteudo}.${assinar(conteudo)}`;
}

export async function clienteDaSessao() {
  const lista = await cookies();
  const partes = String(lista.get(COOKIE_CLIENTE)?.value ?? '').split('.');
  if (partes.length !== 5) return null;
  const [quem, id, expira, marca, assinatura] = partes;
  if (quem !== 'cliente' || Number(expira) < Date.now() / 1000) return null;
  if (!iguais(assinatura, assinar(`${quem}.${id}.${expira}.${marca}`))) return null;
  // Quem entrou por um link pedido por email sem nunca ter recebido um link do painel não tem marca ("null")
  if (marca !== String(marcaDoToken(id))) return null;
  return obterCliente(id);
}

export const naoAutorizado = () =>Response.json({ ok: false, erro: 'Sessão terminada. Entra outra vez.' }, { status: 401 });
