import { redirect } from 'next/navigation';
import { linkDeEntrada } from '@/lib/acesso/acesso';

export const metadata = { title: 'Entrar · O meu consultório', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

// A página «Entrar», depois de abrir o link (/meu/entrar). Só o toque no botão (um POST) gasta o link e abre a sessão
// (app/api/meu/entrar): quem só abre a página, como os programas que verificam os links, não entra nem o gasta.
export default async function Confirmar({ searchParams }) {
  const { t = '', para = '' } = await searchParams;
  const link = linkDeEntrada(t);
  if (!link) redirect('/meu/?erro=link');
  const { dados } = link.cliente;
  const clinica = dados.tipo === 'clinica';
  const titulo = clinica ? `Olá! A app da ${dados.nome}.` : `Olá, ${dados.nome.trim().split(/\s+/)[0]}!`;
  const aprovar = para === 'aprovar';

  return (
    <main className="contentor contentor--estreito entrar-confirmar">
      <h1 className="titulo-pagina">{titulo}</h1>
      <p className="intro">{aprovar ? 'Toca em «Entrar» para veres o site e o aprovares.' : 'Toca em «Entrar» para abrires a app O meu consultório.'}</p>
      <form method="post" action="/api/meu/entrar">
        <input type="hidden" name="t" value={t} />
        <input type="hidden" name="para" value={aprovar ? 'aprovar' : ''} />
        <button className="botao botao--tinta botao--largo" type="submit">
          Entrar
        </button>
      </form>
      {link.tipo !== 'aprovacao' && (
        <p className="campo__ajuda entrar-confirmar__nota">
          Por segurança, este link serve uma vez. Depois, a app fica com a sessão aberta neste aparelho. Noutro aparelho, pedes um link novo no ecrã de entrada.
        </p>
      )}
    </main>
  );
}
