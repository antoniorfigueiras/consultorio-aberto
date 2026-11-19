import { redirect } from 'next/navigation';
import AspetoDoSite from '@/componentes/editar/AspetoDoSite';
import EditarSite from '@/componentes/app/EditarSite';
import { clienteDaSessao } from '@/lib/acesso/sessao';
import { urlDoSite } from '@/lib/publico/rede';
import { ocupadasParaOBrowser } from '@/lib/sites/aspetoDoSite';
import { dadosDoEditor } from '../dadosDoEditor';

export async function generateMetadata({ params }) {
  const { parte } = await params;
  const titulo = { aspeto: 'O aspeto', fotografias: 'Fotografias', equipa: 'A equipa', contactos: 'Contactos', onde: 'Onde e quando', consultas: 'Preços', textos: 'Os textos', perguntas: 'Perguntas frequentes' }[parte];
  return { title: `${titulo ?? 'O meu site'} · O meu consultório` };
}

// Uma parte de «O meu site» (lib/pedido/partesDoSite.js): só os seus campos, com o «Guardar» em baixo
export default async function ParteDoSite({ params }) {
  const cliente = await clienteDaSessao();
  if (!cliente) redirect('/meu/');
  const { parte: id } = await params;
  const editor = dadosDoEditor(cliente);
  const parte = editor.partes.find((cada) => cada.id === id);
  if (!parte) redirect('/meu/site');
  const { nome, clinica, fotografia, galeria, logotipo, equipa, identidade, publicado, profissoes } = editor;

  return (
    <div className="meu">
      <header className="cabecalho">
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </header>
      <main className="contentor contentor--estreito">
        {/* De volta à aba «O site» da app, onde estão as partes todas */}
        <a className="voltar" href="/meu/#site">
          ← {clinica ? 'O site da clínica' : 'O meu site'}
        </a>
        <h1 className="titulo-pagina">{parte.titulo}</h1>
        <p className="intro">{parte.descricao}</p>
        {id === 'aspeto' && (
          <AspetoDoSite
            // O aspeto que o site tem: o guardado ou, num site de antes da migração, o que ela lhe dá (lib/sites/modelo.js)
            inicial={identidade}
            anteriores={cliente.dados.identidadesAnteriores ?? []}
            nome={nome}
            semente={cliente.slug}
            api="/api/meu/aspeto"
            formulario="editar-site"
            // Numa clínica, o "retrato" da abertura são as caras da equipa
            imagens={{ retrato: clinica ? equipa.some((membro) => membro.fotografia) : Boolean(fotografia), sala: galeria.length > 0 }}
            app
            clinica={clinica}
            publicado={publicado}
            // Para avisar quando o aspeto se confunde com outro site da cidade (sem os nomes dos outros)
            cidade={cliente.dados.cidade ?? ''}
            ocupadas={ocupadasParaOBrowser(cliente.dados.cidade ?? '', cliente.id)}
            // A Sala só para a psicologia
            profissoes={profissoes}
          />
        )}
        <EditarSite
          parte={parte}
          sessao={editor.sessao}
          dados={editor.dados}
          servicos={editor.servicos}
          perguntas={cliente.dados.perguntas ?? []}
          textosDasAreas={cliente.dados.textosDasAreas ?? {}}
          textos={editor.textos}
          inicio={identidade?.variantes?.inicio ?? 'retrato'}
          fotografia={fotografia}
          imagens={{ logotipo, galeria }}
          clinica={clinica}
          equipa={equipa}
          precos={editor.precos}
          publicado={publicado}
          linkSite={publicado ? urlDoSite(cliente) : ''}
          deSempre={editor.deSempre}
          extras={editor.extras}
        />
      </main>
    </div>
  );
}
