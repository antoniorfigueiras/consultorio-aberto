import { redirect } from 'next/navigation';
import Link from 'next/link';
import BotaoSair from '@/componentes/entrar/BotaoSair';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import ConvitesDoPiloto from '@/componentes/painel/ConvitesDoPiloto';
import EnvioLancamento from '@/componentes/painel/EnvioLancamento';
import MenuPainel from '@/componentes/painel/MenuPainel';
import { contarPorAvisar, convitesPiloto, envioLancamento, listaDeLancamento, obterCliente, pedidosDoPiloto, respostasDaLista } from '@/lib/base/bd';
import { nomeDaOrigem } from '@/lib/numeros/campanhas';
import { emailConfigurado } from '@/lib/base/email';
import { diaPorExtenso } from '@/lib/agenda/disponibilidade';
import {
  LEMBRETES, colegasConvidados, filaDoLancamento, fimDoPrecoDeLancamento, lembreteSugerido, mensagemSugerida, porLembrar, preLancamento, profissoesDaLista,
  resumoDasRespostas,
} from '@/lib/publico/lancamento';
import { configPrincipal } from '@/lib/sites/modelo';
import { dataCompleta } from '@/lib/pagamentos/pagamentos';
import { MAXIMO_NOTA_PILOTO, ateQuandoEGratis, ligacaoDoPiloto, mensagemDoPiloto } from '@/lib/publico/piloto';
import { eAdmin } from '@/lib/acesso/sessao';
import { origemDoPedido } from '@/lib/base/vistas';

export const metadata = { title: 'Lista de lançamento · Consultório Aberto', robots: { index: false } };

const contar = (numero, um, varios) => `${numero} ${numero === 1 ? um : varios}`;
const estado = (inscrito) => (inscrito.avisadoEm ? 'Avisado' : inscrito.confirmadoEm ? 'Confirmado' : 'Por confirmar');

// Quem quer ser avisado no lançamento, por profissão e por origem, o lugar de cada um na fila e os colegas que trouxe,
// e o email do dia do lançamento (lib/publico/lancamento.js)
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
  // As clínicas (a caixa "É para uma clínica"): no lançamento, contacta-as uma a uma (marketing/clinicas/LEIA-ME.md)
  const clinicas = confirmados.filter((inscrito) => inscrito.clinica).length;
  const respostas = resumoDasRespostas(respostasDaLista());
  const emCurso = envioLancamento();
  const origem = await origemDoPedido();
  const aberto = !preLancamento();
  // O preço de lançamento vale nos dias a seguir à abertura (dataDoLancamento em config.json)
  const fim = fimDoPrecoDeLancamento();
  const config = configPrincipal();
  const prazo = fim
    ? `O preço de lançamento é para quem pedir o site até ${diaPorExtenso(fim, { day: 'numeric', month: 'long', year: 'numeric' })}.`
    : aberto
      ? `Falta a data do lançamento ("dataDoLancamento" em modelos/principal/config.json): sem ela, o preço de lançamento não acaba. Põe o dia em que abriste, e acaba ${config.diasPrecoLancamento} dias depois.`
      : `O preço de lançamento é para quem pedir o site nos ${config.diasPrecoLancamento} dias a seguir à abertura. No dia em que abrires, põe a data em "dataDoLancamento" (modelos/principal/config.json).`;
  const bloqueado = !emailConfigurado()
    ? 'O envio de emails ainda não está ligado: sem ele, ninguém confirma a inscrição nem recebe o aviso (ver producao/LEIA-ME.md, passo 9).'
    : preLancamento()
      ? 'A página principal e o /comecar ainda estão em pré-lançamento. No dia do lançamento, muda "preLancamento" para false em modelos/principal/config.json e volta aqui para enviar.'
      : '';
  // Os convites do piloto (lib/publico/piloto.js), com a ligação e a mensagem prontas a copiar, e quem pediu para entrar
  const doPiloto = convitesPiloto().map((convite) => {
    const ligacao = ligacaoDoPiloto(convite.codigo, origem);
    const cliente = convite.clienteId ? obterCliente(convite.clienteId) : null;
    return {
      codigo: convite.codigo,
      nota: convite.nota,
      ligacao,
      mensagem: mensagemDoPiloto(ligacao),
      cliente: cliente ? { id: cliente.id, nome: cliente.dados.nome, publicado: cliente.estado === 'publicado' } : null,
      usado: convite.clienteId !== null,
      enviadoEm: convite.enviadoEm,
      opiniaoEm: convite.opiniaoEm,
      fimEm: convite.fimEm,
    };
  });
  const pediramPiloto = pedidosDoPiloto().map((inscrito) => ({
    id: inscrito.id,
    email: inscrito.email,
    origem: nomeDaOrigem(inscrito.origem),
    pediuEm: inscrito.pilotoEm,
  }));

  return (
    <>
      <Cabecalho ligacao="/painel/">
        <BotaoSair />
      </Cabecalho>
      <MenuPainel atual="lancamento" />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Lista de lançamento</h1>
        <p className="intro">
          {contar(confirmados.length, 'pessoa confirmada', 'pessoas confirmadas')}, {contar(lista.length - confirmados.length, 'por confirmar', 'por confirmar')}.
          {porProfissao.length > 0 && ` ${porProfissao.map((linha) => `${linha.nome}: ${linha.total}`).join(' · ')}.`}
          {clinicas > 0 && ` ${contar(clinicas, 'é para uma clínica', 'são para clínicas')}: no lançamento, escreve-lhes uma a uma, com o link do pedido da clínica (/comecar?para=clinica).`}
          {trazidos > 0 && ` ${contar(trazidos, 'entrou', 'entraram')} pela ligação de um colega.`}
        </p>
        <div className="acoes painel-atalhos">
          <a className="botao botao--contorno botao--pequeno" href="/painel/lancamento/lista.csv">
            Descarregar a lista (CSV)
          </a>
          <Link className="botao botao--contorno botao--pequeno" href="/painel/origens">
            De onde vêm os inscritos
          </Link>
        </div>

        <p className="nota-app">{prazo}</p>

        <ConvitesDoPiloto
          convites={doPiloto}
          pediram={pediramPiloto}
          ate={ateQuandoEGratis()}
          aberto={aberto}
          maximoNota={MAXIMO_NOTA_PILOTO}
          semEmail={!emailConfigurado()}
        />

        <EnvioLancamento
          inicial={emCurso && emCurso.etapa === 0 ? { assunto: emCurso.assunto, texto: emCurso.texto } : mensagemSugerida(origem)}
          porAvisar={contarPorAvisar()}
          bloqueado={bloqueado}
          emailTeste={config.email}
        />

        {/* Depois de abrir: os lembretes a quem recebeu o email do lançamento e ainda não pediu o site */}
        {aberto &&
          Object.entries(LEMBRETES).map(([etapa, lembrete]) => (
            <EnvioLancamento
              key={etapa}
              etapa={Number(etapa)}
              titulo={lembrete.nome}
              ajuda={`${lembrete.quando} Vai só para quem recebeu o email do lançamento e ainda não pediu o site com o mesmo email, uma vez a cada pessoa.`}
              inicial={emCurso && emCurso.etapa === Number(etapa) ? { assunto: emCurso.assunto, texto: emCurso.texto } : lembreteSugerido(etapa, origem)}
              porAvisar={porLembrar(etapa).length}
              bloqueado={bloqueado || (emCurso && emCurso.etapa !== Number(etapa) ? 'Há outro envio a meio. Este fica disponível quando esse acabar.' : '')}
              emailTeste={config.email}
            />
          ))}

        <section className="grupo" aria-labelledby="t-respostas">
          <h2 id="t-respostas">O que lhes tira mais tempo</h2>
          {respostas.total === 0 ? (
            <p className="campo__ajuda">
              Ainda ninguém respondeu. A pergunta aparece a quem confirma a inscrição, por baixo do lugar na fila, e é opcional.
            </p>
          ) : (
            <>
              <p className="campo__ajuda">
                {contar(respostas.total, 'pessoa respondeu', 'pessoas responderam')}, cada uma com até 3 escolhas. As respostas não estão ligadas aos emails.
              </p>
              <ul className="lista-pagamentos">
                {respostas.opcoes.map((opcao) => (
                  <li key={opcao.valor}>
                    <span>
                      <strong>{opcao.nome}</strong>
                      <span>
                        {contar(opcao.total, 'pessoa', 'pessoas')} · {Math.round((opcao.total / respostas.total) * 100)} % de quem respondeu
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              {respostas.outras.length > 0 && (
                <>
                  <h3 className="painel-subtitulo">Outras coisas que escreveram</h3>
                  <ul className="lista-simples">
                    {respostas.outras.slice(0, 50).map((texto, i) => (
                      <li key={i}>{texto}</li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </section>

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
