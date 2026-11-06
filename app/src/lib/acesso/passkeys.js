// As passkeys (chaves de acesso): entrar na app com o Face ID, a impressão digital ou o PIN do telemóvel.
//
// Na app, «Ativar» faz o telemóvel criar um par de chaves só para o nosso domínio: a privada fica no telemóvel (no
// porta-chaves do iCloud ou no gestor da Google, que as passa aos outros aparelhos da mesma conta), e nós guardamos a
// pública. Para entrar, o telemóvel assina um desafio nosso depois do Face ID; a cara e o dedo nunca saem dele. Uma
// chave só funciona no nosso domínio, por isso um site falso não a consegue usar.
//
// A criptografia é da @simplewebauthn/server. O desafio de cada pedido fica em memória 5 minutos e serve uma vez.
import { randomBytes } from 'node:crypto';
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from '@simplewebauthn/server';
import { descricaoDoAparelho } from './acesso';
import { guardarPasskey, obterCliente, passkeyPorCredencial, passkeysDoCliente, passkeyUsada } from '../base/bd';
import { urlPublico } from '../base/caminhos';
import { origemDoPedido } from '../base/vistas';

export const COOKIE_DESAFIO = 'ca_desafio';
const DURACAO_DESAFIO = 5 * 60_000;
const desafios = (globalThis.__desafiosPasskeys ??= new Map());

/** O domínio e a origem das chaves: os do URL_PUBLICO (consultorioaberto.pt) ou, em desenvolvimento, os do pedido */
export async function dominioDasChaves() {
  const url = new URL(urlPublico() || (await origemDoPedido()));
  return { rpID: url.hostname, origem: url.origin };
}

/** Guarda o desafio (e para quem é) e devolve a chave dele, para o cookie */
export function guardarDesafio(desafio, clienteId = null) {
  const agora = Date.now();
  for (const [chave, guardado] of desafios) if (guardado.expira < agora) desafios.delete(chave);
  const chave = randomBytes(18).toString('base64url');
  desafios.set(chave, { desafio, clienteId, expira: agora + DURACAO_DESAFIO });
  return chave;
}

/** Tira o desafio (serve uma vez), ou null se não existe ou já passou */
export function tirarDesafio(chave) {
  const guardado = desafios.get(String(chave ?? ''));
  desafios.delete(String(chave ?? ''));
  return guardado && guardado.expira > Date.now() ? guardado : null;
}

/** As opções para criar uma chave neste aparelho (o cliente já tem sessão) */
export async function opcoesDeRegisto(cliente) {
  const { rpID } = await dominioDasChaves();
  return generateRegistrationOptions({
    rpName: 'Consultório Aberto',
    rpID,
    userName: String(cliente.dados.email || cliente.slug || `cliente-${cliente.id}`),
    userDisplayName: cliente.dados.nome,
    userID: new TextEncoder().encode(`cliente-${cliente.id}`),
    attestationType: 'none',
    excludeCredentials: passkeysDoCliente(cliente.id).map((chave) => ({ id: chave.credencial, transports: chave.transportes })),
    // A chave guarda quem é (para entrar sem escrever nada) e pede sempre o Face ID, o dedo ou o PIN
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  });
}

/** Verifica a chave criada pelo telemóvel e guarda-a. Devolve { ok } ou { erro } */
export async function confirmarRegisto(cliente, resposta, desafio, userAgent) {
  const { rpID, origem } = await dominioDasChaves();
  let verificacao;
  try {
    verificacao = await verifyRegistrationResponse({ response: resposta, expectedChallenge: desafio, expectedOrigin: origem, expectedRPID: rpID, requireUserVerification: true });
  } catch {
    return { erro: 'Não foi possível ativar. Tenta outra vez.' };
  }
  if (!verificacao.verified) return { erro: 'Não foi possível ativar. Tenta outra vez.' };
  const { credential } = verificacao.registrationInfo;
  if (passkeyPorCredencial(credential.id)) return { erro: 'Este aparelho já está ativado.' };
  guardarPasskey(cliente.id, {
    credencial: credential.id,
    chavePublica: Buffer.from(credential.publicKey).toString('base64url'),
    contador: credential.counter,
    transportes: credential.transports ?? resposta.response?.transports ?? [],
    descricao: descricaoDoAparelho(userAgent),
  });
  return { ok: true };
}

/** As opções para entrar: sem dizer quem é (o telemóvel mostra as chaves que tem para o nosso domínio) */
export async function opcoesDeEntrada() {
  const { rpID } = await dominioDasChaves();
  return generateAuthenticationOptions({ rpID, userVerification: 'required' });
}

/** Verifica a assinatura do telemóvel. Devolve o cliente, ou null */
export async function confirmarEntrada(resposta, desafio) {
  const chave = passkeyPorCredencial(resposta?.id);
  if (!chave) return null;
  const { rpID, origem } = await dominioDasChaves();
  let verificacao;
  try {
    verificacao = await verifyAuthenticationResponse({
      response: resposta,
      expectedChallenge: desafio,
      expectedOrigin: origem,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: { id: chave.credencial, publicKey: Buffer.from(chave.chavePublica, 'base64url'), counter: chave.contador, transports: chave.transportes },
    });
  } catch {
    return null;
  }
  if (!verificacao.verified) return null;
  passkeyUsada(chave.id, verificacao.authenticationInfo.newCounter);
  return obterCliente(chave.clienteId);
}
