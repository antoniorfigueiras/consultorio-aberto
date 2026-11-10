import { headers } from 'next/headers';
import AssistentePedido from '@/componentes/pedido/AssistentePedido';
import ScriptOrigem from '@/componentes/publico/ScriptOrigem';
import { quemConvida, valorDoConvite } from '@/lib/publico/convites';
import { colegaQueConvida, preLancamento } from '@/lib/publico/lancamento';
import { configPrincipal, profissoesVisiveis } from '@/lib/sites/modelo';
import { origemPrincipal } from '@/lib/numeros/origens';
import { conviteDePilotoLivre, precoDoPiloto } from '@/lib/publico/piloto';

export const metadata = { title: 'O teu site · Consultório Aberto' };

// Com ?convite=<código>, o assistente diz quem convidou e o pedido fica ligado a essa pessoa (lib/publico/convites.js).
// Antes de abrir (lib/publico/lancamento.js), dá para experimentar, mas o último passo inscreve na lista de lançamento em vez de
// enviar o pedido (com o colega da lista que convidou, se vier por ?colega=<código>). Com um convite do piloto
// (?piloto=<código>, lib/publico/piloto.js), envia o pedido mesmo antes de abrir, e diz o preço de fundador.
export default async function Comecar({ searchParams }) {
  const { de, convite, colega, para, piloto } = await searchParams;
  const convidou = quemConvida(convite);
  const codigo = convidou ? String(convite) : '';
  const codigoDoColega = colegaQueConvida(colega) ? String(colega) : '';
  const doPiloto = conviteDePilotoLivre(piloto);
  const origem = origemPrincipal({ de, convite: codigo, colega: codigoDoColega, referer: (await headers()).get('referer') });
  return (
    <>
      <AssistentePedido
        origem={origem}
        convite={convidou ? { codigo, nome: convidou.dados.nome, desconto: valorDoConvite() } : null}
        preLancamento={preLancamento()}
        piloto={doPiloto ? { codigo: doPiloto.codigo, ...precoDoPiloto() } : null}
        pilotoUsado={Boolean(piloto) && !doPiloto && preLancamento()}
        colega={codigoDoColega}
        para={para === 'clinica' ? 'clinica' : ''}
        // Antes de abrir, só para psicólogos (pesquisa/17): o /comecar só tem a psicologia
        profissoes={Object.entries(profissoesVisiveis())
          .filter(([valor]) => !preLancamento() || valor === 'psicologia')
          .map(([valor, { nome, cor }]) => ({ valor, nome, cor }))}
        precoDominio={configPrincipal().precoDominio}
      />
      <ScriptOrigem pagina="comecar" de={origem} convite={codigo} colega={codigoDoColega} />
    </>
  );
}
