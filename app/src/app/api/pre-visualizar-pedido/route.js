import { dadosDoAssistente } from '@/lib/assistente';
import { aindaNaoAbrimos, preLancamento } from '@/lib/lancamento';
import { demasiadosPedidos, excedeLimite } from '@/lib/limites';
import { paginasCliente, respostaHtml } from '@/lib/modelo';

// Gera o site com as respostas do assistente, enquanto o psicólogo as vai dando. Não guarda nada.
// Antes de abrir, o /comecar está fechado, e isto também.
export async function POST(pedido) {
  if (preLancamento()) return aindaNaoAbrimos();
  // O assistente pede uma por cada pausa a escrever: 600 em 10 minutos dão para escrever à vontade
  const espera = excedeLimite('pre-visualizar', pedido, 600, 10 * 60);
  if (espera) return demasiadosPedidos(espera);

  const bruto = await pedido.text();
  if (bruto.length > 20000) return new Response('Pedido demasiado grande', { status: 413 });

  let corpo;
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return new Response('Pedido inválido', { status: 400 });
  }

  const dados = dadosDoAssistente(corpo?.respostas ?? {}, { rascunho: true });
  // A fotografia escolhida ainda só existe no browser: chega como endereço blob: e só serve para ver
  if (/^blob:https?:\/\/[^\s"'<>]+$/.test(String(corpo?.fotografiaPrevia ?? ''))) dados.fotografia = corpo.fotografiaPrevia;

  let html;
  try {
    html = paginasCliente(
      { dados, atualizadoEm: new Date().toISOString() },
      { raizPartilhado: '/recursos/partilhado/', raizModelo: '/recursos/site/', raizFotografia: '', linkInicio: '#', linkPrivacidade: '#', linkContacto: '#', urlRede: '/rede/' },
    ).index;
  } catch {
    return new Response('Não foi possível gerar a pré-visualização', { status: 400 });
  }

  // Dentro do quadro de pré-visualização, as ligações não levam a lado nenhum
  return respostaHtml(html.replace('<head>', '<head>\n<base target="_blank">'));
}
