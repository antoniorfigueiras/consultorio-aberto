'use client';

import { useState } from 'react';

/**
 * Um email à lista de lançamento, no painel: escrever, enviar um teste para ti e enviar.
 * etapa: 0 para o email do lançamento; 1 e 2 para os lembretes (lib/publico/lancamento.js, LEMBRETES), com o titulo e a ajuda deles.
 * inicial: { assunto, texto } (o sugerido, ou o do envio que está a meio). porAvisar: quem ainda o tem de receber.
 * bloqueado: a razão para ainda não se poder enviar (por exemplo, o pré-lançamento ligado), ou ''.
 */
export default function EnvioLancamento({
  etapa = 0,
  titulo = 'O email do lançamento',
  ajuda = 'Vai só para quem confirmou a inscrição, uma vez a cada pessoa, com uma ligação para sair da lista no fim.',
  inicial,
  porAvisar,
  bloqueado,
  emailTeste,
}) {
  const [mensagem, setMensagem] = useState({ ...inicial, etapa });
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
    if (!window.confirm(`Enviar «${mensagem.assunto}» a ${faltam === 1 ? '1 pessoa' : `${faltam} pessoas`}? Não dá para desfazer.`)) return;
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
        : `Enviados ${resultado.enviados}. Já foi a toda a gente.`,
    });
  }

  return (
    <section className="grupo" aria-labelledby={`t-envio-${etapa}`}>
      <h2 id={`t-envio-${etapa}`}>{titulo}</h2>
      <p className="campo__ajuda">
        {ajuda} Envia primeiro um teste para ti ({emailTeste}).
      </p>
      <div className="grupo__campos campo--separado">
        <div className="campo">
          <label htmlFor={`envio-${etapa}-assunto`}>Assunto</label>
          <input
            id={`envio-${etapa}-assunto`}
            type="text"
            maxLength={120}
            value={mensagem.assunto}
            onChange={(evento) => setMensagem({ ...mensagem, assunto: evento.target.value })}
          />
        </div>
        <div className="campo">
          <label htmlFor={`envio-${etapa}-texto`}>Mensagem</label>
          <textarea
            id={`envio-${etapa}-texto`}
            rows={10}
            maxLength={3000}
            value={mensagem.texto}
            onChange={(evento) => setMensagem({ ...mensagem, texto: evento.target.value })}
          />
        </div>
      </div>
      {bloqueado && <p className="nota-app">{bloqueado}</p>}
      <div className="acoes">
        <button type="button" className="botao botao--contorno botao--pequeno" disabled={ocupado} onClick={testar}>
          Enviar um teste para mim
        </button>
        <button type="button" className="botao botao--tinta botao--pequeno" disabled={ocupado || Boolean(bloqueado) || faltam === 0} onClick={enviar}>
          {faltam === 0 ? (etapa ? 'Ninguém por lembrar' : 'Ninguém por avisar') : `Enviar a ${faltam === 1 ? '1 pessoa' : `${faltam} pessoas`}`}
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
