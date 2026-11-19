import { redirect } from 'next/navigation';
import { clienteDaSessao } from '@/lib/acesso/sessao';
import { urlDoSite } from '@/lib/publico/rede';
import { dadosDoEditor, resumoDaParte } from './dadosDoEditor';

export const metadata = { title: 'O meu site · O meu consultório' };

// «O meu site»: as partes do site (lib/pedido/partesDoSite.js), cada uma com o resumo do que o site mostra e a sua
// página (/meu/site/<parte>). O nome, o título e a cédula pedem-se por mensagem.
export default async function MeuSite() {
  const cliente = await clienteDaSessao();
  if (!cliente) redirect('/meu/');
  const editor = dadosDoEditor(cliente);
  const { clinica, partes, publicado, linkAjuda } = editor;

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/meu/#site">
          ← Voltar
        </a>
        <h1 className="titulo-pagina">{clinica ? 'O site da clínica' : 'O meu site'}</h1>
        <p className="intro">Escolhe o que queres mudar. Cada parte guarda-se à parte, e o site atualiza-se sozinho.</p>
        {publicado && (
          <div className="acoes meu-site__ver">
            <a className="botao botao--contorno" href={urlDoSite(cliente)} target="_blank" rel="noopener">
              {clinica ? 'Ver o site' : 'Ver o meu site'}
            </a>
          </div>
        )}
        <nav className="partes-do-site" aria-label="As partes do site">
          <ul>
            {partes.map((parte) => (
              <li key={parte.id}>
                <a className="parte-do-site" href={`/meu/site/${parte.id}`}>
                  <span className="parte-do-site__titulo">{parte.titulo}</span>
                  <span className="parte-do-site__resumo">{resumoDaParte(parte.id, editor)}</span>
                  <span className="parte-do-site__seta" aria-hidden="true">
                    ›
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="campo__ajuda meu-site__nota">
          O nome, o título, a cédula, o registo na ERS e o NIF mudam-se connosco, para confirmarmos os dados. <a href={linkAjuda}>Envia-nos mensagem</a>.
        </p>
      </main>
    </div>
  );
}
