// Muda alguma coisa na app "O meu consultório" (PATCH /api/meu). Devolve sempre { ok, erro?, ...estado }.
// sair: ao fechar a app, o pedido segue mesmo com a página a fechar (keepalive)
export async function pedirMeu(mudanca, { sair = false } = {}) {
  try {
    const resposta = await fetch('/api/meu', {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(mudanca),
      keepalive: sair,
    });
    if (resposta.status === 401) return { ok: false, erro: 'A tua sessão terminou. Abre outra vez o link que te enviámos.' };
    return await resposta.json();
  } catch {
    return { ok: false, erro: 'Sem ligação. Tenta outra vez.' };
  }
}
