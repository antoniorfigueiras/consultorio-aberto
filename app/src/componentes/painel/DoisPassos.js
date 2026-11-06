'use client';

import { startRegistration } from '@simplewebauthn/browser';
import { useState } from 'react';

const quando = (iso) => new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Lisbon' }).format(new Date(iso));

const pedir = async (corpo) => {
  try {
    const resposta = await fetch('/api/painel/dois-passos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
    return await resposta.json();
  } catch {
    return { ok: false, erro: 'Sem ligação. Tenta outra vez.' };
  }
};

/**
 * Em Definições: o painel com dois passos (lib/acesso/doisPassos.js). As formas que se ligam (a chave de acesso e a app
 * autenticadora), a reserva por email e os códigos de recuperação, que só se mostram quando se geram.
 * inicial: { chaves, app, recuperacao, email, ativos, lista: [{ id, descricao, criadaEm, usadaEm }] }
 */
export default function DoisPassos({ inicial }) {
  const [estado, setEstado] = useState(inicial);
  const [novaApp, setNovaApp] = useState(null);
  const [codigos, setCodigos] = useState(null);
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function correr(corpo, textoOk) {
    setOcupado(true);
    setMensagem(null);
    const resultado = await pedir(corpo);
    setOcupado(false);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível.' });
      return null;
    }
    if (resultado.estado) setEstado(resultado.estado);
    if (resultado.codigos) setCodigos(resultado.codigos);
    if (textoOk) setMensagem({ tipo: 'ok', texto: textoOk });
    return resultado;
  }

  async function ativarChave() {
    setOcupado(true);
    setMensagem(null);
    const inicio = await pedir({ acao: 'chave-opcoes' });
    if (!inicio.ok) {
      setOcupado(false);
      return setMensagem({ tipo: 'erro', texto: inicio.erro ?? 'Não foi possível começar.' });
    }
    let resposta;
    try {
      resposta = await startRegistration({ optionsJSON: inicio.opcoes });
    } catch (falha) {
      setOcupado(false);
      return setMensagem({ tipo: 'erro', texto: falha?.name === 'InvalidStateError' ? 'Este aparelho já está ativado.' : 'Ficou por ativar. Tenta outra vez.' });
    }
    await correr({ acao: 'chave-guardar', resposta }, 'Ativado. Da próxima vez, depois da palavra-passe, usa a impressão digital, o rosto ou o PIN deste aparelho.');
  }

  async function ligarApp() {
    const resultado = await correr({ acao: 'app-comecar' });
    if (resultado) setNovaApp({ segredo: resultado.segredo, qr: resultado.qr });
  }

  async function confirmarApp(evento) {
    evento.preventDefault();
    const codigo = new FormData(evento.currentTarget).get('codigo');
    if (await correr({ acao: 'app-confirmar', codigo }, 'A app está ligada. Da próxima vez, depois da palavra-passe, escreve o código que ela mostra.')) setNovaApp(null);
  }

  async function copiarCodigos() {
    try {
      await navigator.clipboard.writeText(codigos.join('\n'));
      setMensagem({ tipo: 'ok', texto: 'Copiados. Guarda-os num sítio seguro, fora deste computador.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível copiar. Escreve-os à mão.' });
    }
  }

  return (
    <section className="grupo dois-passos" aria-labelledby="t-dois-passos">
      <h2 id="t-dois-passos">Entrar com dois passos</h2>
      <p className={estado.ativos ? 'campo__ajuda' : 'aviso aviso--erro'}>
        {estado.ativos
          ? 'Ativo: depois da palavra-passe, o painel pede um segundo passo.'
          : 'Desligado: o painel entra só com a palavra-passe. Liga uma das formas aqui em baixo, para quem souber a palavra-passe não entrar sem o teu telemóvel.'}
      </p>

      {codigos && (
        <div className="dois-passos__codigos">
          <h3>Os teus códigos de recuperação</h3>
          <p className="campo__ajuda">Se perderes o telemóvel, cada um destes códigos entra uma vez. Guarda-os num sítio seguro, fora deste computador. Só os mostramos agora.</p>
          <ul>
            {codigos.map((codigo) => (
              <li key={codigo}>{codigo}</li>
            ))}
          </ul>
          <div className="acoes">
            <button type="button" className="botao botao--contorno" onClick={copiarCodigos}>
              Copiar
            </button>
            <button type="button" className="botao botao--tinta" onClick={() => setCodigos(null)}>
              Já os guardei
            </button>
          </div>
        </div>
      )}

      <h3 className="seguranca__titulo">Impressão digital, rosto ou PIN</h3>
      <p className="campo__ajuda">No telemóvel ou no computador (no Windows, o Windows Hello). Funciona com o desbloqueio que o aparelho já tem.</p>
      {estado.lista.length > 0 && (
        <ul className="aparelhos">
          {estado.lista.map((chave) => (
            <li key={chave.id}>
              <strong>{chave.descricao}</strong>
              <span>{chave.usadaEm ? `Usada a ${quando(chave.usadaEm)}` : `Ativada a ${quando(chave.criadaEm)}`}</span>
              <button type="button" className="agenda-texto" disabled={ocupado} onClick={() => correr({ acao: 'chave-apagar', id: chave.id }, `${chave.descricao}: apagada.`)}>
                Apagar
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="botao botao--contorno" disabled={ocupado} onClick={ativarChave}>
        Ativar neste aparelho
      </button>

      <h3 className="seguranca__titulo">App autenticadora</h3>
      <p className="campo__ajuda">O Google Authenticator ou o Microsoft Authenticator (grátis), em qualquer telemóvel: mostram um código novo a cada 30 segundos.</p>
      {estado.app && (
        <div className="acoes">
          <span className="etiqueta-ligado">Ligada</span>
          <button type="button" className="agenda-texto" disabled={ocupado} onClick={() => correr({ acao: 'app-desligar' }, 'A app foi desligada.')}>
            Desligar
          </button>
        </div>
      )}
      {!estado.app && !novaApp && (
        <button type="button" className="botao botao--contorno" disabled={ocupado} onClick={ligarApp}>
          Ligar a app
        </button>
      )}
      {!estado.app && novaApp && (
        <form className="dois-passos__app" onSubmit={confirmarApp}>
          <p className="campo__ajuda">Na app, toca em «+» e aponta a câmara a este código:</p>
          {/* O QR é gerado no servidor, com o endereço otpauth:// do segredo novo */}
          <div className="dois-passos__qr" dangerouslySetInnerHTML={{ __html: novaApp.qr }} />
          <p className="campo__ajuda">
            Ou, na app, escolhe «Introduzir uma chave de configuração» e escreve: <code>{novaApp.segredo}</code>
          </p>
          <div className="campo">
            <label htmlFor="codigo-nova-app">O código que a app mostra agora</label>
            <input id="codigo-nova-app" name="codigo" type="text" inputMode="numeric" autoComplete="one-time-code" required />
          </div>
          <div className="acoes">
            <button className="botao botao--tinta" type="submit" disabled={ocupado}>
              Confirmar
            </button>
          </div>
        </form>
      )}

      <h3 className="seguranca__titulo">Código por email, de reserva</h3>
      <p className="campo__ajuda">
        {estado.email
          ? 'Ligado: no segundo passo, podes pedir um código para o email do projeto (o ADMIN_EMAIL do servidor). Para isto ser seguro, a conta de email do projeto deve ter a verificação em dois passos.'
          : 'Desligado: junta ADMIN_EMAIL (o email do projeto, nunca um pessoal) ao .env.local do servidor, com o envio de emails ligado.'}
      </p>

      {estado.ativos && (
        <>
          <h3 className="seguranca__titulo">Códigos de recuperação</h3>
          <p className="campo__ajuda">{estado.recuperacao === 1 ? 'Sobra 1 por usar.' : `Sobram ${estado.recuperacao} por usar.`} Gerar novos desativa os antigos.</p>
          <button type="button" className="botao botao--contorno" disabled={ocupado} onClick={() => correr({ acao: 'recuperacao-novos' })}>
            Gerar códigos novos
          </button>
        </>
      )}

      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
