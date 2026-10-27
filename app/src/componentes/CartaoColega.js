import { urlDoSite } from '@/lib/rede';

const VAGAS = { sim: 'Aceita novos pacientes', poucas: 'Poucas vagas', nao: 'Sem vagas de momento' };

const ondeAtende = (dados) => {
  const online = dados.online !== 'nao';
  if (dados.cidade && online) return `${dados.cidade} e online`;
  return dados.cidade || 'Online';
};

// Um profissional numa lista para pacientes: em "Colegas com vagas" (/rede) e no diretório (/psicologos)
export default function CartaoColega({ cliente, Titulo = 'h2' }) {
  const { dados } = cliente;
  const vagas = VAGAS[dados.vagas] ? dados.vagas : 'sim';
  const consulta = [dados.duracao && `Consultas de ${dados.duracao}`, dados.preco].filter(Boolean).join(' · ');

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
      {dados.areas?.length > 0 && <p className="colega__areas">{dados.areas.slice(0, 4).join(' · ')}</p>}
      <a className="botao botao--tinta botao--pequeno" href={urlDoSite(cliente)}>
        Ver o site
      </a>
    </li>
  );
}
