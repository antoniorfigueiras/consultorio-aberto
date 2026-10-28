import { notFound, redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import CancelarCliente from '@/componentes/CancelarCliente';
import EditorCliente from '@/componentes/EditorCliente';
import EstatisticasSite from '@/componentes/EstatisticasSite';
import FundadorCliente from '@/componentes/FundadorCliente';
import GoogleMapsCliente from '@/componentes/GoogleMapsCliente';
import NotasCliente from '@/componentes/NotasCliente';
import PagamentosCliente from '@/componentes/PagamentosCliente';
import { notasDoCliente, obterCliente, pagamentosDoCliente } from '@/lib/bd';
import { resumoEstatisticas } from '@/lib/estatisticas';
import { MAXIMO_FRASE, fundadorDoCliente, precosDoCliente } from '@/lib/fundadores';
import { ESTADOS_GOOGLE, dadosParaOGoogle, emailParaOGoogle, googleDoCliente, temConsultorio } from '@/lib/google';
import { listaDePecas } from '@/lib/imprimir';
import { configPrincipal, numeroInternacional, profissoes } from '@/lib/modelo';
import { estadoDoPagamento } from '@/lib/pagamentos';
import { eAdmin } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

export const metadata = { title: 'Cliente · Consultório Aberto', robots: { index: false } };

export default async function PaginaCliente({ params }) {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) notFound();

  const opcoes = Object.entries(profissoes()).map(([valor, profissao]) => ({ valor, nome: profissao.nome }));
  const exemplo = cliente.estado === 'exemplo';
  const pagamentos = pagamentosDoCliente(cliente.id);
  const { preco, anuidade } = configPrincipal();
  const fundador = exemplo ? null : fundadorDoCliente(cliente.id);
  const primeiroNome = cliente.dados.nome.split(/\s+/)[0];
  const numeroWhatsapp = numeroInternacional(cliente.dados.whatsapp || cliente.dados.telefone || '');

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/painel/">
          ← Clientes
        </a>
        <h1 className="titulo-pagina">{cliente.dados.nome}</h1>
        {cliente.estado === 'publicado' && (
          <EstatisticasSite resumo={resumoEstatisticas(cliente.id, { textos: cliente.dados.textos ?? [] })} titulo="O site nos últimos 30 dias" />
        )}
        <EditorCliente cliente={cliente} profissoes={opcoes} />
        <section className="grupo painel-imprimir" aria-labelledby="t-imprimir">
          <h2 id="t-imprimir">Para imprimir</h2>
          <p className="campo__ajuda">O que o cliente vê na app, com os dados guardados. Os documentos são modelos: revê-os com um jurista antes de os venderes.</p>
          <ul className="lista-imprimir">
            {listaDePecas().map(({ peca, titulo }) => (
              <li key={peca}>
                <a href={`/meu/imprimir/${peca}?cliente=${cliente.id}`} target="_blank" rel="noopener">
                  {titulo}
                </a>
              </li>
            ))}
          </ul>
        </section>
        {!exemplo && (
          <>
            <NotasCliente clienteId={cliente.id} inicial={notasDoCliente(cliente.id)} />
            {temConsultorio(cliente) && (
              <GoogleMapsCliente
                clienteId={cliente.id}
                inicial={googleDoCliente(cliente.id)}
                estados={ESTADOS_GOOGLE}
                dados={dadosParaOGoogle(cliente, await origemDoPedido())}
                emailGoogle={emailParaOGoogle()}
                primeiroNome={primeiroNome}
                numeroWhatsapp={numeroWhatsapp}
              />
            )}
            <FundadorCliente
              clienteId={cliente.id}
              inicial={fundador}
              precosBase={{ preco, anuidade }}
              publicado={cliente.estado === 'publicado'}
              maximoFrase={MAXIMO_FRASE}
            />
            <PagamentosCliente
              clienteId={cliente.id}
              primeiroNome={primeiroNome}
              numeroWhatsapp={numeroWhatsapp}
              inicial={{ pagamentos, estado: estadoDoPagamento(cliente, pagamentos) }}
              valores={precosDoCliente(fundador)}
            />
            <CancelarCliente clienteId={cliente.id} nome={cliente.dados.nome} slug={cliente.slug} />
          </>
        )}
      </main>
    </>
  );
}
