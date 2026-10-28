// Limites de pedidos por IP: travam quem tenta adivinhar a palavra-passe ou encher a caixa de pedidos.
// As contagens ficam em memória: chega para um servidor só, e um reinício recomeça do zero.
// Ficam em globalThis porque cada rota pode ter a sua cópia deste módulo.
const contagens = (globalThis.__limitesConsultorio ??= new Map());

// Atrás do Caddy, o IP de quem pede é o último do X-Forwarded-For: o que vier antes pode ter sido inventado.
// Sem proxy (em desenvolvimento), todos os pedidos contam como vindos do mesmo sítio.
export function ipDoPedido(pedido) {
  return pedido.headers.get('x-forwarded-for')?.split(',').at(-1).trim() || 'local';
}

// Conta mais um pedido. Passado o máximo dentro da janela, devolve quantos segundos faltam para ela acabar (senão, 0).
export const excedeLimite = (nome, pedido, maximo, segundos) => excedeLimitePorChave(nome, ipDoPedido(pedido), maximo, segundos);

// O mesmo, contado por outra coisa que não o IP (por exemplo, o email para onde se envia um link)
export function excedeLimitePorChave(nome, chave, maximo, segundos) {
  const agora = Date.now();
  esquecerAntigas(agora);

  const completa = `${nome} ${chave}`;
  let contagem = contagens.get(completa);
  if (!contagem || contagem.fim <= agora) {
    contagem = { pedidos: 0, fim: agora + segundos * 1000 };
    contagens.set(completa, contagem);
  }
  contagem.pedidos++;
  return contagem.pedidos > maximo ? Math.ceil((contagem.fim - agora) / 1000) : 0;
}

export const demasiadosPedidos = (espera) =>
  Response.json(
    { ok: false, erro: 'Demasiadas tentativas seguidas. Espera um pouco e tenta outra vez.' },
    { status: 429, headers: { 'retry-after': String(espera) } },
  );

// No máximo uma vez por minuto, apaga as contagens cuja janela já acabou
function esquecerAntigas(agora) {
  if (agora < (globalThis.__limpezaLimites ?? 0)) return;
  globalThis.__limpezaLimites = agora + 60_000;
  for (const [chave, { fim }] of contagens) {
    if (fim <= agora) contagens.delete(chave);
  }
}
