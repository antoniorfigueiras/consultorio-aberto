import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import AssistentePedido from '@/componentes/AssistentePedido';
import ScriptOrigem from '@/componentes/ScriptOrigem';
import { quemConvida, valorDoConvite } from '@/lib/convites';
import { preLancamento } from '@/lib/lancamento';
import { origemPrincipal } from '@/lib/origens';

export const metadata = { title: 'O teu site · Consultório Aberto' };

// Com ?convite=<código>, o assistente diz quem convidou e o pedido fica ligado a essa pessoa (lib/convites.js).
// Antes de abrir (lib/lancamento.js), está fechado: leva à lista de lançamento, com a mesma origem.
export default async function Comecar({ searchParams }) {
  const { de, convite } = await searchParams;
  if (preLancamento()) redirect(`/${de ? `?de=${encodeURIComponent(String(de))}` : ''}#lista`);
  const convidou = quemConvida(convite);
  const codigo = convidou ? String(convite) : '';
  const origem = origemPrincipal({ de, convite: codigo, referer: (await headers()).get('referer') });
  return (
    <>
      <AssistentePedido origem={origem} convite={convidou ? { codigo, nome: convidou.dados.nome, desconto: valorDoConvite() } : null} />
      <ScriptOrigem pagina="comecar" de={origem} convite={codigo} />
    </>
  );
}
