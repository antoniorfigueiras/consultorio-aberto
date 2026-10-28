import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import NotificacoesNoTelemovel from '@/componentes/NotificacoesNoTelemovel';
import PublicarTodos from '@/componentes/PublicarTodos';
import { listarClientes, pagamentosPorCliente } from '@/lib/bd';
import { urlPublico } from '@/lib/caminhos';
import { estadoDasCopias, horasDesdeAUltimaCopia } from '@/lib/copias';
import { dataPorExtenso, profissoes } from '@/lib/modelo';
import { chavePublica } from '@/lib/notificacoes';
import { estadoDoPagamento } from '@/lib/pagamentos';
import { eAdmin } from '@/lib/sessao';

export const metadata = { title: 'Painel · Consultório Aberto', robots: { index: false } };

const NOMES_ESTADO = { por_rever: 'Por rever', publicado: 'Publicado', exemplo: 'Exemplo' };

// "12 nov. 2026" (o Intl em português dá "12/11/2026" com o mês curto)
const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const dataCurta = (dia) => `${Number(dia.slice(8))} ${MESES[Number(dia.slice(5, 7)) - 1]} ${dia.slice(0, 4)}`;

// O pagamento de cada cliente publicado, em poucas palavras, para a lista
const PAGAMENTO_CURTO = {
  sem: () => 'Sem pagamentos registados',
  pago: (estado) => `Pago até ${dataCurta(estado.ate)}`,
  renova: (estado) => `Renova a ${dataCurta(estado.ate)}`,
  atraso: (estado) => `Em atraso desde ${dataCurta(estado.ate)}`,
};

const contar = (numero, um, varios) => `${numero} ${numero === 1 ? um : varios}`;

export default async function Painel() {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const clientes = listarClientes();
  const lista = profissoes();
  const porRever = clientes.filter((cliente) => cliente.estado === 'por_rever').length;
  const pagamentos = pagamentosPorCliente();
  const estados = new Map(clientes.map((cliente) => [cliente.id, estadoDoPagamento(cliente, pagamentos.get(cliente.id) ?? [])]));
  const aRenovar = [...estados.values()].filter((estado) => estado?.estado === 'renova').length;
  const emAtraso = [...estados.values()].filter((estado) => estado?.estado === 'atraso').length;
  const avisoPagamentos = [aRenovar && `${contar(aRenovar, 'renovação', 'renovações')} nos próximos 30 dias`, emAtraso && `${contar(emAtraso, 'pagamento', 'pagamentos')} em atraso`]
    .filter(Boolean)
    .join(' e ');
  // As cópias de segurança só existem no servidor (URL_PUBLICO definido)
  const copias = urlPublico() ? estadoDasCopias(await horasDesdeAUltimaCopia()) : null;

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <main className="contentor">
        <h1 className="titulo-pagina">Clientes</h1>
        <p className="intro">
          {porRever === 0 ? 'Não há pedidos por rever.' : porRever === 1 ? 'Há 1 pedido por rever.' : `Há ${porRever} pedidos por rever.`}
          {avisoPagamentos && ` ${avisoPagamentos.charAt(0).toUpperCase()}${avisoPagamentos.slice(1)}.`}
        </p>
        {clientes.length === 0 ? (
          <p>Ainda não há clientes.</p>
        ) : (
          <ul className="lista-clientes">
            {clientes.map((cliente) => (
              <li key={cliente.id}>
                <a className="cartao-cliente" href={`/painel/${cliente.id}`}>
                  <span className="cartao-cliente__nome">{cliente.dados.nome}</span>
                  <span className={`estado estado--${cliente.estado}`}>{NOMES_ESTADO[cliente.estado] ?? cliente.estado}</span>
                  <span className="cartao-cliente__info">
                    {cliente.dados.titulo} · {lista[cliente.dados.profissao]?.nome ?? cliente.dados.profissao} · Pedido a{' '}
                    {dataPorExtenso(cliente.criadoEm)}
                  </span>
                  {estados.get(cliente.id) && (
                    <span className={`cartao-cliente__pagamento estado-pagamento estado-pagamento--${estados.get(cliente.id).estado}`}>
                      {PAGAMENTO_CURTO[estados.get(cliente.id).estado](estados.get(cliente.id))}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
        <NotificacoesNoTelemovel chavePublica={chavePublica()} app="painel" />
        {clientes.some((cliente) => cliente.estado === 'publicado') && <PublicarTodos />}
        {copias && (
          <section className="grupo" aria-labelledby="t-copias">
            <h2 id="t-copias">Cópias de segurança</h2>
            <p className={copias.atrasada ? 'aviso aviso--erro' : 'campo__ajuda'}>{copias.texto}</p>
          </section>
        )}
      </main>
    </>
  );
}
