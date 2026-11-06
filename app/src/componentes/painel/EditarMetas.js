'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const numero = (valor) => new Intl.NumberFormat('pt-PT', { useGrouping: 'always' }).format(valor);

// As metas de um mês: um campo por indicador, com a sugerida pelo plano por baixo. Em branco, vale a sugerida; 0, sem meta.
function MetasDeUmMes({ mes, indicadores }) {
  const router = useRouter();
  const [valores, setValores] = useState(() => Object.fromEntries(Object.keys(indicadores).map((indicador) => [indicador, String(mes.marcadas[indicador] ?? '')])));
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function guardar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/metas', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mes: mes.mes, alvos: valores }),
      });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return;
      }
      const resultado = await resposta.json();
      setErros(resultado.erros ?? {});
      if (resultado.ok) {
        setMensagem({ tipo: 'ok', texto: `Metas de ${mes.nome} guardadas.` });
        router.refresh();
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
    }
    setOcupado(false);
  }

  return (
    <form className="grupo__campos" onSubmit={guardar} noValidate>
      <div className="metas-campos">
        {Object.entries(indicadores).map(([indicador, info]) => {
          const sugerida = mes.sugeridas[indicador];
          const id = `meta-${indicador}`;
          return (
            <div key={indicador} className="campo">
              <label htmlFor={id}>
                {info.nome}
                {info.unidade === 'euros' && ' (€)'}
              </label>
              <input
                id={id}
                type="text"
                inputMode="numeric"
                placeholder={sugerida ? numero(sugerida) : ''}
                value={valores[indicador]}
                aria-invalid={erros[indicador] ? true : undefined}
                aria-describedby={`${id}-ajuda${erros[indicador] ? ` ${id}-erro` : ''}`}
                onChange={(evento) => setValores({ ...valores, [indicador]: evento.target.value })}
              />
              <p className="campo__ajuda" id={`${id}-ajuda`}>
                {sugerida ? `Sugerida pelo plano: ${numero(sugerida)}.` : 'Sem sugestão do plano neste mês.'}
              </p>
              {erros[indicador] && (
                <p className="campo__erro" id={`${id}-erro`}>
                  {erros[indicador]}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="acoes">
        <button className="botao botao--tinta" type="submit" disabled={ocupado}>
          Guardar as metas de {mes.nome}
        </button>
      </div>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </form>
  );
}

/**
 * Marcar as metas de cada mês (/painel/metas). meses: [{ mes: 'AAAA-MM', nome, marcadas, sugeridas }], o primeiro é
 * o deste mês; indicadores: lib/numeros/metas.js, INDICADORES.
 */
export default function EditarMetas({ meses, indicadores }) {
  const [escolhido, setEscolhido] = useState(meses[0].mes);
  const mes = meses.find((um) => um.mes === escolhido);
  return (
    <section className="grupo" aria-labelledby="t-marcar-metas">
      <h2 id="t-marcar-metas">Marcar metas</h2>
      <p className="campo__ajuda">
        Em branco, vale a meta sugerida pelo plano (os 15 000 € de 2027, divididos pelos meses). Escreve 0 para não teres essa meta no mês.
      </p>
      <nav className="diretorio__filtro metas-meses" aria-label="Mês">
        {meses.map((um) => (
          <button key={um.mes} type="button" className="ficha ficha--pequena" aria-pressed={um.mes === escolhido} onClick={() => setEscolhido(um.mes)}>
            {um.nome}
          </button>
        ))}
      </nav>
      <MetasDeUmMes key={mes.mes} mes={mes} indicadores={indicadores} />
    </section>
  );
}
