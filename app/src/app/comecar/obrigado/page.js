import { redirect } from 'next/navigation';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import { preLancamento } from '@/lib/publico/lancamento';
import { configPrincipal, linkDeMensagem } from '@/lib/sites/modelo';
import { precoDoPiloto } from '@/lib/publico/piloto';

export const metadata = { title: 'Recebemos os teus dados · Consultório Aberto' };

// Lê o número de WhatsApp de modelos/principal/config.json a cada pedido
export const dynamic = 'force-dynamic';

export default async function Obrigado({ searchParams }) {
  // Antes de abrir, só há os pedidos do piloto (lib/publico/piloto.js): os outros vão para a lista de lançamento
  const piloto = (await searchParams).piloto === '1';
  if (preLancamento() && !piloto) redirect('/#lista');
  const config = configPrincipal();
  const preco = precoDoPiloto();
  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Recebemos os teus dados</h1>
        <p className="intro">
          {piloto
            ? `Obrigado por entrares no piloto! Vamos rever tudo e, em até 3 dias úteis, enviamos-te o site para aprovares. Só pagas depois de o aprovares, a preço de fundador: ${preco.entrada} € de entrada, já com o primeiro ano, e ${preco.anuidade} € por ano.`
            : 'Vamos rever tudo e, em até 3 dias úteis, enviamos-te o site para aprovares.'}
        </p>
        <p className="intro">Nessa altura podes juntar o teu percurso, a tua abordagem e o horário.</p>
        <div className="acoes">
          <a className="botao botao--tinta" href="/">
            Voltar ao início
          </a>
          <a className="botao botao--contorno" href={linkDeMensagem(config, 'Olá, acabei de enviar os dados para o meu site.')}>
            Enviar mensagem
          </a>
        </div>
      </main>
    </>
  );
}
