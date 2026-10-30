const numero = (valor) => new Intl.NumberFormat('pt-PT').format(valor);

// Lista com uma barra de proporção (uma só cor): de onde vêm as visitas, como te contactaram, os textos mais lidos (na
// app) e, no painel, de onde vêm os inscritos e os pedidos. itens: [{ nome, total }]
export default function Partes({ titulo, itens }) {
  if (!itens.length) return null;
  const maximo = Math.max(...itens.map((item) => item.total), 1);
  return (
    <div className="partes">
      <h3>{titulo}</h3>
      <ul>
        {itens.map((item) => (
          <li key={item.nome}>
            <span className="partes__nome">{item.nome}</span>
            <span className="partes__valor">{numero(item.total)}</span>
            <span className="partes__trilho" aria-hidden="true">
              <span className="partes__barra" style={{ width: `${(item.total / maximo) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
