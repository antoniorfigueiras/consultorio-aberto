import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import BotaoSair from '@/componentes/entrar/BotaoSair';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import AbasDoPedido from '@/componentes/painel/AbasDoPedido';
import { textosDeSempre } from '@/app/meu/site/dadosDoEditor';
import AprovacaoCliente from '@/componentes/painel/AprovacaoCliente';
import AspetoDoSite from '@/componentes/editar/AspetoDoSite';
import CancelarCliente from '@/componentes/painel/CancelarCliente';
import DominioCliente from '@/componentes/painel/DominioCliente';
import ConvitesCliente from '@/componentes/painel/ConvitesCliente';
import EditorCliente from '@/componentes/painel/EditorCliente';
import EstatisticasSite from '@/componentes/painel/EstatisticasSite';
import FundadorCliente from '@/componentes/painel/FundadorCliente';
import MenuPainel from '@/componentes/painel/MenuPainel';
import GoogleMapsCliente from '@/componentes/painel/GoogleMapsCliente';
import NotasCliente from '@/componentes/painel/NotasCliente';
import PagamentosCliente from '@/componentes/painel/PagamentosCliente';
import { SECCOES_DAS_ALTERACOES, versaoDoSite } from '@/lib/pagamentos/aprovacao';
import { ocupadasParaOBrowser } from '@/lib/sites/aspetoDoSite';
import { comFamiliaQueServe } from '@/lib/sites/identidade/index.js';
import { profissoesDe } from '@/lib/sites/identidade/propostas';
import { emailConfigurado } from '@/lib/base/email';
import { textosParaOEditor } from '@/lib/textos/textosDoSite';
import { notasDoCliente, obterCliente, origensDosClientes, pagamentosDoCliente } from '@/lib/base/bd';
import { nomeDaOrigem } from '@/lib/numeros/campanhas';
import { convitesDoCliente } from '@/lib/publico/convites';
import { estadoDoDominio } from '@/lib/presenca/dominioLivre';
import { resumoEstatisticas } from '@/lib/numeros/estatisticas';
import { MAXIMO_FRASE, fundadorDoCliente, precoBase, precosDoCliente } from '@/lib/pagamentos/fundadores';
import { ESTADOS_GOOGLE, dadosParaOGoogle, emailParaOGoogle, googleDoCliente, temConsultorio } from '@/lib/presenca/google';
import { listaDePecas } from '@/lib/documentos/imprimir';
import { clienteComIdentidade, configPrincipal, numeroInternacional, profissoes } from '@/lib/sites/modelo';
import { estadoDoPagamento, euros } from '@/lib/pagamentos/pagamentos';
import { eAdmin } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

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
  // O preço normal deste cliente (individual, de lançamento ou de clínica), antes do combinado com um fundador; o de
  // lançamento só nas duas primeiras renovações (conta as anuidades já pagas)
  const { entrada: preco, anuidade } = precoBase(cliente.dados, { anuidadesPagas: pagamentos.filter((pagamento) => pagamento.tipo === 'anuidade').length });
  const fundador = exemplo ? null : fundadorDoCliente(cliente.id);
  const primeiroNome = cliente.dados.nome.split(/\s+/)[0];
  const numeroWhatsapp = numeroInternacional(cliente.dados.whatsapp || cliente.dados.telefone || '');
  // O preço dele (o combinado, se for fundador), com o desconto dos convites na próxima anuidade
  const precos = precosDoCliente(fundador, cliente, pagamentos);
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
        {/* Em abas (componentes/painel/AbasDoPedido.js): cada parte diz a sua, em data-painel */}
        <AbasDoPedido>
          {cliente.estado === 'publicado' && (
            <div data-painel="pedido">
              <EstatisticasSite resumo={resumoEstatisticas(cliente.id, { textos: cliente.dados.textos ?? [] })} titulo="O site nos últimos 30 dias" />
            </div>
          )}
          {/* Quem já tem site: o que passar para o novo, antes de o enviar para aprovação */}
          {cliente.dados.siteAtual && cliente.estado === 'por_rever' && (
            <div data-painel="pedido">
              <section className="grupo" aria-labelledby="t-site-atual">
                <h2 id="t-site-atual">Já tem site</h2>
                <p>
                  <a href={`https://${cliente.dados.siteAtual}`} target="_blank" rel="noopener noreferrer">
                    {cliente.dados.siteAtual}
                  </a>
                </p>
                <p>
                  Passa os textos e as fotografias para o site novo e deixa de fora testemunhos e promessas. Se o domínio for do cliente, escreve-o em «Outros» e liga-o só
                  depois da aprovação: até lá, o site antigo fica no ar.
                </p>
              </section>
            </div>
          )}
          {/* A aprovação do site pelo cliente, antes de pagar e de publicar (lib/pagamentos/aprovacao.js) */}
          {cliente.estado === 'por_rever' && (
            <div data-painel="pedido">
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
            </div>
          )}
          {dominioPorNos && !exemplo && (
            <div data-painel="mais">
              <DominioCliente
                clienteId={cliente.id}
                pedido={dominioPorNos}
                estadoNoRegisto={estadoNoRegisto}
                titular={titular}
                precoDominio={configPrincipal().precoDominio}
                publicado={cliente.estado === 'publicado'}
              />
            </div>
          )}
          {!exemplo && (
            <div data-painel="aspeto">
              <AspetoDoSite
                key={cliente.id}
                // O aspeto que o site tem: o guardado ou, num site de antes da migração, o que ela lhe dá (lib/sites/modelo.js);
                // a Sala, num site que deixou de ser de psicologia, é a família que a substitui (identidade/index.js)
                inicial={comFamiliaQueServe(clienteComIdentidade(cliente).dados.identidade, cliente.dados)}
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
                // A Sala só para a psicologia
                profissoes={profissoesDe(cliente.dados)}
              />
            </div>
          )}
          <EditorCliente cliente={cliente} profissoes={opcoes} precos={precosDasClinicas} textos={textosParaOEditor(cliente.dados)} deSempre={textosDeSempre(cliente.dados)} />
          <section className="grupo painel-imprimir" aria-labelledby="t-imprimir" data-painel="mais">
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
              <div data-painel="pedido">
                <NotasCliente clienteId={cliente.id} inicial={notasDoCliente(cliente.id)} />
              </div>
              {temConsultorio(cliente) && (
                <div data-painel="mais">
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
                </div>
              )}
              <div data-painel="mais">
                <FundadorCliente
                  clienteId={cliente.id}
                  inicial={fundador}
                  precosBase={{ preco, anuidade }}
                  publicado={cliente.estado === 'publicado'}
                  maximoFrase={MAXIMO_FRASE}
                />
                <ConvitesCliente origem={origem ? nomeDaOrigem(origem) : 'sem origem registada'} resumo={convites} />
              </div>
              <div data-painel="pedido">
                <PagamentosCliente
                  clienteId={cliente.id}
                  primeiroNome={primeiroNome}
                  clinica={cliente.dados.tipo === 'clinica'}
                  numeroWhatsapp={numeroWhatsapp}
                  inicial={{ pagamentos, estado: estadoDoPagamento(cliente, pagamentos) }}
                  valores={{ entrada: precos.entrada, anuidade: convites.anuidadeComDesconto, dominio: configPrincipal().precoDominio }}
                  descontoTexto={convites.descontoCentimos > 0 ? `A anuidade sugerida já tem o desconto dos convites (${euros(convites.descontoCentimos)}).` : ''}
                />
              </div>
              <div data-painel="mais">
                <CancelarCliente clienteId={cliente.id} nome={cliente.dados.nome} slug={cliente.slug} />
              </div>
            </>
          )}
        </AbasDoPedido>
      </main>
    </>
  );
}
