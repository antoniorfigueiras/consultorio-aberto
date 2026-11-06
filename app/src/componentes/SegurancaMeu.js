'use client';

import { useState } from 'react';

const quando = (iso) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' }).format(new Date(iso));

/**
 * A segurança da app (lib/acesso.js): os aparelhos onde se entrou e «Terminar sessão nos outros aparelhos».
 * aparelhos: [{ chaveHash, descricao, vistoEm }], do mais recente para o mais antigo. atual: o chaveHash deste aparelho.
 */
export default function SegurancaMeu({ aparelhos, atual, clinica }) {
  const [lista, setLista] = useState(aparelhos);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const outros = lista.filter((aparelho) => aparelho.chaveHash !== atual);

  async function terminarOutras() {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/sessoes', { method: 'POST' });
      const resultado = await resposta.json();
      if (!resultado.ok) throw new Error(resultado.erro);
      setLista(lista.filter((aparelho) => aparelho.chaveHash === atual));
      setMensagem({ tipo: 'ok', texto: 'Feito. Os outros aparelhos já não entram; para voltarem, precisam de um link novo.' });
    } catch (erro) {
      setMensagem({ tipo: 'erro', texto: erro.message || 'Não foi possível. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  return (
    <section className="grupo" aria-labelledby="t-seguranca">
      <h2 id="t-seguranca">Segurança</h2>
      <p className="campo__ajuda">
        {clinica ? 'Os aparelhos onde a app da clínica está aberta.' : 'Os aparelhos onde a tua app está aberta.'} Quando entra um aparelho novo, avisamos-te por notificação e por email.
      </p>
      <ul className="aparelhos">
        {lista.map((aparelho) => (
          <li key={aparelho.chaveHash}>
            <strong>{aparelho.descricao}</strong>
            <span>{aparelho.chaveHash === atual ? 'Este aparelho' : `Visto a ${quando(aparelho.vistoEm)}`}</span>
          </li>
        ))}
      </ul>
      {outros.length > 0 && (
        <button type="button" className="botao botao--contorno" disabled={ocupado} onClick={terminarOutras}>
          Terminar sessão nos outros aparelhos
        </button>
      )}
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
