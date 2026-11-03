import { notFound } from 'next/navigation';
import Cabecalho from '@/componentes/Cabecalho';
import CartaoColega from '@/componentes/CartaoColega';
import { obterClientePorSlug } from '@/lib/bd';
import { linkWhatsapp } from '@/lib/modelo';
import { palavrasDoDiretorio } from '@/lib/diretorio';
import { colegasComVagas } from '@/lib/rede';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Colegas com vagas · Consultório Aberto', robots: { index: false } };

// Página para onde o site de um profissional sem vagas envia os pacientes. É calculada a cada visita.
export default async function ColegasComVagas({ params }) {
  const { slug } = await params;
  const origem = obterClientePorSlug(slug);
  // Só sites publicados (e o exemplo): um pedido por rever ainda não passou por ti e não pode ter página pública
  const publico = origem && ['publicado', 'exemplo'].includes(origem.estado);
  if (!publico || origem.dados.rede !== 'sim') notFound();

  const colegas = colegasComVagas(origem);
  const nome = origem.dados.nome;
  const primeiroNome = nome.split(/\s+/)[0];
  // O diretório da profissão de quem enviou o paciente
  const diretorio = palavrasDoDiretorio(origem.dados.profissao);
  const contacto = origem.dados.whatsapp || origem.dados.telefone;

  return (
    <>
      <Cabecalho />
      <main className="contentor contentor--estreito">
        <h1 className="titulo-pagina">Colegas com vagas</h1>
        <p className="intro">
          {nome} não tem vagas de momento. Estes colegas da rede Consultório Aberto têm
          {origem.dados.cidade ? `, em ${origem.dados.cidade} ou online` : ''}.
        </p>

        {colegas.length ? (
          <ul className="colegas">
            {colegas.map(({ cliente }) => (
              <CartaoColega key={cliente.id} cliente={cliente} de="rede" />
            ))}
          </ul>
        ) : (
          <p className="grupo">Neste momento não há colegas com vagas para mostrar.</p>
        )}

        <section className="grupo" aria-labelledby="t-esperar">
          <h2 id="t-esperar">Prefere esperar por {primeiroNome}?</h2>
          <p className="campo__ajuda">Pode pedir para ficar na lista de espera. Recebe uma mensagem quando abrir uma vaga.</p>
          <div className="acoes">
            <a className="botao botao--contorno" href={linkWhatsapp(contacto, 'Olá, gostava de ficar na sua lista de espera.')}>
              Lista de espera
            </a>
          </div>
        </section>

        <p className="nota-rede">
          A rede Consultório Aberto junta profissionais que se recomendam uns aos outros quando não têm vagas. Ninguém paga nem recebe por isso.{' '}
          <a href={diretorio.caminho}>Ver todos os {diretorio.varios}</a>.
        </p>
      </main>
    </>
  );
}
