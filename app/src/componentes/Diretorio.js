import CartaoColega from './CartaoColega';

const total = (n) => (n === 1 ? '1 psicólogo' : `${n} psicólogos`);

// Um endereço do diretório com os filtros escolhidos (os vazios ficam de fora)
const comFiltros = (destino, filtros) => {
  const pesquisa = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor)).toString();
  return pesquisa ? `${destino}?${pesquisa}` : destino;
};

function Lista({ titulo, psicologos }) {
  return (
    <>
      <h2 className="diretorio__titulo">{titulo}</h2>
      <ul className="colegas">
        {psicologos.map((cliente) => (
          <CartaoColega key={cliente.id} cliente={cliente} de="diretorio" Titulo="h3" />
        ))}
      </ul>
    </>
  );
}

/**
 * Filtros (onde, área e língua) e lista do diretório público.
 * atual: o filtro de onde ('' para todos, o slug da cidade ou 'online'). caminho: a página atual, para os outros filtros.
 * maisOnline: noutras cidades, mas com consultas online (só nas páginas de cada cidade).
 * linguas: as línguas além do português que alguém da lista fala; lingua: a escolhida.
 */
export default function Diretorio({ psicologos, maisOnline = [], cidades, temOnline, areas, area, linguas = [], lingua = '', atual, caminho }) {
  const filtroOnde = (destino) => comFiltros(destino, { area, lingua });
  const filtrado = area ? `com a área «${area}» ` : lingua ? `com consultas em ${lingua.toLowerCase()} ` : '';

  return (
    <>
      <nav className="diretorio__filtro" aria-label="Onde">
        <a className="ficha" href={filtroOnde('/psicologos')} aria-current={atual === '' ? 'page' : undefined}>
          Todos
        </a>
        {cidades.map((cidade) => (
          <a key={cidade.slug} className="ficha" href={filtroOnde(`/psicologos/${cidade.slug}`)} aria-current={atual === cidade.slug ? 'page' : undefined}>
            {cidade.nome}
          </a>
        ))}
        {temOnline && (
          <a className="ficha" href={filtroOnde('/psicologos/online')} aria-current={atual === 'online' ? 'page' : undefined}>
            Online
          </a>
        )}
      </nav>

      {areas.length > 0 && (
        <nav className="diretorio__filtro" aria-label="Área">
          <a className="ficha ficha--pequena" href={comFiltros(caminho, { lingua })} aria-current={!area ? 'page' : undefined}>
            Todas as áreas
          </a>
          {areas.map((nome) => (
            <a key={nome} className="ficha ficha--pequena" href={comFiltros(caminho, { area: nome, lingua })} aria-current={area === nome ? 'page' : undefined}>
              {nome}
            </a>
          ))}
        </nav>
      )}

      {linguas.length > 0 && (
        <nav className="diretorio__filtro" aria-label="Língua das consultas">
          <a className="ficha ficha--pequena" href={comFiltros(caminho, { area })} aria-current={!lingua ? 'page' : undefined}>
            Todas as línguas
          </a>
          {linguas.map((nome) => (
            <a key={nome} className="ficha ficha--pequena" href={comFiltros(caminho, { area, lingua: nome })} aria-current={lingua === nome ? 'page' : undefined}>
              {nome}
            </a>
          ))}
        </nav>
      )}

      {psicologos.length ? (
        <Lista titulo={total(psicologos.length)} psicologos={psicologos} />
      ) : (
        <p className="grupo">
          Ainda não há psicólogos {filtrado}aqui.{' '}
          {area ? <a href={comFiltros(caminho, { lingua })}>Ver todas as áreas</a> : lingua && <a href={caminho}>Ver todas as línguas</a>}
        </p>
      )}

      {maisOnline.length > 0 && <Lista titulo="Também dão consultas online" psicologos={maisOnline} />}

      <p className="nota-rede">
        Ninguém paga para aparecer nem para subir na lista: quem tem vagas aparece primeiro. As vagas são atualizadas pelos próprios psicólogos.
      </p>
    </>
  );
}
