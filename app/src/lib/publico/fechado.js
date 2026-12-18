import { readFileSync } from 'node:fs';
import path from 'node:path';

// O site fechado (18/12/2026): até a divulgação começar, as páginas do Consultório Aberto (a principal, os guias, as
// ferramentas, os exemplos, as clínicas e os diretórios) mostram só um ecrã «Em breve» (src/app/em-breve). Quem abre
// /desbloquear fica com um cookie e vê o site todo neste browser; /bloquear tira-o. Os sites dos clientes, a app, o
// painel, a API, os textos legais e as ligações dos emails (confirmar, sair) ficam sempre abertos. Liga-se e desliga-se
// em config.json («fechado»); os testes desligam-no (CONSULTORIO_FECHADO).
export const COOKIE_DESBLOQUEADO = 'ca_desbloqueado';

// As páginas fechadas: estas, e o que estiver dentro das do segundo grupo (/guias/…, /exemplos/…)
const FECHADAS = /^\/(?:$|(?:clinicas|quanto-cobrar|site-em-ordem)\/?$|(?:comecar|consentimento-informado|exemplo|exemplos|guias|psicologos|nutricionistas|fisioterapeutas|terapeutas-da-fala)(?:\/|$))/;
export const paginaFechada = (caminho) => FECHADAS.test(caminho);

// Lido a cada pedido (é um ficheiro pequeno): mudar o config.json abre ou fecha o site sem reiniciar a app
export function siteFechado() {
  const ambiente = process.env.CONSULTORIO_FECHADO;
  if (ambiente) return ambiente === 'sim';
  try {
    return Boolean(JSON.parse(readFileSync(path.join(process.cwd(), 'modelos', 'principal', 'config.json'), 'utf8')).fechado);
  } catch {
    return false;
  }
}
