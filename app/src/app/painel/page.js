import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import NotificacoesNoTelemovel from '@/componentes/NotificacoesNoTelemovel';
import PublicarTodos from '@/componentes/PublicarTodos';
import { lerDeTodos, listaDeLancamento, listarClientes, notasPorCliente, pagamentosDesde, pagamentosPorCliente } from '@/lib/bd';
import { urlPublico } from '@/lib/caminhos';
import { estadoDasCopias, horasDesdeAUltimaCopia } from '@/lib/copias';
import { agoraEmLisboa } from '@/lib/disponibilidade';
import { estadoGoogle, temConsultorio } from '@/lib/google';
import { dataDoLancamento, preLancamento } from '@/lib/lancamento';
import { placarDaMeta } from '@/lib/meta';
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

// Sem acentos nem maiúsculas, para a pesquisa: "Conceição" encontra-se com "conceicao"
const normal = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

// Os filtros da lista. "A cobrar": publicados sem pagamentos, a renovar nos próximos 30 dias ou em atraso.
// "Sem Google Maps": publicados com consultório cujo perfil ainda não está pronto.
const FILTROS = [
  { valor: '', nome: 'Todos', passa: () => true },
  { valor: 'por_rever', nome: 'Por rever', passa: (cliente) => cliente.estado === 'por_rever' },
  { valor: 'publicados', nome: 'Publicados', passa: (cliente) => cliente.estado === 'publicado' },
  { valor: 'a_cobrar', nome: 'A cobrar', passa: (_cliente, { pagamento }) => ['sem', 'renova', 'atraso'].includes(pagamento?.estado) },
  {
    valor: 'google',
    nome: 'Sem Google Maps',
    passa: (cliente, { google }) => cliente.estado === 'publicado' && temConsultorio(cliente) && estadoGoogle(google).estado !== 'feito',
  },
];

const comFiltros = (filtros) => {
  const pesquisa = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor)).toString();
  return pesquisa ? `/painel/?${pesquisa}` : '/painel/';
};

export default async function Painel({ searchParams }) {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const { q = '', ver = '' } = await searchParams;
  const filtro = FILTROS.find((opcao) => opcao.valor === ver) ?? FILTROS[0];
  const clientes = listarClientes();
  const lista = profissoes();
  const porRever = clientes.filter((cliente) => cliente.estado === 'por_rever').length;
  const pagamentos = pagamentosPorCliente();
  const estados = new Map(clientes.map((cliente) => [cliente.id, estadoDoPagamento(cliente, pagamentos.get(cliente.id) ?? [])]));
  const aRenovar = [...estados.values()].filter((estado) => estado?.estado === 'renova').length;
  const emAtraso = [...estados.values()].filter((estado) => estado?.estado === 'atraso').length;
  const inscritosConfirmados = listaDeLancamento().filter((inscrito) => inscrito.confirmadoEm).length;
  const google = lerDeTodos('google');
  const fundadores = lerDeTodos('fundador');
  const contexto = (cliente) => ({ pagamento: estados.get(cliente.id), google: google.get(cliente.id) });
  const avisoPagamentos = [aRenovar && `${contar(aRenovar, 'renovação', 'renovações')} nos próximos 30 dias`, emAtraso && `${contar(emAtraso, 'pagamento', 'pagamentos')} em atraso`]
    .filter(Boolean)
    .join(' e ');
  // As cópias de segurança só existem no servidor (URL_PUBLICO definido)
  const copias = urlPublico() ? estadoDasCopias(await horasDesdeAUltimaCopia()) : null;
  // A meta do 1.º ano (lib/meta.js): antes de abrir, a lista; depois, o que se faturou desde a abertura
  const abertura = dataDoLancamento();
  const placar = placarDaMeta({
    aberto: !preLancamento(),
    dataDoLancamento: abertura,
    confirmados: inscritosConfirmados,
    ...(abertura ? pagamentosDesde(abertura) : { centimos: 0, clientes: 0 }),
    hoje: agoraEmLisboa().dia,
  });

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
      <main className="contentor">
        <h1 className="titulo-pagina">Clientes</h1>
        <p className="intro">
          {porRever === 0 ? 'Não há pedidos por rever.' : porRever === 1 ? 'Há 1 pedido por rever.' : `Há ${porRever} pedidos por rever.`}
          {avisoPagamentos && ` ${avisoPagamentos.charAt(0).toUpperCase()}${avisoPagamentos.slice(1)}.`}
        </p>
        <div className="acoes painel-atalhos">
          <a className="botao botao--contorno botao--pequeno" href="/painel/origens">
            De onde vêm os pedidos
          </a>
          <a className="botao botao--contorno botao--pequeno" href="/painel/lancamento">
            Lista de lançamento ({inscritosConfirmados})
          </a>
        </div>
        <section className="grupo placar" aria-labelledby="t-meta">
          <h2 id="t-meta">A meta do 1.º ano: 12.000 €</h2>
          {placar.linhas.map((linha, i) => (
            <p key={i} className={i === placar.linhas.length - 1 && placar.atras ? 'placar__linha placar__linha--atras' : 'placar__linha'}>
              {linha}
            </p>
          ))}
        </section>
        {clientes.length > 0 && (
          <>
            <form className="painel-procura" action="/painel/" role="search">
              <div className="campo">
                <label htmlFor="procurar-cliente">Procurar</label>
                <input id="procurar-cliente" name="q" type="search" defaultValue={q} placeholder="Nome, cidade, email, telefone ou nota" />
              </div>
              {filtro.valor && <input type="hidden" name="ver" value={filtro.valor} />}
              <button className="botao botao--contorno botao--pequeno" type="submit">
                Procurar
              </button>
            </form>
            <nav className="diretorio__filtro" aria-label="Mostrar">
              {FILTROS.map((opcao) => (
                <a
                  key={opcao.valor}
                  className="ficha ficha--pequena"
                  href={comFiltros({ q, ver: opcao.valor })}
                  aria-current={filtro.valor === opcao.valor ? 'page' : undefined}
                >
                  {opcao.nome} ({clientes.filter((cliente) => opcao.passa(cliente, contexto(cliente))).length})
                </a>
              ))}
            </nav>
          </>
        )}
        {clientes.length === 0 ? (
          <p>Ainda não há clientes.</p>
        ) : visiveis.length === 0 ? (
          <p className="nota-app painel-vazio">
            Nenhum cliente encontrado. <a href="/painel/">Ver todos</a>
          </p>
        ) : (
          <ul className="lista-clientes">
            {visiveis.map((cliente) => (
              <li key={cliente.id}>
                <a className="cartao-cliente" href={`/painel/${cliente.id}`}>
                  <span className="cartao-cliente__nome">{cliente.dados.nome}</span>
                  {fundadores.get(cliente.id) && <span className="cartao-cliente__fundador">Fundador</span>}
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
