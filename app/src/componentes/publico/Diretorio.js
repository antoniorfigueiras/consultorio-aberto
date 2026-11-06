import { FILTROS_A_PARTIR_DE, palavrasDoDiretorio } from '@/lib/publico/diretorio';
import CartaoColega from './CartaoColega';

// Um endereço do diretório com os filtros escolhidos (os vazios ficam de fora)
const comFiltros = (destino, filtros) => {
  const pesquisa = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor)).toString();
  return pesquisa ? `${destino}?${pesquisa}` : destino;
};

function Lista({ titulo, profissionais }) {
  return (
    <>
      <h2 className="diretorio__titulo">{titulo}</h2>
      <ul className="colegas">
        {profissionais.map((cliente) => (
          <CartaoColega key={cliente.id} cliente={cliente} de="diretorio" Titulo="h3" />
        ))}
      </ul>
    </>
  );
}

/**
 * Filtros (onde, área e língua) e lista do diretório público de uma profissão.
 * atual: o filtro de onde ('' para todos, o slug da cidade ou 'online'). caminho: a página atual, para os outros filtros.
 * maisOnline: noutras cidades, mas com consultas online (só nas páginas de cada cidade).
 * linguas: as línguas além do português que alguém da lista fala; lingua: a escolhida. total: quantos há na página antes
 * dos filtros de área e de língua, que só aparecem a partir de FILTROS_A_PARTIR_DE (lib/publico/diretorio.js). A fila de onde só
 * aparece com mais do que um sítio por onde escolher.
 */
export default function Diretorio({ profissao, profissionais, maisOnline = [], cidades, temOnline, areas, area, linguas = [], lingua = '', atual, caminho, total }) {
  const p = palavrasDoDiretorio(profissao);
  const filtroOnde = (destino) => comFiltros(destino, { area, lingua });
  const filtrado = area ? `com a área «${area}» ` : lingua ? `com consultas em ${lingua.toLowerCase()} ` : '';
  const comFiltrosDeArea = total >= FILTROS_A_PARTIR_DE;
  const comOnde = cidades.length + (temOnline ? 1 : 0) >= 2;

  return (
    <>
      {comOnde && (
        <nav className="diretorio__filtro" aria-label="Onde">
          <a className="ficha" href={filtroOnde(p.caminho)} aria-current={atual === '' ? 'page' : undefined}>
            Todos
          </a>
          {cidades.map((cidade) => (
            <a key={cidade.slug} className="ficha" href={filtroOnde(`${p.caminho}/${cidade.slug}`)} aria-current={atual === cidade.slug ? 'page' : undefined}>
              {cidade.nome}
            </a>
          ))}
          {temOnline && (
            <a className="ficha" href={filtroOnde(`${p.caminho}/online`)} aria-current={atual === 'online' ? 'page' : undefined}>
              Online
            </a>
          )}
        </nav>
      )}

      {comFiltrosDeArea && areas.length > 0 && (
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

      {comFiltrosDeArea && linguas.length > 0 && (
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

      {profissionais.length ? (
        <Lista titulo={p.total(profissionais.length)} profissionais={profissionais} />
      ) : (
        <p className="grupo">
          Ainda não há {p.varios} {filtrado}aqui.{' '}
          {area ? <a href={comFiltros(caminho, { lingua })}>Ver todas as áreas</a> : lingua && <a href={caminho}>Ver todas as línguas</a>}
        </p>
      )}

      {maisOnline.length > 0 && <Lista titulo="Também dão consultas online" profissionais={maisOnline} />}

      <p className="nota-rede">
        Ninguém paga para aparecer nem para subir na lista: quem tem vagas aparece primeiro. As vagas são atualizadas pelos próprios {p.varios}.
      </p>
    </>
  );
}
