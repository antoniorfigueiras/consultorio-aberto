import { redirect } from 'next/navigation';
import BotaoSair from '@/componentes/BotaoSair';
import Cabecalho from '@/componentes/Cabecalho';
import EnvioLancamento from '@/componentes/EnvioLancamento';
import { contarPorAvisar, envioLancamento, listaDeLancamento } from '@/lib/bd';
import { nomeDaOrigem } from '@/lib/campanhas';
import { emailConfigurado } from '@/lib/email';
import { colegasConvidados, filaDoLancamento, mensagemSugerida, preLancamento, profissoesDaLista } from '@/lib/lancamento';
import { configPrincipal } from '@/lib/modelo';
import { dataCompleta } from '@/lib/pagamentos';
import { eAdmin } from '@/lib/sessao';
import { origemDoPedido } from '@/lib/vistas';

export const metadata = { title: 'Lista de lançamento · Consultório Aberto', robots: { index: false } };

const contar = (numero, um, varios) => `${numero} ${numero === 1 ? um : varios}`;
const estado = (inscrito) => (inscrito.avisadoEm ? 'Avisado' : inscrito.confirmadoEm ? 'Confirmado' : 'Por confirmar');

// Quem quer ser avisado no lançamento, por profissão e por origem, o lugar de cada um na fila e os colegas que trouxe,
// e o email do dia do lançamento (lib/lancamento.js)
export default async function Lancamento() {
  if (!(await eAdmin())) redirect('/painel/entrar');
  const lista = listaDeLancamento();
  const confirmados = lista.filter((inscrito) => inscrito.confirmadoEm);
  const lugares = new Map(filaDoLancamento().map((inscrito) => [inscrito.id, inscrito.lugar]));
  const colegas = colegasConvidados(lista);
  const trazidos = [...colegas.values()].reduce((soma, numero) => soma + numero, 0);
  const nomes = profissoesDaLista();
  const porProfissao = Object.entries(nomes)
    .map(([valor, nome]) => ({ nome, total: confirmados.filter((inscrito) => inscrito.profissao === valor).length }))
    .filter((linha) => linha.total);
  const emCurso = envioLancamento();
  const bloqueado = !emailConfigurado()
    ? 'O envio de emails ainda não está ligado: sem ele, ninguém confirma a inscrição nem recebe o aviso (ver producao/LEIA-ME.md, passo 9).'
    : preLancamento()
      ? 'A página principal e o /comecar ainda estão em pré-lançamento. No dia do lançamento, muda "preLancamento" para false em modelos/principal/config.json e volta aqui para enviar.'
      : '';

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/painel/">
          ← Clientes
        </a>
        <h1 className="titulo-pagina">Lista de lançamento</h1>
        <p className="intro">
          {contar(confirmados.length, 'pessoa confirmada', 'pessoas confirmadas')}, {contar(lista.length - confirmados.length, 'por confirmar', 'por confirmar')}.
          {porProfissao.length > 0 && ` ${porProfissao.map((linha) => `${linha.nome}: ${linha.total}`).join(' · ')}.`}
          {trazidos > 0 && ` ${contar(trazidos, 'entrou', 'entraram')} pela ligação de um colega.`}
        </p>
        <div className="acoes painel-atalhos">
          <a className="botao botao--contorno botao--pequeno" href="/painel/lancamento/lista.csv">
            Descarregar a lista (CSV)
          </a>
          <a className="botao botao--contorno botao--pequeno" href="/painel/origens">
            De onde vêm os inscritos
          </a>
        </div>

        <EnvioLancamento
          inicial={emCurso ? { assunto: emCurso.assunto, texto: emCurso.texto } : mensagemSugerida(await origemDoPedido())}
          porAvisar={contarPorAvisar()}
          bloqueado={bloqueado}
          emailTeste={configPrincipal().email}
        />

        <section className="grupo" aria-labelledby="t-inscritos">
          <h2 id="t-inscritos">Inscritos</h2>
          {lista.length === 0 ? (
            <p className="campo__ajuda">Ainda ninguém se inscreveu.</p>
          ) : (
            <ul className="lista-pagamentos">
              {lista.slice(0, 300).map((inscrito) => (
                <li key={inscrito.id}>
                  <span>
                    <strong>{inscrito.email}</strong>
                    <span>
                      {nomes[inscrito.profissao] ?? inscrito.profissao} · {nomeDaOrigem(inscrito.origem)} · {dataCompleta(inscrito.criadoEm.slice(0, 10))} · {estado(inscrito)}
                      {lugares.has(inscrito.id) && ` · ${lugares.get(inscrito.id)}.º na fila`}
                      {colegas.get(inscrito.id) > 0 && ` · trouxe ${contar(colegas.get(inscrito.id), 'colega', 'colegas')}`}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
