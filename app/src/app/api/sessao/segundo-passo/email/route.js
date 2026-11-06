import { codigoPorEmailDisponivel, emailEscondido, enviarCodigoDoPainel } from '@/lib/acesso/doisPassos';
import { meioCaminho } from '@/lib/acesso/sessao';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';

// O código por email no segundo passo do painel (a reserva, lib/acesso/doisPassos.js): só depois da palavra-passe
// certa, e no máximo 3 por quarto de hora
export async function POST(pedido) {
  if (!(await meioCaminho())) return Response.json({ ok: false, erro: 'Passou o tempo. Escreve outra vez a palavra-passe.' }, { status: 401 });
  const espera = excedeLimite('codigo-painel', pedido, 3, 15 * 60);
  if (espera) return demasiadosPedidos(espera);
  if (!codigoPorEmailDisponivel()) return Response.json({ ok: false, erro: 'O código por email não está ligado (falta o ADMIN_EMAIL ou o envio de emails).' }, { status: 503 });
  try {
    await enviarCodigoDoPainel();
  } catch {
    return Response.json({ ok: false, erro: 'O email não saiu. Tenta outra vez, ou usa um código de recuperação.' }, { status: 502 });
  }
  return Response.json({ ok: true, para: emailEscondido() });
}
