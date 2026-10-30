const numero = (valor) => new Intl.NumberFormat('pt-PT').format(valor);
const percentagem = (parte, todo) => (todo ? `${new Intl.NumberFormat('pt-PT', { maximumFractionDigits: parte / todo < 0.1 ? 1 : 0 }).format((parte / todo) * 100)} %` : '—');

// Os passos de quem chega até pagar (visitas, /comecar, pedidos, pagamentos), com quantos passaram de cada passo para o
// seguinte. As barras medem-se pelo primeiro passo. passos: [{ nome, total }]
export default function Funil({ titulo, passos }) {
  const primeiro = Math.max(passos[0].total, 1);
  return (
    <div className="partes funil">
      <h3>{titulo}</h3>
      <ol>
        {passos.map((passo, i) => (
          <li key={passo.nome}>
            <span className="partes__nome">{passo.nome}</span>
            <span className="partes__valor">{numero(passo.total)}</span>
            <span className="partes__trilho" aria-hidden="true">
              <span className="partes__barra" style={{ width: `${(passo.total / primeiro) * 100}%` }} />
            </span>
            {i > 0 && <span className="funil__taxa">{percentagem(passo.total, passos[i - 1].total)} de quem chegou ao passo anterior</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
