// As bandeiras dos países da lista dos indicativos (lib/pedido/telefone.js), em SVG simplificado para o tamanho pequeno (20 por
// 14 px). Os emojis de bandeira não servem: no Windows aparecem como duas letras. Os brasões e os escudos ficam de fora.

const listras = (cores, vertical = false) =>
  cores.map((cor, i) => {
    const tamanho = (vertical ? 30 : 20) / cores.length;
    return vertical ? <rect key={i} x={i * tamanho} width={tamanho} height="20" fill={cor} /> : <rect key={i} y={i * tamanho} width="30" height={tamanho} fill={cor} />;
  });

const estrela = (x, y, r, cor) => {
  const pontas = Array.from({ length: 10 }, (_, i) => {
    const angulo = (Math.PI / 5) * i - Math.PI / 2;
    const raio = i % 2 ? r * 0.45 : r;
    return `${(x + raio * Math.cos(angulo)).toFixed(2)},${(y + raio * Math.sin(angulo)).toFixed(2)}`;
  });
  return <polygon points={pontas.join(' ')} fill={cor} />;
};

const DESENHOS = {
  '+351': (
    <>
      <rect width="12" height="20" fill="#046A38" />
      <rect x="12" width="18" height="20" fill="#DA291C" />
      <circle cx="12" cy="10" r="4.4" fill="#FFE900" />
      <rect x="10.1" y="7.4" width="3.8" height="5" rx="1.6" fill="#FFFFFF" stroke="#DA291C" strokeWidth="0.9" />
    </>
  ),
  '+49': listras(['#000000', '#DD0000', '#FFCE00']),
  '+244': (
    <>
      {listras(['#CC092F', '#000000'])}
      <path d="M12.2 12.6a3.6 3.6 0 1 1 5.6 0" fill="none" stroke="#FFCB00" strokeWidth="1.3" />
      {estrela(15, 9.4, 1.6, '#FFCB00')}
    </>
  ),
  '+32': listras(['#000000', '#FDDA24', '#EF3340'], true),
  '+55': (
    <>
      <rect width="30" height="20" fill="#009C3B" />
      <polygon points="15,2.4 27.6,10 15,17.6 2.4,10" fill="#FFDF00" />
      <circle cx="15" cy="10" r="4.6" fill="#002776" />
      <path d="M10.5 9.1q4.6-1.7 9 0.9" fill="none" stroke="#FFFFFF" strokeWidth="0.9" />
    </>
  ),
  '+238': (
    <>
      <rect width="30" height="20" fill="#003893" />
      <rect y="10" width="30" height="5" fill="#FFFFFF" />
      <rect y="11.67" width="30" height="1.66" fill="#CF2027" />
      {Array.from({ length: 10 }, (_, i) => {
        const angulo = (Math.PI / 5) * i;
        return <circle key={i} cx={(11.3 + 4.3 * Math.cos(angulo)).toFixed(2)} cy={(12.5 + 4.3 * Math.sin(angulo)).toFixed(2)} r="0.75" fill="#F7D116" />;
      })}
    </>
  ),
  '+34': (
    <>
      <rect width="30" height="20" fill="#AA151B" />
      <rect y="5" width="30" height="10" fill="#F1BF00" />
    </>
  ),
  '+1': (
    <>
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} y={(i * 20) / 13} width="30" height={20 / 13} fill={i % 2 ? '#FFFFFF' : '#B22234'} />
      ))}
      <rect width="13" height={(7 * 20) / 13} fill="#3C3B6E" />
      {[2.2, 5.4, 8.6].flatMap((y) => [2.2, 5.4, 8.6, 11].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.6" fill="#FFFFFF" />))}
    </>
  ),
  '+33': listras(['#002654', '#FFFFFF', '#ED2939'], true),
  '+353': listras(['#169B62', '#FFFFFF', '#FF883E'], true),
  '+39': listras(['#009246', '#FFFFFF', '#CE2B37'], true),
  '+352': listras(['#EF3340', '#FFFFFF', '#00A3E0']),
  '+258': (
    <>
      <rect width="30" height="6.4" fill="#007168" />
      <rect y="6.4" width="30" height="7.2" fill="#FFFFFF" />
      <rect y="7.1" width="30" height="5.8" fill="#000000" />
      <rect y="13.6" width="30" height="6.4" fill="#FCE100" />
      <polygon points="0,0 13,10 0,20" fill="#D21034" />
      {estrela(4.6, 10, 2.4, '#FCE100')}
    </>
  ),
  '+31': listras(['#AE1C28', '#FFFFFF', '#21468B']),
  '+44': (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0 30 20M30 0 0 20" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0 0 30 20M30 0 0 20" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M15 0v20M0 10h30" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M15 0v20M0 10h30" stroke="#C8102E" strokeWidth="3.6" />
    </>
  ),
  '+41': (
    <>
      <rect width="30" height="20" fill="#DA291C" />
      <rect x="13" y="4" width="4" height="12" fill="#FFFFFF" />
      <rect x="9" y="8" width="12" height="4" fill="#FFFFFF" />
    </>
  ),
};

/** A bandeira do país de um indicativo (só decoração: o nome do país está ao lado). */
export default function Bandeira({ indicativo }) {
  const desenho = DESENHOS[indicativo];
  if (!desenho) return null;
  return (
    <span className="bandeira" aria-hidden="true">
      <svg viewBox="0 0 30 20" width="20" height="14" preserveAspectRatio="xMidYMid slice" focusable="false">
        {desenho}
      </svg>
    </span>
  );
}
