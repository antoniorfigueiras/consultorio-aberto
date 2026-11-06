import { listarClientes } from '@/lib/base/bd';
import { arrumarDominio, erroDoDominio } from '@/lib/presenca/dominio';
import { estadoDoDominio } from '@/lib/presenca/dominioLivre';
import { demasiadosPedidos, excedeLimite } from '@/lib/base/limites';

// Se um domínio está livre, para o /comecar e a app (lib/presenca/dominioLivre.js). GET ?dominio=joanasilva.pt devolve
// { dominio, estado: 'livre' | 'ocupado' | 'desconhecido' | 'invalido', erro }. Um domínio que já é (ou foi pedido para)
// o site de um cliente conta como ocupado.
export async function GET(pedido) {
  // Cada tecla pergunta (com uma pausa): 60 em 10 minutos chegam para escolher com calma
  const espera = excedeLimite('dominios', pedido, 60, 10 * 60);
  if (espera) return demasiadosPedidos(espera);

  const dominio = arrumarDominio(new URL(pedido.url).searchParams.get('dominio'));
  const erro = erroDoDominio(dominio);
  if (erro) return Response.json({ dominio, estado: 'invalido', erro });
  const deUmCliente = listarClientes().some((cliente) => cliente.dados.dominio === dominio || cliente.dados.dominioPorNos?.dominio === dominio);
  return Response.json({ dominio, estado: deUmCliente ? 'ocupado' : await estadoDoDominio(dominio), erro: '' });
}
