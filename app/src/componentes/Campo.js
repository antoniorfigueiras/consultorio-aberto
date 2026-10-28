import { CAMPOS } from '@/lib/campos';

// Um campo de texto do questionário ou do editor, com rótulo, ajuda e erro ligados para os leitores de ecrã
export default function Campo({ nome, valorInicial = '', erro }) {
  const campo = CAMPOS[nome];
  const id = `campo-${nome}`;
  const idAjuda = `${id}-ajuda`;
  const idErro = `${id}-erro`;
  const descricao = [campo.ajuda && idAjuda, erro && idErro].filter(Boolean).join(' ') || undefined;
  const comum = {
    id,
    name: nome,
    defaultValue: valorInicial,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': descricao,
  };
  const multilinha = campo.multilinha || campo.lista || campo.paragrafos;
  const opcional = !campo.obrigatorio && <span className="campo__opcional"> (opcional)</span>;
  const ajuda = campo.ajuda && (
    <p className="campo__ajuda" id={idAjuda}>
      {campo.ajuda}
    </p>
  );
  const mensagemErro = erro && (
    <p className="campo__erro" id={idErro}>
      {erro}
    </p>
  );

  // Várias caixas (por exemplo, as línguas). Sem nenhuma marcada, fica o português.
  if (campo.escolhas) {
    const marcadas = Array.isArray(valorInicial) && valorInicial.length ? valorInicial : [campo.escolhas[0]];
    return (
      <fieldset className="campo campo--escolhas" aria-describedby={descricao}>
        <legend>
          {campo.rotulo}
          {opcional}
        </legend>
        {ajuda}
        <div className="escolhas">
          {campo.escolhas.map((opcao) => (
            <label key={opcao} className="escolha">
              <input type="checkbox" name={nome} value={opcao} defaultChecked={marcadas.includes(opcao)} />
              {opcao}
            </label>
          ))}
        </div>
        {mensagemErro}
      </fieldset>
    );
  }

  return (
    <div className="campo">
      <label htmlFor={id}>
        {campo.rotulo}
        {opcional}
      </label>
      {ajuda}
      {campo.opcoes ? (
        <select {...comum} defaultValue={valorInicial || campo.opcoes[0].valor}>
          {campo.opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.nome}
            </option>
          ))}
        </select>
      ) : multilinha ? (
        <textarea {...comum} rows={campo.paragrafos ? 8 : 4} />
      ) : (
        <input {...comum} type={campo.tipo ?? 'text'} autoComplete={campo.autocomplete} />
      )}
      {mensagemErro}
    </div>
  );
}
