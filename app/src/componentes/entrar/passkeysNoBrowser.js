'use client';

// As passkeys do lado do telemóvel (lib/acesso/passkeys.js): ativar neste aparelho e entrar. O Face ID, a impressão digital ou
// o PIN são pedidos pelo próprio telemóvel; aqui só passam as opções e a resposta assinada.
import { browserSupportsWebAuthn, startAuthentication, startRegistration } from '@simplewebauthn/browser';

export const temPasskeys = () => typeof window !== 'undefined' && browserSupportsWebAuthn();

// O browser não diz se este aparelho já tem a chave: guarda-se aqui, ao ativar
// (e ao entrar com ela: no iPhone, a app instalada não partilha o que o Safari guarda, mas a chave serve nas duas)
const ATIVADO = 'consultorio-aberto:face-id-ativado';
export function aparelhoAtivado() {
  try {
    return localStorage.getItem(ATIVADO) === 'sim';
  } catch {
    return false;
  }
}
const marcarAtivado = () => {
  try {
    localStorage.setItem(ATIVADO, 'sim');
  } catch {}
};

const pedirJson = async (caminho, corpo) => {
  const resposta = await fetch(caminho, { method: 'POST', headers: { 'content-type': 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined });
  return resposta.json().catch(() => ({ ok: false }));
};

// Quem cancela o pedido do telemóvel (ou demora) não precisa de um erro assustador
const cancelado = (erro) => ['NotAllowedError', 'AbortError'].includes(erro?.name);

/** Ativa neste aparelho. Devolve { ok, passkeys } ou { erro } (com jaAtivado, se o aparelho já tinha a chave) */
export async function ativarPasskey() {
  const { ok, opcoes, erro } = await pedirJson('/api/meu/passkeys/opcoes');
  if (!ok) return { erro: erro ?? 'Não foi possível começar. Tenta outra vez.' };
  let resposta;
  try {
    resposta = await startRegistration({ optionsJSON: opcoes });
  } catch (falha) {
    if (falha?.name === 'InvalidStateError') {
      marcarAtivado();
      return { erro: 'Este aparelho já está ativado.', jaAtivado: true };
    }
    return { erro: cancelado(falha) ? 'Ficou por ativar. Podes tentar quando quiseres.' : 'O telemóvel não deixou ativar. Tenta outra vez.' };
  }
  const resultado = await pedirJson('/api/meu/passkeys', { resposta });
  if (resultado.ok) marcarAtivado();
  return resultado;
}

/** Entra com a chave deste aparelho. Devolve { ok } ou { erro } */
export async function entrarComPasskey() {
  const { ok, opcoes, erro } = await pedirJson('/api/meu/passkeys/entrar/opcoes');
  if (!ok) return { erro: erro ?? 'Não foi possível começar. Tenta outra vez.' };
  let resposta;
  try {
    resposta = await startAuthentication({ optionsJSON: opcoes });
  } catch (falha) {
    return { erro: cancelado(falha) ? 'Não entraste. Se ainda não ativaste neste aparelho, entra com o código do email.' : 'O telemóvel não deixou entrar. Tenta outra vez.' };
  }
  const resultado = await pedirJson('/api/meu/passkeys/entrar', { resposta });
  if (resultado.ok) marcarAtivado();
  return resultado;
}
