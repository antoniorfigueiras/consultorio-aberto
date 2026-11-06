import { redirect } from 'next/navigation';
import AspetoDoSite from '@/componentes/editar/AspetoDoSite';
import EditarSite from '@/componentes/app/EditarSite';
import { ocupadasParaOBrowser } from '@/lib/sites/aspetoDoSite';
import { NOMES_CLIENTE } from '@/lib/pedido/campos';
import { clienteComIdentidade, configPrincipal, linkDeMensagem } from '@/lib/sites/modelo';
import { servicosDe } from '@/lib/pedido/servicos';
import { textosParaOEditor } from '@/lib/textos/textosDoSite';
import { clienteDaSessao } from '@/lib/acesso/sessao';

export const metadata = { title: 'O meu site · O meu consultório' };

// O cliente muda os textos, os contactos e a fotografia do site. O nome, o título e a cédula pedem-se por mensagem.
export default async function MeuSite() {
  const cliente = await clienteDaSessao();
  if (!cliente) redirect('/meu/');

  const { nome, fotografia = '', logotipo = '', galeria = [], tipo, equipa = [] } = cliente.dados;
  const config = configPrincipal();
  const dados = Object.fromEntries(NOMES_CLIENTE.map((campo) => [campo, cliente.dados[campo]]));
  const linkAjuda = linkDeMensagem(config, tipo === 'clinica' ? `Olá! Escrevo em nome de ${nome}. Queria mudar no nosso site: ` : `Olá, sou ${nome}. Queria mudar no meu site: `);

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
        <AspetoDoSite
          // O aspeto que o site tem: o guardado ou, num site de antes da migração, o que ela lhe dá (lib/sites/modelo.js)
          inicial={clienteComIdentidade(cliente).dados.identidade}
          anteriores={cliente.dados.identidadesAnteriores ?? []}
          nome={nome}
          semente={cliente.slug}
          api="/api/meu/aspeto"
          formulario="editar-site"
          // Numa clínica, o "retrato" da abertura são as caras da equipa
          imagens={{ retrato: tipo === 'clinica' ? equipa.some((membro) => membro.fotografia) : Boolean(fotografia), sala: galeria.length > 0 }}
          app
          clinica={tipo === 'clinica'}
          publicado={cliente.estado === 'publicado'}
          // Para avisar quando o aspeto se confunde com outro site da cidade (sem os nomes dos outros)
          cidade={cliente.dados.cidade ?? ''}
          ocupadas={ocupadasParaOBrowser(cliente.dados.cidade ?? '', cliente.id)}
        />
        <EditarSite dados={dados} servicos={servicosDe(cliente.dados)} perguntas={cliente.dados.perguntas ?? []} textosDasAreas={cliente.dados.textosDasAreas ?? {}} textos={textosParaOEditor(cliente.dados)} inicio={clienteComIdentidade(cliente).dados.identidade?.variantes?.inicio ?? 'retrato'} fotografia={fotografia} imagens={{ logotipo, galeria }}
          clinica={tipo === 'clinica'}
          equipa={equipa}
          precos={{ profissionaisIncluidos: config.profissionaisIncluidos, anuidadeExtra: config.anuidadeProfissionalExtra }}
          publicado={cliente.estado === 'publicado'}
        />
      </main>
    </div>
  );
}
