import { estadoDosDoisPassos } from '@/lib/acesso/doisPassos';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/entrar/BotaoSair';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import Funil from '@/componentes/painel/Funil';
import GraficoColunas from '@/componentes/comuns/GraficoColunas';
import GraficoTendencia from '@/componentes/painel/GraficoTendencia';
import MenuPainel from '@/componentes/painel/MenuPainel';
import MetasDoMes from '@/componentes/painel/MetasDoMes';
import NumeroDoPainel from '@/componentes/painel/NumeroDoPainel';
import Partes from '@/componentes/comuns/Partes';
import { lerDeTodos, listarClientes, pagamentosPorCliente } from '@/lib/base/bd';
import { urlPublico } from '@/lib/base/caminhos';
import { estadoDasCopias, horasDesdeAUltimaCopia } from '@/lib/base/copias';
import { agoraEmLisboa, comMaiuscula, diaPorExtenso, somarDias } from '@/lib/agenda/disponibilidade';
import { dataDoLancamento, preLancamento } from '@/lib/publico/lancamento';
import { ANO_DA_META, LANCAMENTO_PREVISTO, LIMITE_DO_IVA, LIMITE_DO_IVA_IMEDIATO, META, euros } from '@/lib/numeros/meta';
import { mesDe, metasDoMes, nomeDoMes } from '@/lib/numeros/metas';
import { DIAS_SEM_CONTACTOS, ultimosContactos } from '@/lib/numeros/estatisticas';
import { FILTROS_DE_CLIENTES, numerosDaFaturacao, numerosDaLista } from '@/lib/numeros/painel';
import { estadoDoPagamento } from '@/lib/pagamentos/pagamentos';
import { eAdmin } from '@/lib/acesso/sessao';

export const metadata = { title: 'Painel · Consultório Aberto', robots: { index: false } };

const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'mai.', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const numero = (valor) => new Intl.NumberFormat('pt-PT', { useGrouping: 'always' }).format(valor);
const decimal = (valor) => new Intl.NumberFormat('pt-PT', { maximumFractionDigits: valor < 10 ? 1 : 0 }).format(valor);
const percentagem = (parte, todo) => `${new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 1 }).format((parte / todo) * 100)} %`;
const diaCurto = (dia) => `${Number(dia.slice(8))} ${MESES[Number(dia.slice(5, 7)) - 1]}`;
const diaLongo = (dia) => diaPorExtenso(dia, { day: 'numeric', month: 'long' });
const contar = (total, um, varios) => `${numero(total)} ${total === 1 ? um : varios}`;

// Face ao plano: "▲ 12 à frente do plano" ou "▼ 3 804 € atrás do plano", com o tom para a cor
function faceAoPlano(diferenca, valor) {
  if (diferenca >= 0) return { detalhe: `▲ ${valor(diferenca)} à frente do plano`, tom: 'bom' };
  return { detalhe: `▼ ${valor(-diferenca)} atrás do plano`, tom: 'atras' };
}

// Face ao período anterior: "▲ +5 face aos 7 dias anteriores"
function faceAoAnterior(atual, anterior, periodo) {
  if (atual === anterior) return { detalhe: `= igual ${periodo}`, tom: 'neutro' };
  return atual > anterior ? { detalhe: `▲ +${numero(atual - anterior)} face ${periodo}`, tom: 'bom' } : { detalhe: `▼ −${numero(anterior - atual)} face ${periodo}`, tom: 'atras' };
}

// As semanas para o gráfico de colunas: "12 confirmados na semana de 2 de novembro (em curso)"
const semanasParaColunas = (semanas, unidade) =>
  semanas.map((semana) => ({
    chave: semana.inicio,
    nome: `Semana de ${diaLongo(semana.inicio)}${semana.emCurso ? ' (em curso)' : ''}`,
    valor: contar(semana.total, ...unidade),
    texto: `na semana de ${diaLongo(semana.inicio)}${semana.emCurso ? ', que ainda vai a meio' : ''}`,
    total: semana.total,
    emCurso: semana.emCurso,
  }));

// O que pede uma ação tua: os mesmos filtros da lista de clientes, com ligação para eles, e as cópias de segurança
async function paraFazer() {
  const clientes = listarClientes();
  const pagamentos = pagamentosPorCliente();
  const google = lerDeTodos('google');
  const contactos = ultimosContactos();
  const contexto = (cliente) => ({ pagamento: estadoDoPagamento(cliente, pagamentos.get(cliente.id) ?? []), google: google.get(cliente.id), contactos: contactos.get(cliente.id) });
  const quantos = (valor) => clientes.filter((cliente) => FILTROS_DE_CLIENTES.find((filtro) => filtro.valor === valor).passa(cliente, contexto(cliente))).length;
  const itens = [
    { total: quantos('por_rever'), texto: ['pedido por rever', 'pedidos por rever'], ligacao: '/painel/clientes?ver=por_rever' },
    { total: quantos('aprovados'), texto: ['site aprovado por publicar', 'sites aprovados por publicar'], ligacao: '/painel/clientes?ver=aprovados' },
    { total: quantos('a_cobrar'), texto: ['cliente a cobrar', 'clientes a cobrar'], ligacao: '/painel/clientes?ver=a_cobrar' },
    { total: quantos('google'), texto: ['perfil do Google Maps por fazer', 'perfis do Google Maps por fazer'], ligacao: '/painel/clientes?ver=google' },
    { total: quantos('sem_contactos'), texto: [`site sem contactos há ${DIAS_SEM_CONTACTOS} dias`, `sites sem contactos há ${DIAS_SEM_CONTACTOS} dias`], ligacao: '/painel/clientes?ver=sem_contactos' },
  ]
    .filter((item) => item.total > 0)
    .map((item) => ({ texto: contar(item.total, ...item.texto), ligacao: item.ligacao }));
  // A isenção de IVA (artigo 53.º): o faturado no ano civil, perto e depois dos 15.000 € e dos 18.750 € (pesquisa/13)
  const ano = agoraEmLisboa().dia.slice(0, 4);
  const noAno = [...pagamentos.values()].flat().filter((pagamento) => pagamento.dia.startsWith(ano)).reduce((soma, pagamento) => soma + pagamento.valorCentimos, 0) / 100;
  if (noAno > LIMITE_DO_IVA_IMEDIATO) {
    itens.push({ texto: `Passaste os ${euros(LIMITE_DO_IVA_IMEDIATO)} em ${ano}: a isenção de IVA acabou. Comunica-o nas Finanças em 15 dias úteis e passa a cobrar IVA` });
  } else if (noAno > LIMITE_DO_IVA) {
    itens.push({ texto: `Passaste os ${euros(LIMITE_DO_IVA)} em ${ano}: a isenção de IVA dura até 31 de dezembro, e o IVA começa a 1 de janeiro (acima de ${euros(LIMITE_DO_IVA_IMEDIATO)}, começa logo)` });
  } else if (noAno >= LIMITE_DO_IVA * 0.9) {
    itens.push({ texto: `Faltam ${euros(LIMITE_DO_IVA - noAno)} para os ${euros(LIMITE_DO_IVA)} da isenção de IVA, em ${ano}` });
  }
  // As cópias de segurança só existem no servidor (URL_PUBLICO definido)
  const horas = urlPublico() ? await horasDesdeAUltimaCopia() : undefined;
  if (horas !== undefined && estadoDasCopias(horas).atrasada) {
    itens.push({ texto: horas === null ? 'Ainda não há cópias de segurança' : 'A cópia de segurança está atrasada', ligacao: '/painel/definicoes' });
  }
  // No servidor, a entrada com dois passos (lib/acesso/doisPassos.js): sem ela, quem souber a palavra-passe entra
  if (urlPublico() && !estadoDosDoisPassos().ativos) itens.push({ texto: 'Liga a entrada com dois passos no painel', ligacao: '/painel/definicoes' });
  return itens;
}

// Antes de abrir: a lista de lançamento a caminho dos 110 psicólogos (só eles contam, como na meta: lib/numeros/meta.js)
function AntesDeAbrir({ hoje }) {
  const lista = numerosDaLista(hoje);
  const { etapa } = lista;
  const ritmo = lista.ultimos7 / 7;
  // Antes de o plano começar (o arranque discreto, a 14 de dezembro), ainda não há "à frente" nem "atrás"
  const comecou = lista.esperadoHoje > 0;
  const doPlano = comecou
    ? faceAoPlano(lista.confirmados - lista.esperadoHoje, numero)
    : { detalhe: contar(lista.porConfirmar, 'inscrição por confirmar', 'inscrições por confirmar'), tom: 'neutro' };
  const daEtapa = !etapa.falta
    ? { detalhe: '✓ Já lá chegaste', tom: 'bom' }
    : comecou
      ? { detalhe: `${ritmo >= etapa.porDia ? '▲' : '▼'} Faltam ${numero(etapa.falta)}: ~${decimal(etapa.porDia)} por dia (estás a ~${decimal(ritmo)})`, tom: ritmo >= etapa.porDia ? 'bom' : 'atras' }
      : { detalhe: `Faltam ${numero(etapa.falta)}: ~${decimal(etapa.porDia)} por dia a partir de hoje`, tom: 'neutro' };
  const daSemana = faceAoAnterior(lista.ultimos7, lista.anteriores7, 'aos 7 dias anteriores');
  return (
    <>
      <div className="numeros numeros--painel">
        <NumeroDoPainel
          rotulo="Psicólogos confirmados"
          valor={numero(lista.confirmados)}
          de={`de ${META.lista}`}
          progresso={lista.confirmados / META.lista}
          marca={comecou ? lista.esperadoHoje / META.lista : undefined}
          medidor={`${lista.confirmados} de ${META.lista} psicólogos confirmados. O plano contava com ${lista.esperadoHoje} a esta altura.`}
          {...doPlano}
        />
        <NumeroDoPainel
          rotulo="Próxima etapa"
          valor={numero(etapa.confirmados)}
          de={`até ${diaCurto(etapa.ate)}`}
          progresso={lista.confirmados / etapa.confirmados}
          medidor={`${lista.confirmados} de ${etapa.confirmados} confirmados, a meta ${etapa.nome}.`}
          {...daEtapa}
        />
        <NumeroDoPainel rotulo="Confirmados nos últimos 7 dias" valor={numero(lista.ultimos7)} {...daSemana} />
        <NumeroDoPainel
          rotulo="Visitas nos últimos 7 dias"
          valor={numero(lista.visitas7)}
          detalhe={lista.visitas7 ? `${percentagem(lista.ultimos7, lista.visitas7)} confirmaram a inscrição` : 'Ainda sem visitas às páginas'}
        />
      </div>
      {/* Num span, porque a nota é flex: assim o texto e a ligação ficam na mesma linha */}
      <p className="numeros__nota">
        <span>
          Só contam os psicólogos, como a meta. As outras profissões estão na <Link href="/painel/lancamento">Lista de lançamento</Link>.
        </span>
      </p>
      {comecou && (
        <p className="numeros__nota">
          <span className="numeros__marca" aria-hidden="true" /> A marca fina na barra é onde o plano contava estar hoje.
        </p>
      )}

      <section className="grupo" aria-label={`A caminho dos ${META.lista} psicólogos confirmados`}>
        <GraficoTendencia
          titulo={`A caminho dos ${META.lista} psicólogos confirmados`}
          pontos={lista.pontos}
          unidade={['confirmado', 'confirmados']}
          vazio="O arranque é a 14 de dezembro: a linha real aparece com o primeiro psicólogo confirmado."
        />
      </section>

      <div className="painel-colunas">
        <MetasDoCartao hoje={hoje} />
        <section className="grupo" aria-label="Confirmados por semana e de onde vêm">
          <GraficoColunas
            titulo="Confirmados por semana"
            dica="Toca numa coluna para ver a semana."
            itens={semanasParaColunas(lista.semanas, ['confirmado', 'confirmados'])}
            eixo={[diaCurto(lista.semanas[0].inicio), 'esta semana']}
            tabela={{ resumo: 'Ver os números de cada semana', colunas: ['Semana', 'Confirmados'] }}
          />
          {lista.origens.length > 0 ? (
            <Partes titulo="De onde vêm os confirmados (últimos 30 dias)" itens={lista.origens} />
          ) : (
            <p className="campo__ajuda">De onde vêm os confirmados aparece aqui, com as primeiras inscrições.</p>
          )}
        </section>
      </div>
    </>
  );
}

// Depois de abrir: a faturação e os clientes de 2027 face ao plano (a meta: lib/numeros/meta.js)
function DepoisDeAbrir({ hoje, abertura }) {
  const contas = numerosDaFaturacao(abertura, hoje);
  const faturado = contas.centimos / 100;
  const { atraso, renovar, semEntrada } = contas.porReceber;
  const porReceber = atraso.centimos + renovar.centimos + semEntrada.centimos;
  const mesPassado = nomeDoMes(mesDe(somarDias(`${mesDe(hoje)}-01`, -1))).split(' de ')[0];
  return (
    <>
      <div className="numeros numeros--painel">
        <NumeroDoPainel
          rotulo={`Faturado em ${ANO_DA_META}`}
          valor={euros(faturado)}
          de={`de ${euros(META.faturacao)}`}
          progresso={faturado / META.faturacao}
          marca={contas.faturacaoEsperada / META.faturacao}
          medidor={`${euros(faturado)} de ${euros(META.faturacao)}. O plano contava com ${euros(contas.faturacaoEsperada)} a esta altura.`}
          {...faceAoPlano(Math.round(faturado - contas.faturacaoEsperada), euros)}
        />
        <NumeroDoPainel
          rotulo="Clientes"
          valor={numero(contas.clientes)}
          de={`de ${META.clientes}`}
          progresso={contas.clientes / META.clientes}
          marca={contas.clientesEsperados / META.clientes}
          medidor={`${contas.clientes} de ${META.clientes} clientes. O plano contava com ${contas.clientesEsperados} a esta altura.`}
          {...faceAoPlano(contas.clientes - contas.clientesEsperados, numero)}
        />
        <NumeroDoPainel rotulo="Pedidos este mês" valor={numero(contas.pedidosMes)} {...faceAoAnterior(contas.pedidosMes, contas.pedidosMesPassado, `a ${mesPassado}`)} />
        <NumeroDoPainel
          rotulo="Por receber"
          valor={euros(porReceber / 100)}
          detalhe={
            porReceber
              ? [atraso.numero && `${atraso.numero} em atraso`, renovar.numero && `${renovar.numero} a renovar`, semEntrada.numero && `${semEntrada.numero} sem a entrada`].filter(Boolean).join(' · ')
              : '✓ Tudo pago'
          }
          tom={atraso.numero ? 'atras' : porReceber ? 'neutro' : 'bom'}
        />
      </div>
      <p className="numeros__nota">
        <span className="numeros__marca" aria-hidden="true" /> A marca fina nas barras é onde o plano contava estar hoje.
      </p>

      <section className="grupo" aria-label={`A faturação de ${ANO_DA_META}, face ao plano`}>
        <GraficoTendencia titulo={`Faturação de ${ANO_DA_META}, a caminho dos ${euros(META.faturacao)}`} pontos={contas.pontos} euros vazio="Ainda não há pagamentos desde a abertura." />
      </section>

      <div className="painel-colunas">
        <MetasDoCartao hoje={hoje} />
        <section className="grupo" aria-label="Pedidos por semana">
          <GraficoColunas
            titulo="Pedidos por semana"
            dica="Toca numa coluna para ver a semana."
            itens={semanasParaColunas(contas.semanas, ['pedido', 'pedidos'])}
            eixo={[diaCurto(contas.semanas[0].inicio), 'esta semana']}
            tabela={{ resumo: 'Ver os números de cada semana', colunas: ['Semana', 'Pedidos'] }}
          />
          {contas.origens.length > 0 && <Partes titulo="De onde vêm os pedidos (últimos 30 dias)" itens={contas.origens} />}
        </section>
      </div>

      <section className="grupo" aria-label="De quem visita a quem paga">
        <Funil titulo="De quem visita a quem paga (últimos 30 dias)" passos={contas.funil} />
        <p className="campo__ajuda">
          As visitas contam-se por página: quem abre a página principal e depois o /comecar conta nas duas. Por origem, em <Link href="/painel/origens">Origens</Link>.
        </p>
      </section>
    </>
  );
}

// As metas deste mês, num cartão
function MetasDoCartao({ hoje }) {
  const mes = mesDe(hoje);
  const metas = metasDoMes(mes, { hoje });
  return (
    <section className="grupo" aria-labelledby="t-metas-mes">
      <h2 id="t-metas-mes">Metas de {nomeDoMes(mes).split(' de ')[0]}</h2>
      {metas.length ? <MetasDoMes metas={metas} /> : <p className="campo__ajuda">Ainda não há metas para este mês.</p>}
      <p className="painel-mais">
        <Link href="/painel/metas">{metas.length ? 'Ver e mudar as metas' : 'Marcar as metas do mês'}</Link>
      </p>
    </section>
  );
}

// O Início do painel: o que pede uma ação tua, os números do momento (a lista antes de abrir; a faturação depois) e
// as metas do mês
export default async function Inicio() {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const hoje = agoraEmLisboa().dia;
  const aberto = !preLancamento();
  const abertura = dataDoLancamento();
  const tarefas = await paraFazer();
  const quando = abertura || LANCAMENTO_PREVISTO;
  const dias = Math.round((Date.parse(`${quando}T12:00:00Z`) - Date.parse(`${hoje}T12:00:00Z`)) / 86_400_000);
  const contagem = aberto
    ? abertura
      ? `Dia ${numero(1 - dias)} desde a abertura.`
      : ''
    : dias > 0
      ? `${dias === 1 ? 'Falta 1 dia' : `Faltam ${numero(dias)} dias`} para abrir${abertura ? '' : ' (data prevista)'}.`
      : '';

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <MenuPainel atual="inicio" />
      <main className="contentor painel-inicio">
        <h1 className="titulo-pagina">Início</h1>
        <p className="intro">
          {comMaiuscula(diaPorExtenso(hoje))}. {contagem}
        </p>

        <section className="para-fazer" aria-labelledby="t-para-fazer">
          <h2 id="t-para-fazer" className="escondido">
            Para fazer
          </h2>
          {tarefas.length ? (
            <ul>
              {tarefas.map((tarefa) => (
                <li key={(tarefa.ligacao ?? '') + tarefa.texto}>
                  {tarefa.ligacao ? (
                    <Link href={tarefa.ligacao}>
                      {tarefa.texto} <span aria-hidden="true">→</span>
                    </Link>
                  ) : (
                    <span className="para-fazer__aviso">{tarefa.texto}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              <span aria-hidden="true">✓</span> Nada à tua espera: não há pedidos por rever, clientes a cobrar nem perfis do Google Maps por fazer.
            </p>
          )}
        </section>

        {aberto && !abertura ? (
          <p className="aviso aviso--erro">
            Põe a data do lançamento em &quot;dataDoLancamento&quot; (modelos/principal/config.json), para o Início contar a faturação desde a abertura.
          </p>
        ) : aberto ? (
          <DepoisDeAbrir hoje={hoje} abertura={abertura} />
        ) : (
          <AntesDeAbrir hoje={hoje} />
        )}
      </main>
    </>
  );
}
