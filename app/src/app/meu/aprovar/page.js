import { redirect } from 'next/navigation';
import AprovarSite from '@/componentes/AprovarSite';
import { MAXIMO_TEXTO_DAS_ALTERACOES, SECCOES_DAS_ALTERACOES, faltaLegal, listaDoQueFalta, versaoDoSite } from '@/lib/aprovacao';
import { cobrancasDoCliente, pagamentosDoCliente } from '@/lib/bd';
import { cobrancaParaOBrowser } from '@/lib/cobrancas';
import { eupagoLigado, telemovelPortugues } from '@/lib/eupago';
import { fundadorDoCliente, precosDoCliente } from '@/lib/fundadores';
import { configPrincipal, linkDeMensagem } from '@/lib/modelo';
import { clienteDaSessao } from '@/lib/sessao';

export const metadata = { title: 'Aprovar o site · O meu consultório' };

// A página de aprovação (lib/aprovacao.js): o site antes de publicado, só para o cliente, com "Aprovar" e "Pedir
// alterações". Chega-se a ela pelo link de "Enviar para aprovação" (no painel) ou pelo aviso no topo da app.
export default async function Aprovar() {
  const cliente = await clienteDaSessao();
  if (!cliente) redirect('/meu/');
  if (cliente.estado !== 'por_rever') redirect('/meu/');

  const { dados } = cliente;
  const config = configPrincipal();
  const clinica = dados.tipo === 'clinica';
  const aprovacao = dados.aprovacao;
  const quemEscreve = clinica ? `Olá! Escrevo em nome de ${dados.nome}.` : `Olá, sou ${dados.nome}.`;
  const precos = precosDoCliente(fundadorDoCliente(cliente.id), cliente);
  // A entrada pela app (lib/cobrancas.js): a referência por pagar, se já houver, e o pagamento, se já chegou (por
  // aqui ou registado no painel)
  const cobrancas = cobrancasDoCliente(cliente.id);
  const pagaPorAqui = cobrancas.find((cobranca) => cobranca.tipo === 'entrada' && cobranca.estado === 'paga');
  const entradaPaga = pagamentosDoCliente(cliente.id).find((pagamento) => pagamento.tipo === 'entrada');
  const pagoEm = pagaPorAqui?.pagoEm ?? (entradaPaga ? `${entradaPaga.dia}T12:00:00Z` : '');
  const online =
    eupagoLigado() || pagoEm
      ? {
          referencia: cobrancaParaOBrowser(cobrancas.findLast((cobranca) => cobranca.metodo === 'multibanco' && cobranca.estado === 'pendente')) ?? null,
          pagoEm,
          telemovel: telemovelPortugues(dados.whatsapp || dados.telefone),
        }
      : null;

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/meu/">
          ← Voltar
        </a>
        {aprovacao?.estado ? (
          <AprovarSite
            inicial={{ estado: aprovacao.estado, aprovadoEm: aprovacao.aprovadoEm ?? '', ultimaAlteracao: aprovacao.alteracoes?.at(-1) ?? null }}
            versao={versaoDoSite(cliente)}
            nome={clinica ? '' : dados.nome.trim().split(/\s+/)[0]}
            clinica={clinica}
            falta={listaDoQueFalta(faltaLegal(dados))}
            precos={dados.piloto === 'sim' ? null : precos}
            pagamento={{ iban: config.iban ?? '', titular: config.titularIban || config.responsavel || '', mbway: config.mbway ?? '' }}
            online={online}
            seccoes={SECCOES_DAS_ALTERACOES}
            maximo={MAXIMO_TEXTO_DAS_ALTERACOES}
            linkAjuda={linkDeMensagem(config, `${quemEscreve} Sobre o ${clinica ? 'nosso' : 'meu'} site: `)}
          />
        ) : (
          <>
            <h1 className="titulo-pagina">{clinica ? 'O vosso site está a ser preparado' : 'O teu site está a ser preparado'}</h1>
            <p className="intro">Estamos a rever tudo à mão. Em até 3 dias úteis, enviamos-te o link para o veres e aprovares.</p>
          </>
        )}
      </main>
    </div>
  );
}
