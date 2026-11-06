// O painel com dois passos: depois da palavra-passe, uma chave de acesso (a impressão digital, o rosto ou o PIN do
// telemóvel ou do computador), o código de uma app autenticadora (Google Authenticator, Microsoft Authenticator) ou um
// código de recuperação. Ativa-se em Definições; enquanto nada estiver ativo, o painel entra só com a palavra-passe.
//
// Em emergência (sem o telemóvel e sem os códigos de recuperação), CONSULTORIO_SEM_DOIS_PASSOS=sim no .env.local do
// servidor desliga o segundo passo até se tirar.
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from '@simplewebauthn/server';
import { descricaoDoAparelho } from './acesso';
import { dominioDasChaves } from './passkeys';
import { chaveDoPainelPorCredencial, chaveDoPainelUsada, chavesDoPainel, definicaoDoPainel, guardarChaveDoPainel, guardarDefinicaoDoPainel } from '../base/bd';
import { urlPublico } from '../base/caminhos';
import { emailConfigurado, enviarEmail } from '../base/email';
import { emailComMarca } from '../base/emailHtml';

const resumo = (texto) => createHash('sha256').update(String(texto)).digest('hex');
const iguais = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const desligadoEmEmergencia = () => process.env.CONSULTORIO_SEM_DOIS_PASSOS === 'sim';

/**
 * O que está ativo: { chaves: n, app: bool, recuperacao: quantos códigos sobram, email: se o código por email pode ir,
 * ativos: bool }. O código por email é só a reserva: os dois passos ativam-se com uma chave ou com a app.
 */
export function estadoDosDoisPassos() {
  const chaves = chavesDoPainel().length;
  const app = Boolean(definicaoDoPainel('totp')?.segredo);
  const recuperacao = (definicaoDoPainel('recuperacao') ?? []).length;
  return { chaves, app, recuperacao, email: codigoPorEmailDisponivel(), ativos: !desligadoEmEmergencia() && (chaves > 0 || app) };
}

// ---------- A app autenticadora (TOTP, RFC 6238: 6 algarismos, a cada 30 segundos, com SHA-1) ----------

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const paraBase32 = (bytes) => {
  let bits = '';
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0');
  return bits.match(/.{1,5}/g).map((grupo) => BASE32[parseInt(grupo.padEnd(5, '0'), 2)]).join('');
};
const deBase32 = (texto) => {
  const bits = [...texto.replace(/=+$/, '').toUpperCase()].map((letra) => BASE32.indexOf(letra).toString(2).padStart(5, '0')).join('');
  return Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
};

export function codigoDaApp(segredo, passo) {
  const contador = Buffer.alloc(8);
  contador.writeBigUInt64BE(BigInt(passo));
  const hmac = createHmac('sha1', deBase32(segredo)).update(contador).digest();
  const inicio = hmac[hmac.length - 1] & 0xf;
  return String((hmac.readUInt32BE(inicio) & 0x7fffffff) % 1_000_000).padStart(6, '0');
}

const passoAgora = () => Math.floor(Date.now() / 30_000);

// O passo do código (um antes e um depois, para o relógio do telemóvel), ou null. Um passo já usado não serve outra vez.
function passoDoCodigo(segredo, codigo, ultimo = -1) {
  const limpo = String(codigo ?? '').replace(/\D/g, '');
  if (limpo.length !== 6) return null;
  for (const passo of [passoAgora() - 1, passoAgora(), passoAgora() + 1]) {
    if (passo > ultimo && iguais(codigoDaApp(segredo, passo), limpo)) return passo;
  }
  return null;
}

/** Começa a ligar a app: um segredo novo, à espera do primeiro código. Devolve o segredo e o endereço para o QR. */
export function comecarApp() {
  const segredo = paraBase32(randomBytes(20));
  guardarDefinicaoDoPainel('totp_pendente', { segredo, criadoEm: new Date().toISOString() });
  const etiqueta = encodeURIComponent('Consultório Aberto:Painel');
  return { segredo, endereco: `otpauth://totp/${etiqueta}?secret=${segredo}&issuer=${encodeURIComponent('Consultório Aberto')}&digits=6&period=30` };
}

/** Confirma a app com o primeiro código. Devolve true se ficou ligada. */
export function confirmarApp(codigo) {
  const pendente = definicaoDoPainel('totp_pendente');
  const passo = pendente ? passoDoCodigo(pendente.segredo, codigo) : null;
  if (passo === null) return false;
  guardarDefinicaoDoPainel('totp', { segredo: pendente.segredo, ativadaEm: new Date().toISOString(), ultimo: passo });
  guardarDefinicaoDoPainel('totp_pendente', null);
  return true;
}

export const desligarApp = () => guardarDefinicaoDoPainel('totp', null);

/** O segundo passo com o código da app. Devolve true se está certo (e gasta-o). */
export function entrarComCodigoDaApp(codigo) {
  const app = definicaoDoPainel('totp');
  const passo = app ? passoDoCodigo(app.segredo, codigo, app.ultimo ?? -1) : null;
  if (passo === null) return false;
  guardarDefinicaoDoPainel('totp', { ...app, ultimo: passo });
  return true;
}

// ---------- Os códigos de recuperação: 10, cada um serve uma vez ----------

const formatar = (bytes) => paraBase32(bytes).toLowerCase().slice(0, 8).replace(/(.{4})(.{4})/, '$1-$2');
const normalizar = (codigo) => String(codigo ?? '').toLowerCase().replace(/[^a-z2-7]/g, '');

/** Gera 10 códigos novos (os antigos deixam de servir). Devolve-os: só se mostram esta vez. */
export function novosCodigosDeRecuperacao() {
  const codigos = Array.from({ length: 10 }, () => formatar(randomBytes(5)));
  guardarDefinicaoDoPainel('recuperacao', codigos.map((codigo) => resumo(normalizar(codigo))));
  return codigos;
}

/** O segundo passo com um código de recuperação. Devolve true se está certo (e gasta-o). */
export function entrarComCodigoDeRecuperacao(codigo) {
  const guardados = definicaoDoPainel('recuperacao') ?? [];
  const procurado = resumo(normalizar(codigo));
  if (normalizar(codigo).length !== 8 || !guardados.some((guardado) => iguais(guardado, procurado))) return false;
  guardarDefinicaoDoPainel('recuperacao', guardados.filter((guardado) => guardado !== procurado));
  return true;
}

// ---------- O código por email (a reserva, para nunca ficares de fora) ----------
// Vai para o email do projeto (ADMIN_EMAIL no .env.local), nunca para um email pessoal. Vale 10 minutos e, depois de 5
// tentativas erradas, deixa de servir. Mais fraco do que a chave ou a app (quem tivesse a palavra-passe e o email
// entrava): por isso a conta de email do projeto deve ter, ela própria, a verificação em dois passos.

export const emailDoPainel = () => String(process.env.ADMIN_EMAIL ?? '').trim();
export const codigoPorEmailDisponivel = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailDoPainel()) && emailConfigurado();

// «co••••@gmail.com», para o ecrã dizer para onde foi sem o mostrar inteiro
export const emailEscondido = () => emailDoPainel().replace(/^(.{2})[^@]*(@.*)$/, '$1••••$2');

export async function enviarCodigoDoPainel() {
  const codigo = String(randomInt(0, 1_000_000)).padStart(6, '0');
  guardarDefinicaoDoPainel('codigo_email', { hash: resumo(`painel:${codigo}`), expira: Date.now() + 10 * 60_000, tentativas: 0 });
  const legivel = `${codigo.slice(0, 3)} ${codigo.slice(3)}`;
  await enviarEmail({
    para: emailDoPainel(),
    assunto: 'O teu código para entrar no painel do Consultório Aberto',
    texto: `O teu código para entrar no painel:\n\n${legivel}\n\nVale 10 minutos. Se não foste tu, alguém sabe a palavra-passe do painel: muda-a no .env.local do servidor.`,
    html: emailComMarca({
      assunto: 'O teu código para entrar no painel do Consultório Aberto',
      origem: urlPublico(),
      blocos: [
        'O teu código para entrar no painel:',
        { codigo: legivel },
        { nota: 'Vale 10 minutos. Se não foste tu, alguém sabe a palavra-passe do painel: muda-a no .env.local do servidor.' },
      ],
    }),
  });
}

/** O segundo passo com o código do email. Devolve true se está certo (e gasta-o). */
export function entrarComCodigoDoEmail(codigo) {
  const guardado = definicaoDoPainel('codigo_email');
  const limpo = String(codigo ?? '').replace(/\D/g, '');
  if (!guardado || guardado.expira < Date.now() || guardado.tentativas >= 5 || limpo.length !== 6) return false;
  if (!iguais(resumo(`painel:${limpo}`), guardado.hash)) {
    guardarDefinicaoDoPainel('codigo_email', { ...guardado, tentativas: guardado.tentativas + 1 });
    return false;
  }
  guardarDefinicaoDoPainel('codigo_email', null);
  return true;
}

// ---------- As chaves de acesso do painel ----------

export async function opcoesDeChaveDoPainel() {
  const { rpID } = await dominioDasChaves();
  return generateRegistrationOptions({
    rpName: 'Consultório Aberto · Painel',
    rpID,
    userName: 'painel',
    userDisplayName: 'Painel do Consultório Aberto',
    userID: new TextEncoder().encode('painel'),
    attestationType: 'none',
    excludeCredentials: chavesDoPainel().map((chave) => ({ id: chave.credencial, transports: chave.transportes })),
    authenticatorSelection: { residentKey: 'preferred', userVerification: 'required' },
  });
}

export async function guardarChaveDoPainelVerificada(resposta, desafio, userAgent) {
  const { rpID, origem } = await dominioDasChaves();
  try {
    const verificacao = await verifyRegistrationResponse({ response: resposta, expectedChallenge: desafio, expectedOrigin: origem, expectedRPID: rpID, requireUserVerification: true });
    if (!verificacao.verified) return false;
    const { credential } = verificacao.registrationInfo;
    guardarChaveDoPainel({
      credencial: credential.id,
      chavePublica: Buffer.from(credential.publicKey).toString('base64url'),
      contador: credential.counter,
      transportes: credential.transports ?? resposta.response?.transports ?? [],
      descricao: descricaoDoAparelho(userAgent),
    });
    return true;
  } catch {
    return false;
  }
}

export async function opcoesDoSegundoPasso() {
  const { rpID } = await dominioDasChaves();
  return generateAuthenticationOptions({ rpID, userVerification: 'required', allowCredentials: chavesDoPainel().map((chave) => ({ id: chave.credencial, transports: chave.transportes })) });
}

/** O segundo passo com uma chave de acesso do painel. Devolve true se a assinatura está certa. */
export async function entrarComChaveDoPainel(resposta, desafio) {
  const chave = chaveDoPainelPorCredencial(resposta?.id);
  if (!chave) return false;
  const { rpID, origem } = await dominioDasChaves();
  try {
    const verificacao = await verifyAuthenticationResponse({
      response: resposta,
      expectedChallenge: desafio,
      expectedOrigin: origem,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: { id: chave.credencial, publicKey: Buffer.from(chave.chavePublica, 'base64url'), counter: chave.contador, transports: chave.transportes },
    });
    if (!verificacao.verified) return false;
    chaveDoPainelUsada(chave.id, verificacao.authenticationInfo.newCounter);
    return true;
  } catch {
    return false;
  }
}
