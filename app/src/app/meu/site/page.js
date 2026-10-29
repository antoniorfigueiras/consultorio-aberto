import { redirect } from 'next/navigation';
import EditarSite from '@/componentes/EditarSite';
import { NOMES_CLIENTE } from '@/lib/campos';
import { configPrincipal, linkWhatsapp } from '@/lib/modelo';
import { clienteDaSessao } from '@/lib/sessao';

export const metadata = { title: 'O meu site · O meu consultório' };

// O cliente muda os textos, os contactos e a fotografia do site. O nome, o título e a cédula pedem-se por mensagem.
export default async function MeuSite() {
  const cliente = await clienteDaSessao();
  if (!cliente) redirect('/meu/');

  const { nome, fotografia = '' } = cliente.dados;
  const dados = Object.fromEntries(NOMES_CLIENTE.map((campo) => [campo, cliente.dados[campo]]));
  const linkAjuda = linkWhatsapp(configPrincipal().whatsapp, `Olá, sou ${nome}. Queria mudar no meu site: `);

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        <a className="voltar" href="/meu/">
          ← Voltar
        </a>
        <h1 className="titulo-pagina">O meu site</h1>
        <p className="intro">Muda o que quiseres. Quando guardas, o teu site atualiza-se sozinho.</p>
        <p className="campo__ajuda meu-site__nota">
          O nome, o título, a cédula, o registo na ERS e o NIF mudam-se connosco, para confirmarmos os dados. <a href={linkAjuda}>Envia-nos mensagem</a>.
        </p>
        <EditarSite dados={dados} fotografia={fotografia} publicado={cliente.estado === 'publicado'} />
      </main>
    </div>
  );
}
