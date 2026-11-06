import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { marcaDoToken, obterCliente } from '../base/bd';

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

// ---------- O meio caminho do painel com dois passos (lib/acesso/doisPassos.js) ----------
// Depois da palavra-passe certa, e só para o segundo passo: vale 5 minutos e não abre o painel.

export const COOKIE_MEIO = 'ca_meio';
export const DURACAO_MEIO = 5 * 60;

export function criarTokenMeio() {
  const expira = Math.floor(Date.now() / 1000) + DURACAO_MEIO;
  const conteudo = `meio.${expira}`;
  return `${conteudo}.${assinar(conteudo)}`;
}

export async function meioCaminho() {
  const partes = String((await cookies()).get(COOKIE_MEIO)?.value ?? '').split('.');
  if (partes.length !== 3) return false;
  const [quem, expira, assinatura] = partes;
  if (quem !== 'meio' || Number(expira) < Date.now() / 1000) return false;
  return iguais(assinatura, assinar(`${quem}.${expira}`));
}

// ---------- Sessão do cliente na app "O meu consultório" ----------

export const hashToken = (token) => createHash('sha256').update(String(token)).digest('hex');

// A sessão leva a versão das sessões do cliente (bd.js, marcaDoToken): quando muda, as sessões abertas deixam de valer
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
  if (marca !== String(marcaDoToken(id))) return null;
  return obterCliente(id);
}

export const naoAutorizado = () =>Response.json({ ok: false, erro: 'Sessão terminada. Entra outra vez.' }, { status: 401 });
