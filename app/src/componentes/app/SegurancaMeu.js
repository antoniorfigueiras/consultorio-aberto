'use client';

import { useEffect, useState } from 'react';
import { aparelhoAtivado, ativarPasskey, temPasskeys } from '../entrar/passkeysNoBrowser';

const quando = (iso) =>
  new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' }).format(new Date(iso));

/**
 * A segurança da app (lib/acesso/acesso.js, lib/acesso/passkeys.js): entrar com Face ID ou impressão digital (as chaves de cada
 * aparelho), os aparelhos onde se entrou e «Terminar sessão nos outros aparelhos».
 * aparelhos: [{ chaveHash, descricao, vistoEm }]; atual: o chaveHash deste aparelho; passkeys: [{ id, descricao, criadaEm, usadaEm }].
 */
export default function SegurancaMeu({ aparelhos, atual, passkeys = [], clinica }) {
  const [lista, setLista] = useState(aparelhos);
  const [chaves, setChaves] = useState(passkeys);
  const [podeAtivar, setPodeAtivar] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const outros = lista.filter((aparelho) => aparelho.chaveHash !== atual);
  // Neste aparelho, só se ainda não ativou (ou se as chaves foram todas apagadas)
  useEffect(() => setPodeAtivar(temPasskeys() && !(aparelhoAtivado() && passkeys.length > 0)), [passkeys.length]);

  async function ativar() {
    setOcupado(true);
    setMensagem(null);
    const resultado = await ativarPasskey();
    if (resultado.ok) {
      setChaves(resultado.passkeys);
      setPodeAtivar(false);
      setMensagem({ tipo: 'ok', texto: 'Ativado. Da próxima vez, no ecrã de entrada, toca em «Entrar com Face ID ou impressão digital».' });
    } else {
      setMensagem({ tipo: 'erro', texto: resultado.erro });
    }
    setOcupado(false);
  }

  async function apagar(chave) {
    setOcupado(true);
    setMensagem(null);
    const resposta = await fetch('/api/meu/passkeys', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: chave.id }) });
    const resultado = await resposta.json().catch(() => ({}));
    if (resultado.ok) {
      setChaves(resultado.passkeys);
      setMensagem({ tipo: 'ok', texto: `${chave.descricao}: já não entra com Face ID nem impressão digital.` });
    }
    setOcupado(false);
  }

  async function terminarOutras() {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/sessoes', { method: 'POST' });
      const resultado = await resposta.json();
      if (!resultado.ok) throw new Error(resultado.erro);
      setLista(lista.filter((aparelho) => aparelho.chaveHash === atual));
      setMensagem({ tipo: 'ok', texto: 'Feito. Os outros aparelhos já não entram; para voltarem, precisam do Face ID, de um código ou de um link novo.' });
    } catch (erro) {
      setMensagem({ tipo: 'erro', texto: erro.message || 'Não foi possível. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  return (
    <section className="grupo seguranca" aria-labelledby="t-seguranca">
      <h2 id="t-seguranca">Segurança</h2>

      <h3 className="seguranca__titulo">Entrar com a impressão digital ou o rosto</h3>
      <p className="campo__ajuda">
        Entras sem link nem código: o telemóvel pede a tua cara, o dedo ou o PIN. A cara e o dedo nunca saem do telemóvel; nós guardamos só uma chave que não
        serve para mais nada.
      </p>
      {chaves.length > 0 && (
        <ul className="aparelhos">
          {chaves.map((chave) => (
            <li key={chave.id}>
              <strong>{chave.descricao}</strong>
              <span>{chave.usadaEm ? `Usada a ${quando(chave.usadaEm)}` : `Ativada a ${quando(chave.criadaEm)}`}</span>
              <button type="button" className="agenda-texto" disabled={ocupado} onClick={() => apagar(chave)}>
                Apagar
              </button>
            </li>
          ))}
        </ul>
      )}
      {podeAtivar && (
        <button type="button" className="botao botao--tinta" disabled={ocupado} onClick={ativar}>
          {chaves.length ? 'Ativar também neste aparelho' : 'Ativar neste aparelho'}
        </button>
      )}

      <h3 className="seguranca__titulo">Os aparelhos com a app aberta</h3>
      <p className="campo__ajuda">
        {clinica ? 'Onde a app da clínica está aberta.' : 'Onde a tua app está aberta.'} Quando entra um aparelho novo, avisamos-te por notificação e por email.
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
