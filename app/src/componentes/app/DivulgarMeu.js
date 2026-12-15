'use client';

import ConviteMeu from './ConviteMeu';
import GoogleMapsMeu from './GoogleMapsMeu';
import ImagemParaPartilhar from './ImagemParaPartilhar';
import PaginaPrincipalMeu from './PaginaPrincipalMeu';
import { vibrar } from './animar';

// Como nos diretórios (componentes/publico/CartaoColega.js)
const VAGAS_NO_DIRETORIO = { sim: 'Aceita novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

/**
 * O cartão do diretório, como os pacientes o veem (componentes/publico/CartaoColega.js), com as vagas de agora. Fora do
 * diretório, fica apagado.
 */
function Anuncio({ anuncio, vagas, fora, clinica }) {
  return (
    <figure className={`m-anuncio${fora ? ' m-anuncio--fora' : ''}`}>
      <figcaption className="m-legenda">{fora ? 'Não aparece no diretório' : 'Assim, no diretório'}</figcaption>
      <div className="colega" aria-hidden={fora}>
        <div className="colega__cabeca">
          {anuncio.rosto && <img className={`colega__rosto${anuncio.rosto.monograma ? ' colega__rosto--monograma' : ''}`} src={anuncio.rosto.src} alt="" width="72" height="72" />}
          <div className="colega__quem">
            <p className="m-anuncio__nome">{anuncio.nome}</p>
            <p className="colega__titulo">{anuncio.titulo}</p>
            {VAGAS_NO_DIRETORIO[vagas] && <span className={`estado-vagas estado-vagas--${vagas}`}>{VAGAS_NO_DIRETORIO[vagas]}</span>}
          </div>
        </div>
        {anuncio.areas && <p className="colega__areas">{anuncio.areas}</p>}
        <span className="botao botao--tinta botao--pequeno colega__ver">Ver o site</span>
        <p className="colega__cedula">{anuncio.identificacao}</p>
      </div>
      {fora && <p className="m-anuncio__fora">{clinica ? 'O site fica igual: só deixa de aparecer na lista.' : 'O teu site fica igual: só deixas de aparecer na lista.'}</p>}
    </figure>
  );
}

// O código QR e o monograma vêm do servidor (lib/documentos/imprimir.js e lib/sites/pecas.js): SVG feito por nós
const Svg = ({ svg, className }) => <span className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />;

/** Um cartão de visita em miniatura, com os dados e o código QR verdadeiros */
function CartaoDeVisita({ papel, grafica = false }) {
  return (
    <span className={`m-cartao${grafica ? ' m-cartao--grafica' : ''}`}>
      <span className="m-cartao__texto">
        <span className="m-cartao__nome">{papel.nome}</span>
        <span className="m-cartao__titulo">{papel.titulo}</span>
        <span className="m-cartao__dados">
          {papel.linhas.map((linha) => (
            <span key={linha}>{linha}</span>
          ))}
        </span>
      </span>
      <Svg className="m-cartao__qr" svg={papel.qr} />
    </span>
  );
}

function Cartaz({ papel }) {
  return (
    <span className="m-cartaz">
      <Svg className="m-cartaz__monograma" svg={papel.monograma} />
      <span className="m-cartaz__titulo">
        Marque a sua <em>consulta</em>
      </span>
      <Svg className="m-cartaz__qr" svg={papel.qr} />
      <span className="m-cartaz__pe">
        {papel.nome}
        <br />
        {papel.endereco}
      </span>
    </span>
  );
}

const PAPEIS = [
  { peca: 'cartoes', nome: 'Cartões de visita', ajuda: '10 por folha A4', objeto: (papel) => <CartaoDeVisita papel={papel} /> },
  { peca: 'cartao-grafica', nome: 'Cartão para a gráfica', ajuda: 'Com as marcas de corte', objeto: (papel) => <CartaoDeVisita papel={papel} grafica /> },
  { peca: 'cartaz-qr', nome: 'Cartaz com código QR', ajuda: 'Para a sala de espera', objeto: (papel) => <Cartaz papel={papel} /> },
];

/**
 * «Divulgar», na app (pesquisa/app/prototipo.html): a imagem das vagas, o Google Maps, o diretório (com o cartão como os
 * pacientes o veem), os cartões e o cartaz para imprimir, o convite a colegas e, para os fundadores que autorizaram, a
 * página principal. ativa: a aba já se abriu (a imagem das vagas só se faz depois).
 */
export default function DivulgarMeu({ ativa, clinica, publicado, vagas, diretorio, aoMudarDiretorio, ocupado, partilha, anuncio, papel, google, convite, fraseNaPaginaPrincipal, irPara }) {
  const fora = diretorio === 'nao';
  const oSite = clinica ? 'o site' : 'o teu site';

  return (
    <>
      <header className="m-topo">
        <h1 className="m-topo__titulo" id="t-divulgar">
          Divulgar
        </h1>
        <p className="m-topo__sub">
          {clinica ? 'Para a clínica chegar a quem procura. Tudo já vai com os dados dela.' : 'Para chegares a quem procura. Tudo já vai com os teus dados.'}
        </p>
      </header>

      <ImagemParaPartilhar dados={partilha} vagas={vagas} ativa={ativa} clinica={clinica} irPara={irPara} />

      {google && google.inicial.estado !== 'cliente' && (
        <div className="m-bloco m-bloco--componente">
          <GoogleMapsMeu {...google} />
        </div>
      )}

      <section className="m-bloco" aria-labelledby="t-diretorio">
        <h2 className="m-bloco__titulo" id="t-diretorio">
          No diretório
        </h2>
        <p className="m-bloco__texto">
          {clinica
            ? 'Os pacientes procuram por cidade e por área. Aparecem o nome da clínica, o título, a cidade, as áreas e as vagas, com a ligação para o site.'
            : 'Os pacientes procuram por cidade e por área. Aparecem o teu nome, o título, a cidade, as áreas e as vagas, com a ligação para o teu site.'}
          {!publicado && ` Só aparece depois de ${oSite} estar no ar.`}
        </p>
        <div className="m-linha-interruptor">
          <span id="r-diretorio">Aparecer no diretório</span>
          <button
            type="button"
            className="m-interruptor"
            role="switch"
            aria-checked={!fora}
            aria-labelledby="r-diretorio"
            disabled={ocupado}
            onClick={() => {
              vibrar(10);
              aoMudarDiretorio(fora ? 'sim' : 'nao');
            }}
          />
        </div>
        {anuncio && <Anuncio anuncio={anuncio} vagas={vagas} fora={fora} clinica={clinica} />}
      </section>

      {papel && (
        <section className="m-bloco" aria-labelledby="t-papeis">
          <h2 className="m-bloco__titulo" id="t-papeis">
            Cartões e cartaz
          </h2>
          <p className="m-bloco__texto">{`Prontos a imprimir, com o código QR ${clinica ? 'do site' : 'do teu site'}. Abrem numa página nova, onde se imprimem ou se guardam em PDF.`}</p>
          <div className="m-papeis">
            {PAPEIS.map((cada) => (
              <a key={cada.peca} className="m-papel" href={`/meu/imprimir/${cada.peca}`} target="_blank" rel="noopener" style={papel.cores}>
                <span className="m-papel__objeto" aria-hidden="true">
                  {cada.objeto(papel)}
                </span>
                <strong>{cada.nome}</strong>
                <small>{cada.ajuda}</small>
              </a>
            ))}
          </div>
        </section>
      )}

      {convite && <ConviteMeu {...convite} />}

      {fraseNaPaginaPrincipal && (
        <div className="m-bloco m-bloco--componente">
          <PaginaPrincipalMeu frase={fraseNaPaginaPrincipal} />
        </div>
      )}
    </>
  );
}
