import { redirect } from 'next/navigation';
import { dataPorExtenso } from '@/lib/sites/modelo';
import { clienteDaSessao } from '@/lib/acesso/sessao';
import { MAXIMO_TEXTOS, textosOrdenados } from '@/lib/textos/textos';

export const metadata = { title: 'Os meus textos · O meu consultório' };

// Os textos do cliente: cada um tem página própria no site e ajuda a aparecer no Google
export default async function MeusTextos() {
  const cliente = await clienteDaSessao();
  if (!cliente) redirect('/meu/');
  const textos = textosOrdenados(cliente.dados.textos);

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/meu/">
          ← Voltar
        </a>
        <h1 className="titulo-pagina">Os meus textos</h1>
        <p className="intro">
          Textos curtos sobre o que acompanhas, escritos para os pacientes. Cada um ganha uma página no teu site, e é assim que mais pessoas te encontram no
          Google.
        </p>

        {textos.length ? (
          <ul className="lista-textos">
            {textos.map((texto) => (
              <li key={texto.id}>
                <a href={`/meu/textos/${texto.id}`}>
                  <strong>{texto.titulo}</strong>
                  <span>Escrito a {dataPorExtenso(texto.criadoEm)}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="nota-app">
            Ainda não escreveste nenhum texto. Uma ideia para começar: responde a uma pergunta que te fazem muitas vezes nas primeiras consultas.
          </p>
        )}

        {textos.length < MAXIMO_TEXTOS && (
          <div className="acoes">
            <a className="botao botao--tinta" href="/meu/textos/novo">
              Escrever um texto
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
