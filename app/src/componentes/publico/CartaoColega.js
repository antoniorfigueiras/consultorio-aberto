import { horasLivresDe } from '@/lib/agenda/agenda';
import { diaPorExtenso } from '@/lib/agenda/disponibilidade';
import { nomeWebp } from '@/lib/imagens/fotografias';
import { clienteComIdentidade, nomesDaEquipa, profissoes } from '@/lib/sites/modelo';
import { daProfissao } from '@/lib/pedido/profissao';
import { ligacaoComOrigem, ondeAtende, urlDoSite } from '@/lib/publico/rede';
import { identidadeDoSite } from '@/lib/sites/identidade/index.js';

const VAGAS = { sim: 'Aceita novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

const outrasLinguas = (dados) => (dados.linguas ?? []).filter((nome) => nome !== 'Português').map((nome) => (nome === 'Língua Gestual Portuguesa' ? nome : nome.toLowerCase()));

// A cara do cartão: a fotografia do site (a versão WebP pequena, pública depois de publicado) ou, sem ela, o monograma
// do site, nas cores dele (o mesmo do favicon). Numa clínica não há retrato: o monograma. Também para a app, que mostra
// o cartão antes de publicado (publicado: false, com a fotografia original, que só o próprio vê): { src, monograma } ou null.
export function rostoDe(cliente, { publicado = true } = {}) {
  const { dados } = cliente;
  if (dados.fotografia && dados.tipo !== 'clinica') return { src: `/api/fotografias/${publicado ? nomeWebp(dados.fotografia, 480) : dados.fotografia}`, monograma: false };
  const monograma = identidadeDoSite(clienteComIdentidade(cliente).dados)?.favicon;
  return monograma ? { src: `data:image/svg+xml,${encodeURIComponent(monograma)}`, monograma: true } : null;
}

function Rosto({ cliente }) {
  const rosto = rostoDe(cliente);
  if (!rosto) return null;
  if (rosto.monograma) return <img className="colega__rosto colega__rosto--monograma" src={rosto.src} alt="" width="72" height="72" />;
  return <img className="colega__rosto" src={rosto.src} alt="" width="72" height="72" loading="lazy" decoding="async" />;
}

// Uma lista de profissionais de saúde também é publicidade em saúde: a cédula, quem a emite e o registo na ERS vão em
// cada cartão (Regulamento da ERS n.º 1058/2016). Numa clínica, as cédulas são da equipa (estão no site dela): o cartão
// diz quantos são e o registo na ERS.
export function identificacaoDe(dados) {
  const ordem = profissoes()[dados.profissao]?.ordem;
  const quantos = dados.equipa?.length ?? 0;
  const nomes = dados.tipo === 'clinica' ? nomesDaEquipa(dados) : null;
  return [
    nomes ? `Clínica com ${quantos} ${quantos === 1 ? nomes.masculino : nomes.plural}` : `Cédula profissional n.º ${dados.cedula}${ordem ? `, ${ordem}` : ''}`,
    dados.ers && `Registo na ERS n.º ${dados.ers}`,
  ]
    .filter(Boolean)
    .join(' · ');
}

// Um profissional numa lista para pacientes: em "Colegas com vagas" (/rede) e nos diretórios (/psicologos, /nutricionistas, ...).
// de: de que lista vem a visita (rede ou diretorio), para as estatísticas do site dele. comum: na rede, as áreas que
// partilha com quem está cheio (lib/publico/rede.js), em destaque no lugar das áreas.
export default function CartaoColega({ cliente, de, Titulo = 'h2', comum = [] }) {
  const { dados } = cliente;
  // «Não mostrar» (oculto): o cartão não diz nada sobre as vagas
  const vagas = VAGAS[dados.vagas] || dados.vagas === 'oculto' ? dados.vagas : 'sim';
  const consulta = [dados.duracao && `${daProfissao(dados.profissao).sessoes} de ${dados.duracao}`, dados.preco].filter(Boolean).join(' · ');
  const linguas = outrasLinguas(dados);
  const [proximo] = vagas === 'nao' ? [] : horasLivresDe(dados);
  const identificacao = identificacaoDe(dados);

  return (
    <li className="colega">
      <div className="colega__cabeca">
        <Rosto cliente={cliente} />
        <div className="colega__quem">
          <Titulo>{dados.nome}</Titulo>
          <p className="colega__titulo">
            {dados.titulo} · {ondeAtende(dados)}
          </p>
          {VAGAS[vagas] && <span className={`estado-vagas estado-vagas--${vagas}`}>{VAGAS[vagas]}</span>}
        </div>
      </div>
      {comum.length > 0 ? (
        <p className="colega__comum">
          <span>Também trabalha com</span> {comum.join(' · ')}
        </p>
      ) : (
        dados.areas?.length > 0 && <p className="colega__areas">{dados.areas.slice(0, 4).join(' · ')}</p>
      )}
      {proximo && (
        <p className="colega__horario">
          Próximo horário livre: {diaPorExtenso(proximo.dia)}, às {proximo.hora}
        </p>
      )}
      {consulta && <p className="colega__titulo">{consulta}</p>}
      {linguas.length > 0 && <p className="colega__titulo">Também em {new Intl.ListFormat('pt-PT', { type: 'conjunction' }).format(linguas)}</p>}
      <a className="botao botao--tinta botao--pequeno colega__ver" href={ligacaoComOrigem(urlDoSite(cliente), de)}>
        Ver o site
      </a>
      <p className="colega__cedula">{identificacao}</p>
    </li>
  );
}
