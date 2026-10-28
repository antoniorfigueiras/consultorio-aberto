'use client';

import { useState } from 'react';

/**
 * O email do lançamento, no painel: escrever, enviar um teste para ti e enviar à lista.
 * inicial: { assunto, texto } (o sugerido, ou o do envio que está a meio). porAvisar: confirmados que ainda não o receberam.
 * bloqueado: a razão para ainda não se poder enviar (por exemplo, o pré-lançamento ligado), ou ''.
 */
export default function EnvioLancamento({ inicial, porAvisar, bloqueado, emailTeste }) {
  const [mensagem, setMensagem] = useState(inicial);
  const [faltam, setFaltam] = useState(porAvisar);
  const [aviso, setAviso] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(caminho) {
    setOcupado(true);
    setAviso(null);
    try {
      const resposta = await fetch(caminho, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(mensagem) });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return null;
      }
      return await resposta.json();
    } catch {
      return { ok: false, erro: 'Sem ligação ao servidor.' };
    } finally {
      setOcupado(false);
    }
  }

  async function testar() {
    const resultado = await pedir('/api/lancamento/teste');
    if (resultado) setAviso(resultado.ok ? { tipo: 'ok', texto: `Enviado para ${resultado.para}. Vê como ficou antes de enviares à lista.` } : { tipo: 'erro', texto: resultado.erro });
  }

  async function enviar() {
    if (!window.confirm(`Enviar o email do lançamento a ${faltam === 1 ? '1 pessoa' : `${faltam} pessoas`}? Não dá para desfazer.`)) return;
    const resultado = await pedir('/api/lancamento/envio');
    if (!resultado) return;
    if (!resultado.ok) {
      setAviso({ tipo: 'erro', texto: resultado.erro });
      return;
    }
    setFaltam(resultado.faltam);
    setAviso({
      tipo: 'ok',
      texto: resultado.faltam
        ? `Enviados ${resultado.enviados}. Faltam ${resultado.faltam}: o teu serviço de email deixa enviar ${resultado.maximoPorDia} por dia, e a app continua sozinha nas próximas horas.`
        : `Enviados ${resultado.enviados}. A lista toda já foi avisada.`,
    });
  }

  return (
    <section className="grupo" aria-labelledby="t-envio">
      <h2 id="t-envio">O email do lançamento</h2>
      <p className="campo__ajuda">
        Vai só para quem confirmou a inscrição, uma vez a cada pessoa, com uma ligação para sair da lista no fim. Envia primeiro um teste para ti ({emailTeste}).
      </p>
      <div className="grupo__campos campo--separado">
        <div className="campo">
          <label htmlFor="envio-assunto">Assunto</label>
          <input id="envio-assunto" type="text" maxLength={120} value={mensagem.assunto} onChange={(evento) => setMensagem({ ...mensagem, assunto: evento.target.value })} />
        </div>
        <div className="campo">
          <label htmlFor="envio-texto">Mensagem</label>
          <textarea id="envio-texto" rows={10} maxLength={3000} value={mensagem.texto} onChange={(evento) => setMensagem({ ...mensagem, texto: evento.target.value })} />
        </div>
      </div>
      {bloqueado && <p className="nota-app">{bloqueado}</p>}
      <div className="acoes">
        <button type="button" className="botao botao--contorno botao--pequeno" disabled={ocupado} onClick={testar}>
          Enviar um teste para mim
        </button>
        <button type="button" className="botao botao--tinta botao--pequeno" disabled={ocupado || Boolean(bloqueado) || faltam === 0} onClick={enviar}>
          {faltam === 0 ? 'Ninguém por avisar' : `Enviar a ${faltam === 1 ? '1 pessoa' : `${faltam} pessoas`}`}
        </button>
      </div>
      {aviso && (
        <p className={`aviso aviso--${aviso.tipo}`} role="status">
          {aviso.texto}
        </p>
      )}
    </section>
  );
}
