import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import AprovacaoCliente from '@/componentes/AprovacaoCliente';
import AspetoDoSite from '@/componentes/AspetoDoSite';
import CancelarCliente from '@/componentes/CancelarCliente';
import DominioCliente from '@/componentes/DominioCliente';
import ConvitesCliente from '@/componentes/ConvitesCliente';
import EditorCliente from '@/componentes/EditorCliente';
import EstatisticasSite from '@/componentes/EstatisticasSite';
import FundadorCliente from '@/componentes/FundadorCliente';
import MenuPainel from '@/componentes/MenuPainel';
import GoogleMapsCliente from '@/componentes/GoogleMapsCliente';
import NotasCliente from '@/componentes/NotasCliente';
import PagamentosCliente from '@/componentes/PagamentosCliente';
import { SECCOES_DAS_ALTERACOES, versaoDoSite } from '@/lib/aprovacao';
import { ocupadasParaOBrowser } from '@/lib/aspetoDoSite';
import { emailConfigurado } from '@/lib/email';
import { textosParaOEditor } from '@/lib/textosDoSite';
import { notasDoCliente, obterCliente, origensDosClientes, pagamentosDoCliente } from '@/lib/bd';
import { nomeDaOrigem } from '@/lib/campanhas';
import { convitesDoCliente } from '@/lib/convites';
import { estadoDoDominio } from '@/lib/dominioLivre';
import { resumoEstatisticas } from '@/lib/estatisticas';
import { MAXIMO_FRASE, fundadorDoCliente, precoBase, precosDoCliente } from '@/lib/fundadores';
import { ESTADOS_GOOGLE, dadosParaOGoogle, emailParaOGoogle, googleDoCliente, temConsultorio } from '@/lib/google';
import { listaDePecas } from '@/lib/imprimir';
import { clienteComIdentidade, configPrincipal, numeroInternacional, profissoes } from '@/lib/modelo';
import { estadoDoPagamento, euros } from '@/lib/pagamentos';
import { eAdmin } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

export const metadata = { title: 'Cliente · Consultório Aberto', robots: { index: false } };

export default async function PaginaCliente({ params }) {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const { id } = await params;
  const cliente = obterCliente(id);
  if (!cliente) notFound();

  // As profissões escondidas não se escolhem, a não ser que o cliente já tenha uma
  const opcoes = Object.entries(profissoes())
    .filter(([valor, profissao]) => !profissao.oculta || valor === cliente.dados.profissao)
    .map(([valor, profissao]) => ({ valor, nome: profissao.nome }));
  const exemplo = cliente.estado === 'exemplo';
  const { profissionaisIncluidos, anuidadeProfissionalExtra } = configPrincipal();
  const precosDasClinicas = { profissionaisIncluidos, anuidadeExtra: anuidadeProfissionalExtra };
  const pagamentos = pagamentosDoCliente(cliente.id);
  // O preço normal deste cliente (individual, de lançamento ou de clínica), antes do combinado com um fundador
  const { entrada: preco, anuidade } = precoBase(cliente.dados);
  const fundador = exemplo ? null : fundadorDoCliente(cliente.id);
  const primeiroNome = cliente.dados.nome.split(/\s+/)[0];
  const numeroWhatsapp = numeroInternacional(cliente.dados.whatsapp || cliente.dados.telefone || '');
  // O preço dele (o combinado, se for fundador), com o desconto dos convites na próxima anuidade
  const precos = precosDoCliente(fundador, cliente);
  const convites = exemplo ? null : convitesDoCliente(cliente, precos.anuidade);
  const origem = origensDosClientes().get(cliente.id)?.origem;
  // O domínio tratado por nós: por registar, pergunta-se ao registo se continua livre; e os dados do titular para copiar
  const dominioPorNos = cliente.dados.dominioPorNos ?? null;
  const estadoNoRegisto = dominioPorNos?.estado === 'pedido' ? await estadoDoDominio(dominioPorNos.dominio) : '';
  const titular = [
    ['titular', cliente.dados.tipo === 'clinica' ? 'Titular (a empresa)' : 'Titular', cliente.dados.entidade || cliente.dados.nome],
    ['nif', 'NIF', cliente.dados.nif || 'Falta: pede-o ao cliente (o .pt exige-o)'],
    ['morada', 'Morada', cliente.dados.morada || cliente.dados.moradaProfissional || 'Falta: pede-a ao cliente'],
    ['email', 'Email', cliente.dados.email ?? ''],
    ['telefone', 'Telefone', cliente.dados.telefone ?? ''],
  ]
    .filter(([, , valor]) => valor)
    .map(([chave, nome, valor]) => ({ chave, nome, valor }));

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <MenuPainel atual="clientes" />
      <main className="contentor contentor--estreito">
        <Link className="voltar" href="/painel/clientes">
          ← Clientes
        </Link>
        <h1 className="titulo-pagina">{cliente.dados.nome}</h1>
        {cliente.estado === 'publicado' && (
          <EstatisticasSite resumo={resumoEstatisticas(cliente.id, { textos: cliente.dados.textos ?? [] })} titulo="O site nos últimos 30 dias" />
        )}
        {/* A aprovação do site pelo cliente, antes de pagar e de publicar (lib/aprovacao.js) */}
        {cliente.estado === 'por_rever' && (
          <AprovacaoCliente
            key={`aprovacao-${cliente.atualizadoEm}`}
            cliente={{ id: cliente.id, estado: cliente.estado, dados: { nome: cliente.dados.nome, aprovacao: cliente.dados.aprovacao ?? null } }}
            versao={versaoDoSite(cliente)}
            entradaPaga={(() => {
              const dia = pagamentos.find((pagamento) => pagamento.tipo === 'entrada')?.dia;
              return dia ? dia.split('-').reverse().join('/') : '';
            })()}
            seccoes={SECCOES_DAS_ALTERACOES}
            whatsapp={numeroWhatsapp}
            email={emailConfigurado() && Boolean(cliente.dados.email)}
          />
        )}
        {dominioPorNos && !exemplo && (
          <DominioCliente
            clienteId={cliente.id}
            pedido={dominioPorNos}
            estadoNoRegisto={estadoNoRegisto}
            titular={titular}
            precoDominio={configPrincipal().precoDominio}
            publicado={cliente.estado === 'publicado'}
          />
        )}
        {!exemplo && (
          <AspetoDoSite
            key={cliente.id}
            // O aspeto que o site tem: o guardado ou, num site de antes da migração, o que ela lhe dá (lib/modelo.js)
            inicial={clienteComIdentidade(cliente).dados.identidade}
            anteriores={cliente.dados.identidadesAnteriores ?? []}
            nome={cliente.dados.nome}
            semente={cliente.slug}
            api={`/api/clientes/${cliente.id}/aspeto`}
            formulario="editor-cliente"
            // Numa clínica, o "retrato" da abertura são as caras da equipa
            imagens={{
              retrato: cliente.dados.tipo === 'clinica' ? (cliente.dados.equipa ?? []).some((membro) => membro.fotografia) : Boolean(cliente.dados.fotografia),
              sala: (cliente.dados.galeria ?? []).length > 0,
            }}
            clinica={cliente.dados.tipo === 'clinica'}
            publicado={cliente.estado === 'publicado'}
            // Para avisar quando o aspeto se confunde com outro site da cidade (com os nomes, aqui no painel)
            cidade={cliente.dados.cidade ?? ''}
            ocupadas={ocupadasParaOBrowser(cliente.dados.cidade ?? '', cliente.id, { comNomes: true })}
          />
        )}
        <EditorCliente cliente={cliente} profissoes={opcoes} precos={precosDasClinicas} textos={textosParaOEditor(cliente.dados)} />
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
                clinica={cliente.dados.tipo === 'clinica'}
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
            <ConvitesCliente origem={origem ? nomeDaOrigem(origem) : 'sem origem registada'} resumo={convites} />
            <PagamentosCliente
              clienteId={cliente.id}
              primeiroNome={primeiroNome}
              clinica={cliente.dados.tipo === 'clinica'}
              numeroWhatsapp={numeroWhatsapp}
              inicial={{ pagamentos, estado: estadoDoPagamento(cliente, pagamentos) }}
              valores={{ entrada: precos.entrada, anuidade: convites.anuidadeComDesconto, dominio: configPrincipal().precoDominio }}
              descontoTexto={convites.descontoCentimos > 0 ? `A anuidade sugerida já tem o desconto dos convites (${euros(convites.descontoCentimos)}).` : ''}
            />
            <CancelarCliente clienteId={cliente.id} nome={cliente.dados.nome} slug={cliente.slug} />
          </>
        )}
      </main>
    </>
  );
}
