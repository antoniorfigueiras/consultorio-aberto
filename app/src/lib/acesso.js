// O acesso à app «O meu consultório»: os links de entrada, os aparelhos e o aviso de um aparelho novo.
//
// Os links: o do painel vale 7 dias e uma vez; o pedido por email vale meia hora e uma vez; o de «Enviar para
// aprovação» vale até ao envio seguinte (lib/aprovacao.js). Abrir um link mostra a página «Entrar» (/meu/entrar/
// confirmar): só o toque em «Entrar» (um POST, em /api/meu/entrar) o gasta. Assim, o WhatsApp, o Gmail ou o Outlook,
// que abrem os links para os pré-visualizar ou verificar, não o gastam antes de o profissional lhe tocar.
//
// Os aparelhos: cada aparelho onde se entra fica com um cookie próprio (ca_aparelho). Quando entra um aparelho novo e
// já havia outro, o profissional recebe um aviso (notificação e email), com a forma de terminar as outras sessões.
import { createHash, randomBytes } from 'node:crypto';
import {
  aparelhosDoCliente,
  apagarLinkDeEmail,
  clientePorLinkDeAprovacao,
  clientePorLinkDeEmail,
  guardarAparelho,
  linkDoPainel,
  marcarLinkDoPainelUsado,
} from './bd';
import { emailConfigurado, enviarEmail } from './email';
import { escapar } from './modelo';
import { notificarCliente } from './notificacoes';
import { hashToken } from './sessao';

export const VALIDADE_DO_LINK_DO_PAINEL = 7 * 24 * 60 * 60_000;
export const COOKIE_APARELHO = 'ca_aparelho';
export const DURACAO_APARELHO = 2 * 365 * 24 * 60 * 60;

const resumo = (texto) => createHash('sha256').update(String(texto)).digest('hex');

/** O link de entrada deste código: { cliente, tipo: 'painel' | 'email' | 'aprovacao', hash }, ou null se não serve */
export function linkDeEntrada(token) {
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(String(token ?? ''))) return null;
  const hash = hashToken(token);
  const painel = linkDoPainel(hash);
  if (painel?.cliente && !painel.usadoEm && Date.now() - Date.parse(painel.criadoEm ?? 0) < VALIDADE_DO_LINK_DO_PAINEL) {
    return { cliente: painel.cliente, tipo: 'painel', hash };
  }
  const doEmail = clientePorLinkDeEmail(hash);
  if (doEmail) return { cliente: doEmail, tipo: 'email', hash };
  const deAprovacao = clientePorLinkDeAprovacao(hash);
  if (deAprovacao) return { cliente: deAprovacao, tipo: 'aprovacao', hash };
  return null;
}

/** Depois de entrar: o link do painel e o do email já não servem outra vez */
export function gastarLink({ tipo, cliente, hash }) {
  if (tipo === 'painel') marcarLinkDoPainelUsado(cliente.id);
  if (tipo === 'email') apagarLinkDeEmail(hash);
}

/** «iPhone · Safari», «Android · Chrome», «Windows · Edge»: para a lista de aparelhos e para o aviso */
export function descricaoDoAparelho(userAgent = '') {
  const ua = String(userAgent);
  const sistema = /iPhone/.test(ua)
    ? 'iPhone'
    : /iPad/.test(ua)
      ? 'iPad'
      : /Android/.test(ua)
        ? 'Android'
        : /Windows/.test(ua)
          ? 'Windows'
          : /Macintosh|Mac OS X/.test(ua)
            ? 'Mac'
            : /Linux/.test(ua)
              ? 'Linux'
              : 'Aparelho';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /SamsungBrowser/.test(ua)
      ? 'Samsung Internet'
      : /Firefox|FxiOS/.test(ua)
        ? 'Firefox'
        : /Chrome|CriOS/.test(ua)
          ? 'Chrome'
          : /Safari/.test(ua)
            ? 'Safari'
            : '';
  return browser ? `${sistema} · ${browser}` : sistema;
}

/**
 * Regista a entrada neste aparelho. chave: o cookie ca_aparelho que o aparelho já tinha (ou nada). Devolve a chave a
 * guardar no aparelho, a descrição e se é preciso avisar (um aparelho novo, quando já havia outro).
 */
export function registarAparelho(clienteId, chave, userAgent) {
  const chaveFinal = /^[A-Za-z0-9_-]{20,100}$/.test(String(chave ?? '')) ? chave : randomBytes(24).toString('base64url');
  const hash = resumo(chaveFinal);
  const conhecidos = aparelhosDoCliente(clienteId);
  const descricao = descricaoDoAparelho(userAgent);
  guardarAparelho(clienteId, hash, descricao);
  return { chave: chaveFinal, descricao, avisar: conhecidos.length > 0 && !conhecidos.some((aparelho) => aparelho.chaveHash === hash) };
}

export const resumoDoAparelho = resumo;

/** O aviso de um aparelho novo: uma notificação na app e um email (se o envio de emails estiver ligado) */
export async function avisarAparelhoNovo(cliente, descricao) {
  const quando = new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' }).format(new Date());
  const texto = `${descricao}, a ${quando}. Se não foste tu, abre a app e toca em «Terminar sessão nos outros aparelhos».`;
  await notificarCliente(cliente.id, { titulo: 'Entrou um aparelho novo na tua app', texto, url: '/meu/#t-seguranca', tag: 'aparelho-novo' });
  const email = String(cliente.dados.email ?? '').trim();
  if (!emailConfigurado() || !email) return;
  const primeiroNome = cliente.dados.nome.trim().split(/\s+/)[0];
  const paragrafos = [
    `Olá, ${primeiroNome}!`,
    `Entrou um aparelho novo na tua app O meu consultório: ${descricao}, a ${quando}.`,
    'Se foste tu, não precisas de fazer nada.',
    'Se não foste tu, abre a app e toca em «Terminar sessão nos outros aparelhos», na parte «Segurança». Se não conseguires entrar, responde a este email.',
    'Consultório Aberto',
  ];
  await enviarEmail({
    para: email,
    assunto: 'Entrou um aparelho novo na tua app O meu consultório',
    texto: paragrafos.join('\n\n'),
    html: paragrafos.map((paragrafo) => `<p>${escapar(paragrafo)}</p>`).join('\n'),
  }).catch((erro) => console.error(`O aviso do aparelho novo não foi enviado: ${erro.message}`));
}
