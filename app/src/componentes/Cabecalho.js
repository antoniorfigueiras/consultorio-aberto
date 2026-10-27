export default function Cabecalho({ ligacao = '/', children }) {
  return (
    <header className="cabecalho">
      <a href={ligacao}>
        <img src="/recursos/partilhado/marca/logotipo-claro.svg" alt="Consultório Aberto" />
      </a>
      {children}
    </header>
  );
}
