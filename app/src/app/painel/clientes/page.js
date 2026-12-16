import Form from 'next/form';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/entrar/BotaoSair';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import MenuPainel from '@/componentes/painel/MenuPainel';
import { lerDeTodos, listarClientes, notasPorCliente, pagamentosPorCliente } from '@/lib/base/bd';
import { dataPorExtenso, profissoes } from '@/lib/sites/modelo';
import { FILTROS_DE_CLIENTES } from '@/lib/numeros/painel';
import { ultimosContactos } from '@/lib/numeros/estatisticas';
import { estadoDoPagamento } from '@/lib/pagamentos/pagamentos';
import { eAdmin } from '@/lib/acesso/sessao';
import { NOMES_DAS_ETAPAS, etapaDoPedido } from '@/lib/pagamentos/etapas';

export const metadata = { title: 'Clientes · Consultório Aberto', robots: { index: false } };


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

// Sem acentos nem maiúsculas, para a pesquisa: "Conceição" encontra-se com "conceicao"
const normal = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const comFiltros = (filtros) => {
  const pesquisa = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor)).toString();
  return pesquisa ? `/painel/clientes?${pesquisa}` : '/painel/clientes';
};

// Os clientes: a pesquisa, os filtros (lib/numeros/painel.js, os mesmos que o Início conta) e a lista
export default async function Clientes({ searchParams }) {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const { q = '', ver = '' } = await searchParams;
  const filtro = FILTROS_DE_CLIENTES.find((opcao) => opcao.valor === ver) ?? FILTROS_DE_CLIENTES[0];
  const clientes = listarClientes();
  const lista = profissoes();
  const porRever = clientes.filter((cliente) => cliente.estado === 'por_rever').length;
  const pagamentos = pagamentosPorCliente();
  const estados = new Map(clientes.map((cliente) => [cliente.id, estadoDoPagamento(cliente, pagamentos.get(cliente.id) ?? [])]));
  const aRenovar = [...estados.values()].filter((estado) => estado?.estado === 'renova').length;
  const emAtraso = [...estados.values()].filter((estado) => estado?.estado === 'atraso').length;
  const google = lerDeTodos('google');
  const fundadores = lerDeTodos('fundador');
  const contactos = ultimosContactos();
  const contexto = (cliente) => ({ pagamento: estados.get(cliente.id), google: google.get(cliente.id), contactos: contactos.get(cliente.id) });
  const avisoPagamentos = [aRenovar && `${contar(aRenovar, 'renovação', 'renovações')} nos próximos 30 dias`, emAtraso && `${contar(emAtraso, 'pagamento', 'pagamentos')} em atraso`]
    .filter(Boolean)
    .join(' e ');

  // Pesquisa pelo nome, cidade, email, telefone, endereço, domínio ou pelas tuas notas
  const notas = notasPorCliente();
  const procura = normal(q).trim();
  const encontrado = (cliente) =>
    !procura ||
    normal([cliente.dados.nome, cliente.dados.cidade, cliente.dados.email, cliente.dados.telefone, cliente.slug, cliente.dados.dominio, notas.get(cliente.id)].join(' ')).includes(procura);
  const visiveis = clientes.filter((cliente) => filtro.passa(cliente, contexto(cliente)) && encontrado(cliente));

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <MenuPainel atual="clientes" />
      <main className="contentor">
        <h1 className="titulo-pagina">Clientes</h1>
        <p className="intro">
          {porRever === 0 ? 'Não há pedidos por rever.' : porRever === 1 ? 'Há 1 pedido por rever.' : `Há ${porRever} pedidos por rever.`}
          {avisoPagamentos && ` ${avisoPagamentos.charAt(0).toUpperCase()}${avisoPagamentos.slice(1)}.`}
        </p>
        {clientes.length > 0 && (
          <>
            <Form className="painel-procura" action="/painel/clientes" role="search">
              <div className="campo">
                <label htmlFor="procurar-cliente">Procurar</label>
                <input id="procurar-cliente" name="q" type="search" defaultValue={q} placeholder="Nome, cidade, email, telefone ou nota" />
              </div>
              {filtro.valor && <input type="hidden" name="ver" value={filtro.valor} />}
              <button className="botao botao--contorno botao--pequeno" type="submit">
                Procurar
              </button>
            </Form>
            <nav className="diretorio__filtro" aria-label="Mostrar">
              {FILTROS_DE_CLIENTES.map((opcao) => (
                <Link
                  key={opcao.valor}
                  className="ficha ficha--pequena"
                  href={comFiltros({ q, ver: opcao.valor })}
                  aria-current={filtro.valor === opcao.valor ? 'page' : undefined}
                >
                  {opcao.nome} ({clientes.filter((cliente) => opcao.passa(cliente, contexto(cliente))).length})
                </Link>
              ))}
            </nav>
          </>
        )}
        {clientes.length === 0 ? (
          <p>Ainda não há clientes.</p>
        ) : visiveis.length === 0 ? (
          <p className="nota-app painel-vazio">
            Nenhum cliente encontrado. <Link href="/painel/clientes">Ver todos</Link>
          </p>
        ) : (
          <ul className="lista-clientes">
            {visiveis.map((cliente) => (
              <li key={cliente.id}>
                <Link className="cartao-cliente" href={`/painel/${cliente.id}`}>
                  <span className="cartao-cliente__nome">{cliente.dados.nome}</span>
                  {fundadores.get(cliente.id) && <span className="cartao-cliente__fundador">Fundador</span>}
                  {cliente.dados.piloto === 'sim' && <span className="cartao-cliente__fundador">Piloto</span>}
                  <span className={`estado estado--${etapaDoPedido(cliente)}`}>{NOMES_DAS_ETAPAS[etapaDoPedido(cliente)] ?? cliente.estado}</span>
                  <span className="cartao-cliente__info">
                    {cliente.dados.titulo} · {lista[cliente.dados.profissao]?.nome ?? cliente.dados.profissao} · Pedido a{' '}
                    {dataPorExtenso(cliente.criadoEm)}
                  </span>
                  {estados.get(cliente.id) && (
                    <span className={`cartao-cliente__pagamento estado-pagamento estado-pagamento--${estados.get(cliente.id).estado}`}>
                      {PAGAMENTO_CURTO[estados.get(cliente.id).estado](estados.get(cliente.id))}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
