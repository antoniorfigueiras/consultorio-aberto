'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

/**
 * Os convites do piloto, no painel (lib/piloto.js): criar um para cada pessoa, copiar a mensagem com a ligação e ver quem
 * já fez o pedido. convites: [{ codigo, nota, ligacao, mensagem, cliente: { id, nome } | null, usado }].
 * aberto: depois de abrirmos, já não se criam convites.
 */
export default function ConvitesDoPiloto({ convites, ate, aberto, maximoNota }) {
  const router = useRouter();
  const [nota, setNota] = useState('');
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(caminho, opcoes) {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(caminho, opcoes);
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return null;
      }
      return await resposta.json();
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
      return null;
    } finally {
      setOcupado(false);
    }
  }

  async function criar(evento) {
    evento.preventDefault();
    const resultado = await pedir('/api/piloto', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ nota }) });
    if (!resultado) return;
    if (!resultado.ok) {
      setErro(resultado.erro ?? 'Não foi possível criar o convite.');
      return;
    }
    setErro('');
    setNota('');
    setMensagem({ tipo: 'ok', texto: 'Convite criado. Copia a mensagem e envia-a do ola@ ou do Instagram do projeto.' });
    router.refresh();
  }

  async function apagar(convite) {
    if (!window.confirm(`Apagar o convite de ${convite.nota}? A ligação deixa de funcionar.`)) return;
    const resultado = await pedir(`/api/piloto/${convite.codigo}`, { method: 'DELETE' });
    if (!resultado) return;
    setMensagem(resultado.ok ? { tipo: 'ok', texto: 'Convite apagado.' } : { tipo: 'erro', texto: resultado.erro });
    router.refresh();
  }

  async function copiar(texto, oQue) {
    try {
      await navigator.clipboard.writeText(texto);
      setMensagem({ tipo: 'ok', texto: `${oQue} copiada.` });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'O browser não deixou copiar. Seleciona o texto e copia à mão.' });
    }
  }

  return (
    <section className="grupo" aria-labelledby="t-piloto">
      <h2 id="t-piloto">O piloto</h2>
      <p className="campo__ajuda">
        Antes de abrir, 3 a 5 psicólogos da lista fazem o site sem pagar, em troca da opinião deles. Cada convite serve para um pedido, mesmo com o /comecar
        fechado. O site fica grátis {ate}; para ficar com ele, a pessoa passa a fundador. Só a quem não conheces pessoalmente (marketing/plano.md, &quot;O
        piloto&quot;).
      </p>

      {convites.length > 0 && (
        <ul className="convites-piloto">
          {convites.map((convite) => (
            <li className="convite-piloto" key={convite.codigo}>
              <div className="convite-piloto__quem">
                <strong>{convite.nota}</strong>
                <span className="convite-piloto__estado">
                  {convite.cliente ? (
                    <>
                      Pedido feito: <a href={`/painel/${convite.cliente.id}`}>{convite.cliente.nome}</a>
                    </>
                  ) : convite.usado ? (
                    'Usado (o pedido já foi apagado)'
                  ) : (
                    'Ainda sem pedido'
                  )}
                </span>
              </div>
              {!convite.usado && (
                <div className="convite-piloto__acoes">
                  <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => copiar(convite.mensagem, 'A mensagem')}>
                    Copiar a mensagem
                  </button>
                  <button type="button" className="botao botao--texto botao--pequeno" onClick={() => copiar(convite.ligacao, 'A ligação')}>
                    Copiar só a ligação
                  </button>
                  <button type="button" className="botao botao--texto botao--pequeno" onClick={() => apagar(convite)} disabled={ocupado}>
                    Apagar
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {aberto ? (
        <p className="nota-app">Já abrimos: os convites do piloto deixaram de funcionar, e quem quiser um site pede-o no /comecar.</p>
      ) : (
        <form className="grupo__campos" onSubmit={criar} noValidate>
          <div className="campo">
            <label htmlFor="piloto-nota">Para quem é o convite</label>
            <p className="campo__ajuda" id="piloto-nota-ajuda">
              O nome ou o email, só para saberes aqui de quem é cada ligação.
            </p>
            <input
              id="piloto-nota"
              type="text"
              maxLength={maximoNota}
              value={nota}
              aria-describedby="piloto-nota-ajuda"
              aria-invalid={erro ? true : undefined}
              onChange={(evento) => {
                setNota(evento.target.value);
                setErro('');
              }}
            />
            {erro && <p className="campo__erro">{erro}</p>}
          </div>
          <div className="acoes">
            <button className="botao botao--contorno botao--pequeno" type="submit" disabled={ocupado}>
              Criar convite
            </button>
          </div>
        </form>
      )}
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
