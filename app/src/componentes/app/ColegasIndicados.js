'use client';

import { useEffect, useState } from 'react';

const MAXIMO = 3;

// Porque é que um colega indicado não aparece agora (lib/publico/rede.js, indicadosDe)
const NAO_APARECE = {
  'sem-vagas': 'Sem vagas de momento: não aparece até ter vagas',
  fora: 'Saiu da rede: não aparece',
};

/**
 * Na app, dentro da rede: os colegas que o cliente indica quando está sem vagas (até 3, da rede e da mesma profissão).
 * Procura-se pelo nome e guarda-se logo (/api/meu/rede). inicial: [{ id, nome, titulo, onde, estado }].
 * comConvite: se há o link de convite, mais abaixo na app (só depois de o site ser publicado), para quem ainda não está
 * no Consultório Aberto.
 */
export default function ColegasIndicados({ inicial = [], comConvite = false, clinica = false }) {
  const [indicados, setIndicados] = useState(inicial);
  const [busca, setBusca] = useState('');
  const [resultados, setResultados] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  // A procura, pouco depois da última letra
  useEffect(() => {
    const termo = busca.trim();
    if (termo.length < 2) {
      setResultados(null);
      return undefined;
    }
    const controlo = new AbortController();
    const espera = setTimeout(async () => {
      try {
        const resposta = await fetch(`/api/meu/rede?q=${encodeURIComponent(termo)}`, { signal: controlo.signal });
        if (resposta.ok) setResultados((await resposta.json()).colegas ?? []);
      } catch {}
    }, 300);
    return () => {
      clearTimeout(espera);
      controlo.abort();
    };
  }, [busca]);

  async function guardar(ids) {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/rede', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ colegasIndicados: ids }) });
      const resultado = await resposta.json().catch(() => ({}));
      if (resultado.ok) {
        setIndicados(resultado.indicados);
        setBusca('');
        setMensagem({ tipo: 'ok', texto: 'Guardado.' });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  const ids = indicados.map((colega) => colega.id);
  const porIndicar = (resultados ?? []).filter((colega) => !ids.includes(colega.id));
  const porQuem = clinica ? 'vocês' : 'ti';

  return (
    <div className="indicados">
      <h3 className="grupo__subtitulo">Colegas que {clinica ? 'indicam' : 'indicas'}</h3>
      <p className="campo__ajuda">
        Opcional. Quando {clinica ? 'a clínica estiver' : 'estiveres'} sem vagas, os colegas que {clinica ? 'escolherem' : 'escolheres'} aparecem primeiro, como
        indicados por {porQuem}. Até {MAXIMO}, da {clinica ? 'vossa' : 'tua'} profissão e na rede. A seguir aparecem os outros colegas com vagas, automaticamente, e o site diz aos pacientes que esses não são uma recomendação {clinica ? 'vossa' : 'tua'}.
      </p>

      {indicados.length > 0 && (
        <ul className="indicados__lista">
          {indicados.map((colega) => (
            <li key={colega.id}>
              <span className="indicados__quem">
                <strong>{colega.nome}</strong>
                <span>
                  {colega.titulo} · {colega.onde}
                </span>
                {NAO_APARECE[colega.estado] && <span className="indicados__estado">{NAO_APARECE[colega.estado]}</span>}
              </span>
              <button type="button" className="botao botao--texto botao--pequeno" disabled={ocupado} onClick={() => guardar(ids.filter((id) => id !== colega.id))}>
                Tirar
              </button>
            </li>
          ))}
        </ul>
      )}

      {indicados.length < MAXIMO ? (
        <div className="campo">
          <label htmlFor="procurar-colega">Procurar um colega pelo nome</label>
          <input id="procurar-colega" type="search" autoComplete="off" value={busca} onChange={(evento) => setBusca(evento.target.value)} />
          {porIndicar.length > 0 && (
            <ul className="indicados__lista indicados__lista--resultados">
              {porIndicar.map((colega) => (
                <li key={colega.id}>
                  <span className="indicados__quem">
                    <strong>{colega.nome}</strong>
                    <span>
                      {colega.titulo} · {colega.onde}
                    </span>
                  </span>
                  <button type="button" className="botao botao--contorno botao--pequeno" disabled={ocupado} onClick={() => guardar([...ids, colega.id])}>
                    Indicar
                  </button>
                </li>
              ))}
            </ul>
          )}
          {resultados && porIndicar.length === 0 && (
            <p className="campo__ajuda">
              Não encontrámos ninguém com esse nome na rede.{' '}
              {comConvite ? (
                <>
                  Se ainda não usa o Consultório Aberto, envia-lhe o {clinica ? 'vosso' : 'teu'} <a href="#t-convite">link de convite</a>: quando o site estiver no ar,
                  já o {clinica ? 'podem' : 'podes'} indicar.
                </>
              ) : (
                `Se ainda não usa o Consultório Aberto, quando o ${clinica ? 'vosso' : 'teu'} site estiver no ar ${clinica ? 'têm' : 'tens'} aqui um link de convite para lhe enviar.`
              )}
            </p>
          )}
        </div>
      ) : (
        <p className="campo__ajuda">
          {clinica ? 'Já indicam' : 'Já indicas'} {MAXIMO} colegas. Para indicar outro, {clinica ? 'tirem' : 'tira'} um.
        </p>
      )}

      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </div>
  );
}
