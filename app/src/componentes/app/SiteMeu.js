'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import AspetoDoSite from '../editar/AspetoDoSite';
import ColegasIndicados from './ColegasIndicados';
import DominioMeu from './DominioMeu';
import EditarSite from './EditarSite';
import Gaveta from './Gaveta';
import JanelaDoSite from './JanelaDoSite';
import { copiar, useAvisar } from './Recados';
import VisitasMeu from './VisitasMeu';
import { vibrar } from './animar';

export const SETA = (
  <svg className="m-linha__seta" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

/**
 * Uma parte do site, numa gaveta (lib/pedido/partesDoSite.js): o aspeto (componentes/editar/AspetoDoSite.js) ou os
 * campos da parte (componentes/app/EditarSite.js), como nas páginas /meu/site/<parte>. aoGuardar: guardou.
 */
function EditarParte({ parte, editor, clinica, publicado, linkSite, aoGuardar }) {
  if (parte.id === 'aspeto') {
    return (
      <AspetoDoSite
        inicial={editor.identidade}
        anteriores={editor.anteriores}
        nome={editor.nome}
        semente={editor.semente}
        api="/api/meu/aspeto"
        imagens={editor.imagensDoAspeto}
        app
        clinica={clinica}
        publicado={publicado}
        cidade={editor.cidade}
        ocupadas={editor.ocupadas}
        profissoes={editor.profissoes}
        aoGuardar={aoGuardar}
      />
    );
  }
  return (
    <EditarSite
      parte={parte}
      sessao={editor.sessao}
      dados={editor.dados}
      servicos={editor.servicos}
      perguntas={editor.perguntas}
      textosDasAreas={editor.textosDasAreas}
      textos={editor.textos}
      inicio={editor.inicio}
      fotografia={editor.fotografia}
      imagens={editor.imagens}
      clinica={clinica}
      equipa={editor.equipa}
      precos={editor.precos}
      publicado={publicado}
      linkSite={linkSite ?? ''}
      deSempre={editor.deSempre}
      extras={editor.extras}
      aoGuardar={aoGuardar}
    />
  );
}

/**
 * «O site», na app (pesquisa/app/prototipo.html): o site como está, com um lápis em cada parte (componentes/app/
 * JanelaDoSite.js), que abre a parte numa gaveta; as visitas; as partes numa lista (para quem prefere); os textos; a
 * rede (só para quem já a tinha ligada: abre mais tarde para todos) e o domínio. Guardar uma parte volta a carregar o
 * site e os resumos (router.refresh), e a parte pisca na janela.
 */
export default function SiteMeu({
  ativa,
  clinica,
  publicado,
  endereco,
  linkSite,
  linkAjudaDoSite,
  estatisticas,
  partes,
  editor,
  textos,
  maximoTextos,
  mostrarRede,
  rede,
  aoMudarRede,
  ocupado,
  indicados,
  comConvite,
  dominio,
  vagas,
  irPara,
  aoAbrirAviso,
}) {
  const router = useRouter();
  const avisar = useAvisar();
  // A parte aberta numa gaveta: o id fica enquanto ela desce, para não ficar vazia a meio
  const [editar, setEditar] = useState({ id: null, aberta: false });
  const aberta = editar.aberta ? editar.id : null;
  const setAberta = (id) => setEditar((atual) => (id ? { id, aberta: true } : { ...atual, aberta: false }));
  const [escolherAspeto, setEscolherAspeto] = useState(false);
  const [pedirMudanca, setPedirMudanca] = useState(false);
  const [versao, setVersao] = useState(0);
  const [mudou, setMudou] = useState(null);
  const idsDasPartes = useMemo(() => partes.map((parte) => parte.id), [partes]);
  const parte = editor.partes.find((cada) => cada.id === editar.id);
  const oSite = clinica ? 'o site' : 'o teu site';

  // Depois de guardar (ou de mudar as fotografias): o site volta a carregar, a parte pisca e os resumos atualizam-se
  function atualizar(qual) {
    setVersao((n) => n + 1);
    setMudou(qual);
    setTimeout(() => setMudou((atual) => (atual === qual ? null : atual)), 2600);
    router.refresh();
  }

  function guardou() {
    const qual = aberta;
    setAberta(null);
    vibrar(14);
    avisar(publicado ? `Guardado. ${clinica ? 'O site' : 'O teu site'} já mostra isto.` : `Guardado. Vai aparecer quando ${oSite} for publicado.`);
    atualizar(qual);
  }

  function fechar() {
    // As fotografias mudam sem «Guardar»: ao fechar, o site mostra-as
    if (aberta === 'fotografias') atualizar('fotografias');
    setAberta(null);
  }

  function escolher(acao) {
    vibrar(6);
    if (acao.parte) return setAberta(acao.parte);
    if (acao.horas) return irPara(vagas === 'nao' ? 'hoje' : 'horario');
    if (acao.aviso) return aoAbrirAviso();
    if (acao.pedir) return setPedirMudanca(true);
    if (acao.textos) document.getElementById('t-textos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return undefined;
  }

  return (
    <>
      <header className="m-topo">
        <h1 className="m-topo__titulo" id="t-site">
          {clinica ? 'O site' : 'O teu site'}
        </h1>
        {endereco && (
          <p className="m-endereco">
            <span>{endereco}</span>
            <button type="button" onClick={() => copiar(linkSite ? new URL(linkSite, window.location.origin).href : endereco, avisar, 'Endereço copiado.')}>
              Copiar
            </button>
          </p>
        )}
        {!publicado && <p className="m-topo__sub">Ainda não está no ar: é assim que vai ficar. O que mudares aqui entra quando for publicado.</p>}
      </header>
      <p className="m-dica-site">Toca numa parte do site para a mudar.</p>

      <JanelaDoSite
        ativa={ativa}
        endereco={endereco}
        linkSite={linkSite}
        partes={idsDasPartes}
        versao={versao}
        mudou={mudou}
        clinica={clinica}
        aoEscolher={escolher}
        aoAspeto={() => setEscolherAspeto(true)}
      />

      {estatisticas && <VisitasMeu resumo={estatisticas} clinica={clinica} />}

      <section className="m-bloco" aria-labelledby="t-editar">
        <h2 className="m-bloco__titulo" id="t-editar">
          {clinica ? 'Editar o site' : 'Editar o meu site'}
        </h2>
        <p className="m-bloco__texto">Ou parte a parte. Cada uma guarda-se à parte, e o site atualiza-se sozinho.</p>
        <div className="m-lista">
          {partes.map((cada) => (
            <button key={cada.id} type="button" className="m-linha" onClick={() => setAberta(cada.id)}>
              <span className="m-linha__texto">
                <strong>{cada.titulo}</strong>
                <small>{cada.resumo}</small>
              </span>
              {SETA}
            </button>
          ))}
        </div>
      </section>

      <section className="m-bloco" aria-labelledby="t-textos">
        <h2 className="m-bloco__titulo" id="t-textos">
          {clinica ? 'Os textos' : 'Os meus textos'}
        </h2>
        <p className="m-bloco__texto">
          {clinica ? 'Cada texto ganha uma página no site e ajuda a clínica a aparecer no Google.' : 'Cada texto ganha uma página no teu site e ajuda-te a aparecer no Google.'}
        </p>
        {textos.length > 0 ? (
          <div className="m-lista">
            {textos.map((texto) => (
              <a key={texto.id} className="m-linha" href={`/meu/textos/${texto.id}`}>
                <span className="m-linha__texto">
                  <strong>{texto.titulo}</strong>
                  <small>Escrito a {texto.data}</small>
                </span>
                {SETA}
              </a>
            ))}
          </div>
        ) : (
          <p className="m-nota">Ainda não há textos. Uma ideia para começar: responde a uma pergunta que te fazem muitas vezes nas primeiras consultas.</p>
        )}
        {textos.length < maximoTextos && (
          <a className="botao botao--contorno m-largo" href="/meu/textos/novo">
            {textos.length ? 'Escrever um texto' : 'Escrever o primeiro texto'}
          </a>
        )}
      </section>

      {mostrarRede && (
        <section className="m-bloco" aria-labelledby="t-rede">
          <h2 className="m-bloco__titulo" id="t-rede">
            Rede de colegas
          </h2>
          <p className="m-bloco__texto">
            {clinica
              ? 'Quando a clínica estiver sem vagas, o site indica colegas com vagas. Quando tiver vagas, pode aparecer nos sites de colegas cheios. Ninguém paga nem recebe por isso.'
              : 'Quando estiveres sem vagas, o teu site indica colegas com vagas. Quando tiveres vagas, podes aparecer nos sites de colegas cheios. Ninguém paga nem recebe por isso.'}
          </p>
          <div className="m-linha-interruptor">
            <span id="r-rede">Fazer parte da rede</span>
            <button type="button" className="m-interruptor" role="switch" aria-checked={rede === 'sim'} aria-labelledby="r-rede" disabled={ocupado} onClick={() => aoMudarRede(rede === 'sim' ? 'nao' : 'sim')} />
          </div>
          {rede === 'sim' && <ColegasIndicados inicial={indicados} comConvite={comConvite} clinica={clinica} />}
        </section>
      )}

      {dominio && (
        <div className="m-bloco m-bloco--componente">
          <DominioMeu {...dominio} />
        </div>
      )}

      <p className="m-fim">
        O nome, o título, a cédula, o registo na ERS e o NIF mudam-se connosco, para confirmarmos os dados.{' '}
        <button type="button" className="m-texto-botao" onClick={() => setPedirMudanca(true)}>
          Pedir uma mudança
        </button>
      </p>

      <Gaveta aberta={Boolean(aberta && parte)} aoFechar={fechar} titulo={parte?.titulo} texto={parte?.descricao} classe="m-gaveta--editar">
        {parte && <EditarParte parte={parte} editor={editor} clinica={clinica} publicado={publicado} linkSite={linkSite} aoGuardar={guardou} />}
      </Gaveta>

      <Gaveta aberta={escolherAspeto} aoFechar={() => setEscolherAspeto(false)} titulo="O aspeto do site" texto="O que queres mudar?">
        <div className="m-opcoes">
          {['aspeto', 'fotografias']
            .map((id) => editor.partes.find((cada) => cada.id === id))
            .filter(Boolean)
            .map((cada) => (
              <button
                key={cada.id}
                type="button"
                className="m-opcao m-opcao--seta"
                onClick={() => {
                  setEscolherAspeto(false);
                  setAberta(cada.id);
                }}
              >
                <span>
                  <strong>{cada.id === 'aspeto' ? 'O desenho e as cores' : cada.titulo}</strong>
                  <small>{cada.descricao}</small>
                </span>
              </button>
            ))}
        </div>
      </Gaveta>

      <Gaveta
        aberta={pedirMudanca}
        aoFechar={() => setPedirMudanca(false)}
        titulo="Pedir uma mudança"
        texto="O nome, o título, a cédula, o registo na ERS e o NIF mudam-se connosco: confirmamos os dados antes de irem para o site, como pede a Ordem. Diz-nos o que queres mudar, e respondemos no próprio dia útil."
        acoes={
          <a className="botao botao--tinta" href={linkAjudaDoSite} target="_blank" rel="noopener">
            Enviar mensagem
          </a>
        }
      />
    </>
  );
}
