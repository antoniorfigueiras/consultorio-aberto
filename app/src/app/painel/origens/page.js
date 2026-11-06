import { redirect } from 'next/navigation';
import Link from 'next/link';
import BotaoSair from '@/componentes/entrar/BotaoSair';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import LigacoesDeCampanha from '@/componentes/painel/LigacoesDeCampanha';
import MenuPainel from '@/componentes/painel/MenuPainel';
import { urlPublico } from '@/lib/base/caminhos';
import { PAGINAS_PRINCIPAIS } from '@/lib/numeros/campanhas';
import { resumoDasOrigens } from '@/lib/numeros/origens';
import { eAdmin } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

export const metadata = { title: 'De onde vêm os pedidos · Consultório Aberto', robots: { index: false } };

const PERIODOS = [
  { dias: 30, nome: '30 dias' },
  { dias: 90, nome: '90 dias' },
  { dias: 365, nome: '12 meses' },
];

const numero = (valor) => new Intl.NumberFormat('pt-PT').format(valor);

// De onde vêm os profissionais: as visitas às páginas do Consultório Aberto e os pedidos, por origem (lib/numeros/origens.js)
export default async function Origens({ searchParams }) {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const { dias } = await searchParams;
  const periodo = PERIODOS.find((opcao) => String(opcao.dias) === dias) ?? PERIODOS[0];
  const { linhas, total } = resumoDasOrigens(periodo.dias);
  const colunas = [...Object.entries(PAGINAS_PRINCIPAIS), ['inscritos', 'Inscritos na lista'], ['pedidos', 'Pedidos'], ['pagaram', 'Pagaram a entrada']];

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <MenuPainel atual="origens" />
      <main className="contentor">
        <h1 className="titulo-pagina">De onde vêm os pedidos</h1>
        <p className="intro">
          As visitas às páginas do Consultório Aberto e os pedidos de site, por origem. Sem cookies: ficam só os totais de cada dia, e os pedidos guardam de onde vieram.
        </p>
        <nav className="diretorio__filtro" aria-label="Período">
          {PERIODOS.map((opcao) => (
            <Link
              key={opcao.dias}
              className="ficha ficha--pequena"
              href={`/painel/origens?dias=${opcao.dias}`}
              aria-current={opcao.dias === periodo.dias ? 'page' : undefined}
            >
              {opcao.nome}
            </Link>
          ))}
        </nav>
        {linhas.length === 0 ? (
          <p className="nota-app painel-vazio">Ainda não há visitas nem pedidos neste período.</p>
        ) : (
          <div className="tabela-origens">
            <table>
              <caption className="escondido">Visitas e pedidos por origem, nos últimos {periodo.nome}</caption>
              <thead>
                <tr>
                  <th scope="col">Origem</th>
                  {colunas.map(([chave, nome]) => (
                    <th key={chave} scope="col">
                      {nome}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {linhas.map((linha) => (
                  <tr key={linha.origem}>
                    <th scope="row">{linha.nome}</th>
                    {colunas.map(([chave]) => (
                      <td key={chave}>{numero(linha[chave])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  {colunas.map(([chave]) => (
                    <td key={chave}>{numero(total[chave])}</td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        <section className="grupo" aria-labelledby="t-campanhas">
          <h2 id="t-campanhas">Ligações para as tuas campanhas</h2>
          <p className="campo__ajuda">
            Quando partilhares o Consultório Aberto (num grupo, numa sessão, no Instagram), usa uma ligação com ?de= e um nome no fim. As visitas e os pedidos
            que vierem por ela aparecem aqui com esse nome. Sem ?de=, a origem é o site de onde a pessoa chegou, quando o browser o diz.
          </p>
          <LigacoesDeCampanha endereco={urlPublico() || (await origemDoPedido())} />
        </section>
      </main>
    </>
  );
}
