import { diaPorExtenso, horariosFuturos } from '@/lib/disponibilidade';
import { nomesDaEquipa, profissoes } from '@/lib/modelo';
import { daProfissao } from '@/lib/profissao';
import { ligacaoComOrigem, urlDoSite } from '@/lib/rede';

const VAGAS = { sim: 'Aceita novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

const ondeAtende = (dados) => {
  const online = dados.online !== 'nao';
  if (dados.cidade && online) return `${dados.cidade} e online`;
  return dados.cidade || 'Online';
};

const outrasLinguas = (dados) => (dados.linguas ?? []).filter((nome) => nome !== 'Português').map((nome) => (nome === 'Língua Gestual Portuguesa' ? nome : nome.toLowerCase()));

// Um profissional numa lista para pacientes: em "Colegas com vagas" (/rede) e nos diretórios (/psicologos, /nutricionistas, ...).
// de: de que lista vem a visita (rede ou diretorio), para as estatísticas do site dele.
export default function CartaoColega({ cliente, de, Titulo = 'h2' }) {
  const { dados } = cliente;
  const vagas = VAGAS[dados.vagas] ? dados.vagas : 'sim';
  const consulta = [dados.duracao && `${daProfissao(dados.profissao).sessoes} de ${dados.duracao}`, dados.preco].filter(Boolean).join(' · ');
  const linguas = outrasLinguas(dados);
  const [proximo] = vagas === 'nao' ? [] : horariosFuturos(dados.horariosLivres);
  // Uma lista de profissionais de saúde também é publicidade em saúde: a cédula, quem a emite e o registo na ERS
  // vão em cada cartão (Regulamento da ERS n.º 1058/2016)
  const ordem = profissoes()[dados.profissao]?.ordem;
  // Numa clínica, as cédulas são da equipa (estão no site dela): o cartão diz quantos são e o registo na ERS
  const clinica = dados.tipo === 'clinica';
  const quantos = dados.equipa?.length ?? 0;
  const nomes = clinica ? nomesDaEquipa(dados) : null;
  const identificacao = [
    clinica ? `Clínica com ${quantos} ${quantos === 1 ? nomes.masculino : nomes.plural}` : `Cédula profissional n.º ${dados.cedula}${ordem ? `, ${ordem}` : ''}`,
    dados.ers && `Registo na ERS n.º ${dados.ers}`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <li className="colega">
      <div className="colega__topo">
        <Titulo>{dados.nome}</Titulo>
        <span className={`estado-vagas estado-vagas--${vagas}`}>{VAGAS[vagas]}</span>
      </div>
      <p className="colega__titulo">
        {dados.titulo} · {ondeAtende(dados)}
      </p>
      {consulta && <p className="colega__titulo">{consulta}</p>}
      {linguas.length > 0 && <p className="colega__titulo">Também em {new Intl.ListFormat('pt-PT', { type: 'conjunction' }).format(linguas)}</p>}
      {dados.areas?.length > 0 && <p className="colega__areas">{dados.areas.slice(0, 4).join(' · ')}</p>}
      <p className="colega__cedula">{identificacao}</p>
      {proximo && (
        <p className="colega__horario">
          Próximo horário livre: {diaPorExtenso(proximo.dia)}, às {proximo.hora}
        </p>
      )}
      <a className="botao botao--tinta botao--pequeno" href={ligacaoComOrigem(urlDoSite(cliente), de)}>
        Ver o site
      </a>
    </li>
  );
}
