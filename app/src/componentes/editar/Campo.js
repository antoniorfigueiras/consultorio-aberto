'use client';

import { useRef, useState } from 'react';
import { CAMPOS } from '@/lib/pedido/campos';

// Os tipos que só servem para validar (o NIF, o ano e o domínio) não existem no HTML: no browser são texto, com o teclado certo.
// Como type="nif", o campo ficava sem o estilo dos outros (o CSS escolhe-os pelo type).
const ATRIBUTOS_DO_TIPO = {
  nif: { type: 'text', inputMode: 'numeric' },
  ano: { type: 'text', inputMode: 'numeric' },
  dominio: { type: 'text', inputMode: 'url', autoCapitalize: 'none', spellCheck: false },
};

// Um campo de texto do questionário ou do editor, com rótulo, ajuda e erro ligados para os leitores de ecrã. versoes:
// textos feitos (por exemplo, as frases de abertura da biblioteca, lib/textos/textosDoSite.js), que "Outra versão" põe no
// campo, um a um; o campo continua a escrever-se à mão.
// palavras: muda o rótulo e a ajuda (na app, «sessões» na fisioterapia e na terapia da fala, lib/pedido/partesDoSite.js).
// marcador: o texto em cinzento quando está em branco (o texto de sempre, que o site mostra). ocultavel: o campo é um
// texto que o site mostra mesmo em branco (lib/pedido/campos.js, TEXTOS_OCULTAVEIS), e leva «Mostrar no site»; oculto:
// se está tirado do site. Quem guarda lê-os com textosOcultosDoFormulario.
export default function Campo({ nome, valorInicial = '', erro, versoes = [], palavras = null, marcador = '', ocultavel = false, oculto = false }) {
  const campo = palavras ? { ...CAMPOS[nome], rotulo: palavras(CAMPOS[nome].rotulo), ajuda: CAMPOS[nome].ajuda && palavras(CAMPOS[nome].ajuda) } : CAMPOS[nome];
  const elemento = useRef(null);
  const [versao, setVersao] = useState(0);
  const outraVersao = () => {
    const atual = elemento.current?.value.trim() ?? '';
    const seguinte = (versoes.indexOf(atual) + 1) % versoes.length;
    elemento.current.value = versoes[seguinte];
    elemento.current.dispatchEvent(new Event('input', { bubbles: true }));
    setVersao(seguinte + 1);
  };
  // Nas listas com descrição (o estilo e a letra), cada opção diz só o nome, que cabe no telemóvel, e a descrição da
  // escolhida aparece por baixo
  const [escolhida, setEscolhida] = useState(valorInicial || campo.opcoes?.[0].valor);
  const descricaoEscolhida = campo.opcoes?.find((opcao) => opcao.valor === escolhida)?.descricao;
  const id = `campo-${nome}`;
  const idAjuda = `${id}-ajuda`;
  const idErro = `${id}-erro`;
  const idDescricao = `${id}-descricao`;
  const descricao = [campo.ajuda && idAjuda, descricaoEscolhida && idDescricao, erro && idErro].filter(Boolean).join(' ') || undefined;
  const comum = {
    id,
    ref: elemento,
    name: nome,
    defaultValue: valorInicial,
    'aria-invalid': erro ? true : undefined,
    'aria-describedby': descricao,
    ...(marcador ? { placeholder: marcador } : {}),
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
        <select {...comum} defaultValue={valorInicial || campo.opcoes[0].valor} onChange={(evento) => setEscolhida(evento.target.value)}>
          {campo.opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.nome}
            </option>
          ))}
        </select>
      ) : multilinha ? (
        <textarea {...comum} rows={campo.paragrafos ? 8 : 4} />
      ) : (
        <input {...comum} {...(ATRIBUTOS_DO_TIPO[campo.tipo] ?? { type: campo.tipo ?? 'text' })} autoComplete={campo.autocomplete} />
      )}
      {versoes.length > 0 && (
        <div className="campo__versoes">
          <button type="button" className="botao botao--texto botao--pequeno" onClick={outraVersao}>
            Outra versão<span className="escondido"> de {campo.rotulo.toLowerCase()}</span>
          </button>
          <span className="campo__versao" aria-live="polite">
            {versao ? `Versão ${versao} de ${versoes.length}` : ''}
          </span>
        </div>
      )}
      {descricaoEscolhida && (
        <p className="campo__ajuda" id={idDescricao} aria-live="polite">
          {descricaoEscolhida}
        </p>
      )}
      {ocultavel && (
        <>
          <input type="hidden" name="textosOcultaveis" value={nome} />
          <label className="interruptor campo__mostrar">
            <input type="checkbox" role="switch" name="mostrarNoSite" value={nome} defaultChecked={!oculto} />
            <span className="interruptor__trilho" aria-hidden="true" />
            <span>Mostrar no site</span>
          </label>
        </>
      )}
      {mensagemErro}
    </div>
  );
}

/** Os textos de sempre que o formulário diz para tirar do site: { primeiraConsulta: true } (ou nada) */
export function textosOcultosDoFormulario(formulario) {
  const ocultaveis = formulario.getAll('textosOcultaveis');
  if (!ocultaveis.length) return undefined;
  const mostrar = formulario.getAll('mostrarNoSite');
  return Object.fromEntries(ocultaveis.map((nome) => [nome, !mostrar.includes(nome)]));
}
