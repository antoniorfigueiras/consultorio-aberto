import { euros } from '@/lib/numeros/meta';

const numero = (valor) => new Intl.NumberFormat('pt-PT', { useGrouping: 'always' }).format(valor);
const porDiaDe = (valor) => new Intl.NumberFormat('pt-PT', { maximumFractionDigits: valor < 10 ? 1 : 0 }).format(valor);

// O estado de cada meta, com um sinal para a cor nunca ser a única pista (lib/numeros/metas.js, avaliar)
const ESTADOS = {
  cumprida: { sinal: '✓', nome: 'Cumprida', tom: 'bom' },
  'no-ritmo': { sinal: '▲', nome: 'No ritmo', tom: 'bom' },
  atras: { sinal: '▼', nome: 'Atrás', tom: 'atras' },
  cedo: { sinal: '•', nome: 'Ainda é cedo', tom: 'neutro' },
  falhada: { sinal: '✕', nome: 'Não chegou', tom: 'mau' },
  futura: { sinal: '•', nome: 'Por começar', tom: 'neutro' },
};

// A frase do ritmo: o que falta, por dia, e onde se chega ao ritmo de agora
function ritmo(meta, valor) {
  const falta = meta.alvo - meta.real;
  const porDia = meta.unidade === 'euros' ? `~${euros(meta.porDia)} por dia` : `~${porDiaDe(meta.porDia)} por dia`;
  if (meta.estado === 'cumprida') return meta.real > meta.alvo ? `Passou a meta em ${valor(meta.real - meta.alvo)}.` : 'Meta atingida.';
  if (meta.estado === 'falhada') return `Ficou a ${valor(falta)} da meta.`;
  if (meta.estado === 'futura') return '';
  if (meta.estado === 'cedo') return `Faltam ${valor(falta)}: ${porDia}.`;
  return `Ao ritmo de agora, chegas a ~${valor(meta.projecao)}.${meta.estado === 'atras' ? ` Para lá chegar: ${porDia}.` : ''}`;
}

/**
 * As metas de um mês (lib/numeros/metas.js, metasDoMes), com a barra, o estado e o ritmo. No Início e em /painel/metas.
 */
export default function MetasDoMes({ metas }) {
  return (
    <ul className="metas">
      {metas.map((meta) => {
        const estado = ESTADOS[meta.estado];
        const valor = (total) => (meta.unidade === 'euros' ? euros(total) : numero(total));
        return (
          <li key={meta.indicador} className="meta">
            <p className="meta__cabeca">
              <span className="meta__nome">{meta.nome}</span>
              <span className={`meta__estado meta__estado--${estado.tom}`}>
                <span aria-hidden="true">{estado.sinal}</span> {estado.nome}
              </span>
            </p>
            <p className="meta__numeros">
              <strong>{valor(meta.real)}</strong> de {valor(meta.alvo)}
              {meta.sugerida && <span className="meta__sugerida"> · sugerida pelo plano</span>}
            </p>
            <div className={`medidor medidor--${estado.tom}`} role="img" aria-label={`${valor(meta.real)} de ${valor(meta.alvo)}`}>
              <span className="medidor__barra" style={{ width: `${Math.min(1, meta.real / meta.alvo) * 100}%` }} />
            </div>
            {ritmo(meta, valor) && <p className="meta__ritmo">{ritmo(meta, valor)}</p>}
          </li>
        );
      })}
    </ul>
  );
}
