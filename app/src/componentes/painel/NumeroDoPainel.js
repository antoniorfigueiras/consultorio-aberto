/**
 * Um número do Início do painel, com a barra do caminho até à meta, se houver.
 * valor e de: "843 €" e "de 12 000 €"; progresso: quanto já se fez da meta (0 a 1); marca: onde o plano contava estar
 * hoje (0 a 1); medidor: o que a barra diz, por extenso, para os leitores de ecrã; detalhe e tom ('bom', 'atras' ou
 * 'neutro'): a frase de baixo, com um sinal (▲, ▼ ou ✓) no início, para a cor nunca ser a única pista.
 */
export default function NumeroDoPainel({ rotulo, valor, de = '', progresso, marca, medidor = '', detalhe = '', tom = 'neutro' }) {
  return (
    <div className="numero">
      <p className="numero__rotulo">{rotulo}</p>
      {/* O espaço fica fora do "de 12 000 €" (que não parte): é aí que a linha pode quebrar, num cartão estreito */}
      <p className="numero__valor">
        {valor}
        {de && ' '}
        {de && <span className="numero__de">{de}</span>}
      </p>
      {progresso !== undefined && (
        <div className="medidor" role="img" aria-label={medidor}>
          <span className="medidor__barra" style={{ width: `${Math.min(1, Math.max(0, progresso)) * 100}%` }} />
          {marca !== undefined && <span className="medidor__marca" style={{ left: `${Math.min(1, Math.max(0, marca)) * 100}%` }} />}
        </div>
      )}
      {detalhe && <p className={`numero__variacao numero__variacao--${tom}`}>{detalhe}</p>}
    </div>
  );
}
