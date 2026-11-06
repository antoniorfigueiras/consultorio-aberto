import { notFound } from 'next/navigation';
import Cabecalho from '@/componentes/comuns/Cabecalho';
import CartaoColega from '@/componentes/publico/CartaoColega';
import { obterClientePorSlug } from '@/lib/base/bd';
import { linkWhatsapp } from '@/lib/sites/modelo';
import { diretorioAberto, palavrasDoDiretorio } from '@/lib/publico/diretorio';
import { colegasComVagas, colegasIndicados, urlDoSite } from '@/lib/publico/rede';
import { emCidade } from '@/lib/textos/cidades';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Colegas com vagas · Consultório Aberto', robots: { index: false } };

// Página para onde o site de um profissional sem vagas envia os pacientes. É calculada a cada visita. Diz de onde o
// paciente veio (com o caminho de volta e a lista de espera). Primeiro, os colegas que o profissional escolheu indicar
// (lib/publico/rede.js, colegasIndicados), e depois os outros, automáticos, com o aviso de que não são uma recomendação dele.
// Cada colega mostra porque aparece: as áreas em comum.
export default async function ColegasComVagas({ params }) {
  const { slug } = await params;
  const origem = obterClientePorSlug(slug);
  // Só sites publicados (e o exemplo): um pedido por rever ainda não passou por ti e não pode ter página pública
  const publico = origem && ['publicado', 'exemplo'].includes(origem.estado);
  if (!publico || origem.dados.rede !== 'sim') notFound();

  const indicados = colegasIndicados(origem);
  const colegas = colegasComVagas(origem);
  const algum = indicados.length + colegas.length > 0;
  const nome = origem.dados.nome;
  const cidade = origem.dados.cidade;
  const onde = cidade ? `${emCidade(cidade)} ou online` : 'online';
  // O diretório da profissão de quem enviou o paciente, se já estiver aberto (com profissionais suficientes)
  const diretorio = palavrasDoDiretorio(origem.dados.profissao);
  const comDiretorio = diretorioAberto(origem.dados.profissao);
  const contacto = origem.dados.whatsapp || origem.dados.telefone;
  const listaDeEspera = linkWhatsapp(contacto, 'Olá, gostava de ficar na sua lista de espera.');
  // A lista automática: dizê-lo é honesto com o paciente e protege o profissional (não endossa ninguém)
  const aviso = (
    <p className="rede__aviso">
      A lista é automática: mostra colegas com vagas, primeiro os que trabalham as mesmas áreas. Não é uma recomendação pessoal de {nome}.
    </p>
  );

  return (
    <>
      <Cabecalho />
      <main className="contentor rede">
        <a className="voltar" href={origem.estado === 'exemplo' ? '/exemplo' : urlDoSite(origem)}>
          ← Voltar ao site de {nome}
        </a>
        <header className="rede__topo">
          <h1 className="titulo-pagina">Colegas com vagas</h1>
          <p className="intro">
            {nome} não tem vagas de momento.
            {!indicados.length && colegas.length > 0 && ` Estes ${diretorio.varios} têm, ${onde}.`}
          </p>
          {!indicados.length && colegas.length > 0 && aviso}
          {algum && (
            <p className="rede__esperar">
              Prefere esperar? <a href={listaDeEspera}>Pedir para ficar na lista de espera de {nome}</a>
            </p>
          )}
        </header>

        {indicados.length > 0 && (
          <section className="rede__grupo" aria-labelledby="t-indicados">
            <h2 id="t-indicados">Indicados por {nome}</h2>
            <ul className="colegas colegas--rede">
              {indicados.map(({ cliente, comum }) => (
                <CartaoColega key={cliente.id} cliente={cliente} de="rede" comum={comum} Titulo="h3" />
              ))}
            </ul>
          </section>
        )}

        {indicados.length > 0 && colegas.length > 0 && (
          <section className="rede__grupo" aria-labelledby="t-outros">
            <h2 id="t-outros">Outros colegas com vagas, {onde}</h2>
            {aviso}
            <ul className="colegas colegas--rede">
              {colegas.map(({ cliente, comum }) => (
                <CartaoColega key={cliente.id} cliente={cliente} de="rede" comum={comum} Titulo="h3" />
              ))}
            </ul>
          </section>
        )}

        {!indicados.length && colegas.length > 0 && (
          <ul className="colegas colegas--rede">
            {colegas.map(({ cliente, comum }) => (
              <CartaoColega key={cliente.id} cliente={cliente} de="rede" comum={comum} />
            ))}
          </ul>
        )}

        {!algum && (
          <section className="rede__vazia" aria-labelledby="t-vazia">
            <h2 id="t-vazia">Neste momento, nenhum colega da rede tem vagas {onde}.</h2>
            <p>Pode pedir para ficar na lista de espera de {nome}: recebe uma mensagem quando abrir uma vaga.</p>
            <div className="acoes">
              <a className="botao botao--tinta" href={listaDeEspera}>
                Lista de espera
              </a>
              {comDiretorio && (
                <a className="botao botao--contorno" href={diretorio.caminho}>
                  Ver todos os {diretorio.varios}
                </a>
              )}
            </div>
          </section>
        )}

        <p className="nota-rede">
          A rede Consultório Aberto mostra colegas com vagas a quem chega ao site de um profissional sem vagas. Ninguém paga nem recebe por isso.
          {algum && comDiretorio && (
            <>
              {' '}
              <a href={diretorio.caminho}>Ver todos os {diretorio.varios}</a>.
            </>
          )}
        </p>
      </main>
    </>
  );
}
