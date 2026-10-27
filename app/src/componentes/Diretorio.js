import CartaoColega from './CartaoColega';

const total = (n) => (n === 1 ? '1 psicólogo' : `${n} psicólogos`);

function Lista({ titulo, psicologos }) {
  return (
    <>
      <h2 className="diretorio__titulo">{titulo}</h2>
      <ul className="colegas">
        {psicologos.map((cliente) => (
          <CartaoColega key={cliente.id} cliente={cliente} Titulo="h3" />
        ))}
      </ul>
    </>
  );
}

/**
 * Filtros (onde e área) e lista do diretório público.
 * atual: o filtro de onde ('' para todos, o slug da cidade ou 'online'). caminho: a página atual, para o filtro da área.
 * maisOnline: noutras cidades, mas com consultas online (só nas páginas de cada cidade).
 */
export default function Diretorio({ psicologos, maisOnline = [], cidades, temOnline, areas, area, atual, caminho }) {
  const comArea = (destino) => (area ? `${destino}?area=${encodeURIComponent(area)}` : destino);

  return (
    <>
      <nav className="diretorio__filtro" aria-label="Onde">
        <a className="ficha" href={comArea('/psicologos')} aria-current={atual === '' ? 'page' : undefined}>
          Todos
        </a>
        {cidades.map((cidade) => (
          <a key={cidade.slug} className="ficha" href={comArea(`/psicologos/${cidade.slug}`)} aria-current={atual === cidade.slug ? 'page' : undefined}>
            {cidade.nome}
          </a>
        ))}
        {temOnline && (
          <a className="ficha" href={comArea('/psicologos/online')} aria-current={atual === 'online' ? 'page' : undefined}>
            Online
          </a>
        )}
      </nav>

      {areas.length > 0 && (
        <nav className="diretorio__filtro" aria-label="Área">
          <a className="ficha ficha--pequena" href={caminho} aria-current={!area ? 'page' : undefined}>
            Todas as áreas
          </a>
          {areas.map((nome) => (
            <a key={nome} className="ficha ficha--pequena" href={`${caminho}?area=${encodeURIComponent(nome)}`} aria-current={area === nome ? 'page' : undefined}>
              {nome}
            </a>
          ))}
        </nav>
      )}

      {psicologos.length ? (
        <Lista titulo={total(psicologos.length)} psicologos={psicologos} />
      ) : (
        <p className="grupo">
          Ainda não há psicólogos {area ? `com a área «${area}» ` : ''}aqui.{' '}
          {area && <a href={caminho}>Ver todas as áreas</a>}
        </p>
      )}

      {maisOnline.length > 0 && <Lista titulo="Também dão consultas online" psicologos={maisOnline} />}

      <p className="nota-rede">
        Ninguém paga para aparecer nem para subir na lista: quem tem vagas aparece primeiro. As vagas são atualizadas pelos próprios psicólogos.
      </p>
    </>
  );
}
