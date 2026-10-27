import EntrarComLink from '@/componentes/EntrarComLink';
import MeuConsultorio from '@/componentes/MeuConsultorio';
import { configPrincipal, linkWhatsapp } from '@/lib/modelo';
import { urlDoSite } from '@/lib/rede';
import { clienteDaSessao } from '@/lib/sessao';

export const metadata = {
  title: 'O meu consultório',
  manifest: '/meu/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'O meu consultório', statusBarStyle: 'default' },
  robots: { index: false },
};

export const viewport = { themeColor: '#1F2A44' };

export default async function Meu({ searchParams }) {
  const { erro } = await searchParams;
  const cliente = await clienteDaSessao();

  if (!cliente) {
    return (
      <main className="contentor contentor--estreito meu-entrada">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
        <h1 className="titulo-pagina">O meu consultório</h1>
        <p className="intro">
          {erro === 'link'
            ? 'Este link já não é válido. Pede-nos um novo por mensagem.'
            : 'Para entrares, abre o link que te enviámos por mensagem.'}
        </p>
        <EntrarComLink />
      </main>
    );
  }

  const config = configPrincipal();
  const { nome, vagas = 'sim', rede = 'nao', vagasAtualizadoEm = '' } = cliente.dados;

  return (
    <MeuConsultorio
      inicial={{ nome, vagas, rede, vagasAtualizadoEm }}
      publicado={cliente.estado === 'publicado'}
      linkSite={cliente.estado === 'publicado' ? urlDoSite(cliente) : null}
      linkAjuda={linkWhatsapp(config.whatsapp, `Olá, sou ${nome}. Queria mudar no meu site: `)}
    />
  );
}
