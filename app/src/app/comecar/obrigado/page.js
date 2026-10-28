import { redirect } from 'next/navigation';
import Cabecalho from '@/componentes/Cabecalho';
import { preLancamento } from '@/lib/lancamento';
import { configPrincipal, linkWhatsapp } from '@/lib/modelo';

export const metadata = { title: 'Recebemos os teus dados · Consultório Aberto' };

// Lê o número de WhatsApp de modelos/principal/config.json a cada pedido
export const dynamic = 'force-dynamic';

export default function Obrigado() {
  // Antes de abrir, não há pedidos: leva à lista de lançamento
  if (preLancamento()) redirect('/#lista');
  const config = configPrincipal();
  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Recebemos os teus dados</h1>
        <p className="intro">Vamos rever tudo e, em 48 horas, enviamos-te o site para aprovares.</p>
        <p className="intro">Nessa altura podes juntar o teu percurso, a tua abordagem e o horário.</p>
        <div className="acoes">
          <a className="botao botao--tinta" href="/">
            Voltar ao início
          </a>
          <a className="botao botao--contorno" href={linkWhatsapp(config.whatsapp, 'Olá, acabei de enviar os dados para o meu site.')}>
            Enviar mensagem
          </a>
        </div>
      </main>
    </>
  );
}
