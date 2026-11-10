import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/entrar/BotaoSair';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import EditarMetas from '@/componentes/painel/EditarMetas';
import MenuPainel from '@/componentes/painel/MenuPainel';
import MetasDoMes from '@/componentes/painel/MetasDoMes';
import { metasGuardadas } from '@/lib/base/bd';
import { agoraEmLisboa, diaPorExtenso } from '@/lib/agenda/disponibilidade';
import { ANO_DA_META, ETAPAS_DA_LISTA, META, euros } from '@/lib/numeros/meta';
import { INDICADORES, avaliar, mesDe, metasDoMes, nomeDoMes, realPorMes, somarMeses, sugeridas } from '@/lib/numeros/metas';
import { eAdmin } from '@/lib/acesso/sessao';

export const metadata = { title: 'Metas · Consultório Aberto', robots: { index: false } };

const numero = (valor) => new Intl.NumberFormat('pt-PT', { useGrouping: 'always' }).format(valor);
const diaLongo = (dia) => diaPorExtenso(dia, { day: 'numeric', month: 'long' });

// As metas de cada mês: as deste mês, com o ritmo, o formulário para as marcar (este mês e os dois seguintes) e o que
// se fez nos meses anteriores face às metas de então
export default async function Metas() {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const hoje = agoraEmLisboa().dia;
  const mes = mesDe(hoje);
  const guardadas = metasGuardadas();
  const real = realPorMes();
  const metas = metasDoMes(mes, { hoje, guardadas, real });
  const proximos = [0, 1, 2].map((n) => somarMeses(mes, n)).map((um) => ({ mes: um, nome: nomeDoMes(um), marcadas: guardadas[um] ?? {}, sugeridas: sugeridas(um) }));

  // Os meses anteriores com alguma coisa (números ou metas), dos mais recentes para trás, até 12
  const temAlgo = (um) => Object.values(real[um] ?? {}).some(Boolean) || Object.values({ ...sugeridas(um), ...guardadas[um] }).some(Boolean);
  const primeiro = [...Object.keys(real), ...Object.keys(guardadas)].filter((um) => um < mes).sort()[0];
  const anteriores = [];
  for (let um = somarMeses(mes, -1); primeiro && um >= primeiro && anteriores.length < 12; um = somarMeses(um, -1)) if (temAlgo(um)) anteriores.push(um);
  const valor = (indicador, total) => (INDICADORES[indicador].unidade === 'euros' ? euros(total) : numero(total));

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <MenuPainel atual="metas" />
      <main className="contentor">
        <h1 className="titulo-pagina">Metas</h1>
        <p className="intro">
          O que queremos atingir em cada mês, a caminho dos {euros(META.faturacao)} de {ANO_DA_META}. Cada meta mede-se sozinha, a partir do que já acontece no
          painel.
        </p>

        <section className="grupo" aria-labelledby="t-metas-agora">
          <h2 id="t-metas-agora">{nomeDoMes(mes).charAt(0).toUpperCase() + nomeDoMes(mes).slice(1)}</h2>
          {metas.length ? <MetasDoMes metas={metas} /> : <p className="campo__ajuda">Ainda não há metas para este mês: marca-as em baixo.</p>}
        </section>

        <EditarMetas meses={proximos} indicadores={INDICADORES} />

        <section className="grupo" aria-labelledby="t-plano">
          <h2 id="t-plano">O plano</h2>
          <ul className="lista-simples plano-resumo">
            <li>
              <strong>Lista de lançamento (psicólogos confirmados):</strong> {ETAPAS_DA_LISTA.map((etapa) => `${etapa.confirmados} até ${diaLongo(etapa.ate)}`).join(' · ')}.
            </li>
            <li>
              <strong>Lançamento (19 a 25 de abril):</strong> 22 vendas, das quais 6 fundadores (~{euros(2978)}), que entram nas duas semanas seguintes.
            </li>
            <li>
              <strong>Depois:</strong> 5 a 6 sites e uma clínica a cada mês e meio (~{euros(1500)} por mês), até {numero(META.clientes)} clientes e {euros(META.faturacao)} a 31 de dezembro, o limite da isenção de IVA.
            </li>
          </ul>
          <p className="campo__ajuda">As metas sugeridas saem daqui. As contas estão em pesquisa/07-crescimento-e-numeros.md.</p>
        </section>

        <section className="grupo" aria-labelledby="t-anteriores">
          <h2 id="t-anteriores">Meses anteriores</h2>
          {anteriores.length === 0 ? (
            <p className="campo__ajuda">Ainda não há meses anteriores com números.</p>
          ) : (
            <div className="tabela-origens tabela-metas">
              <table>
                <caption className="escondido">O que se fez em cada mês, face às metas desse mês</caption>
                <thead>
                  <tr>
                    <th scope="col">Mês</th>
                    {Object.values(INDICADORES).map((info) => (
                      <th key={info.nome} scope="col">
                        {info.nome}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {anteriores.map((um) => {
                    const marcadas = guardadas[um] ?? {};
                    const doPlano = sugeridas(um);
                    return (
                      <tr key={um}>
                        <th scope="row">{nomeDoMes(um)}</th>
                        {Object.keys(INDICADORES).map((indicador) => {
                          const feito = Math.round(real[um]?.[indicador] ?? 0);
                          const alvo = marcadas[indicador] ?? doPlano[indicador];
                          const cumprida = alvo ? avaliar({ alvo, real: feito, mes: um, hoje }).estado === 'cumprida' : null;
                          return (
                            <td key={indicador}>
                              {valor(indicador, feito)}
                              {alvo ? (
                                <span className={`tabela-metas__alvo tabela-metas__alvo--${cumprida ? 'bom' : 'mau'}`}>
                                  {' '}
                                  de {valor(indicador, alvo)} {cumprida ? '✓' : '✕'}
                                </span>
                              ) : null}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
