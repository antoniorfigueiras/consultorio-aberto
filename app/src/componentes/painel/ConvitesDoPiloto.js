'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { dataCompleta } from '@/lib/pagamentos/pagamentos';

const dia = (iso) => dataCompleta(iso.slice(0, 10));

/**
 * Os convites do piloto, no painel (lib/publico/piloto.js).
 * pediram: [{ id, email, origem, pediuEm }], quem pediu para entrar na página de confirmação da lista e ainda não tem
 * convite: o convite vai por email. convites: [{ codigo, nota, ligacao, mensagem, cliente: { id, nome, publicado } | null,
 * usado, enviadoEm, opiniaoEm, fimEm }]: os outros mandam-se à mão, com a mensagem pronta; depois do pedido, o painel
 * envia o email que pede a opinião e o do fim do piloto. aberto: depois de abrirmos, já não se criam convites.
 * semEmail: o envio de emails ainda não está ligado.
 */
export default function ConvitesDoPiloto({ convites, pediram, ate, aberto, maximoNota, semEmail }) {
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

  const comJson = (corpo) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });

  async function criar(evento) {
    evento.preventDefault();
    const resultado = await pedir('/api/piloto', comJson({ nota }));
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

  // O convite por email, a quem pediu para entrar
  async function convidar(pessoa) {
    const resultado = await pedir('/api/piloto', comJson({ inscrito: pessoa.id }));
    if (!resultado) return;
    setMensagem(resultado.ok ? { tipo: 'ok', texto: `Convite enviado a ${pessoa.email}.` } : { tipo: 'erro', texto: resultado.erro ?? 'Não foi possível enviar.' });
    router.refresh();
  }

  // O email que pede a opinião ("opiniao") ou o do fim do piloto ("fim"), a quem já fez o pedido
  async function enviarEmail(convite, tipo) {
    const resultado = await pedir(`/api/piloto/${convite.codigo}/email`, comJson({ tipo }));
    if (!resultado) return;
    setMensagem(resultado.ok ? { tipo: 'ok', texto: `Email enviado a ${convite.cliente.nome}.` } : { tipo: 'erro', texto: resultado.erro ?? 'Não foi possível enviar.' });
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

  // O que já se passou com cada convite
  const estado = (convite) => {
    if (convite.cliente) {
      return (
        <>
          Pedido feito: <a href={`/painel/${convite.cliente.id}`}>{convite.cliente.nome}</a>
          {!convite.cliente.publicado && ' (ainda por publicar)'}
          {convite.opiniaoEm && ` · Opinião pedida a ${dia(convite.opiniaoEm)}`}
          {convite.fimEm && ` · Fim avisado a ${dia(convite.fimEm)}`}
        </>
      );
    }
    if (convite.usado) return 'Usado (o pedido já foi apagado)';
    return convite.enviadoEm ? `Convite enviado por email a ${dia(convite.enviadoEm)}, ainda sem pedido` : 'Ainda sem pedido';
  };

  return (
    <section className="grupo" aria-labelledby="t-piloto">
      <h2 id="t-piloto">O piloto</h2>
      <p className="campo__ajuda">
        Antes de abrir, 5 profissionais (2 psicólogos e 1 de cada uma das outras profissões) fazem o site sem pagar, em troca da opinião deles, escolhidos pelo post 14 (&quot;Comenta PILOTO&quot;) e pela lista. Cada convite serve para um pedido, mesmo com o /comecar
        fechado. O site fica grátis {ate}; para ficar com ele, a pessoa passa a fundador. Só a quem não conheces pessoalmente (marketing/plano.md, &quot;O
        piloto&quot;).
      </p>
      {semEmail && <p className="nota-app">O envio de emails ainda não está ligado (producao/LEIA-ME.md, passo 9): por agora, os convites mandam-se à mão.</p>}

      {!aberto && pediram.length > 0 && (
        <>
          <h3 className="grupo__subtitulo">Pediram para entrar ({pediram.length})</h3>
          <p className="campo__ajuda">Na página de confirmação da lista, com a caixa do email do convite marcada. Escolhe os mais variados, e envia só a esses.</p>
          <ul className="convites-piloto">
            {pediram.map((pessoa) => (
              <li className="convite-piloto" key={pessoa.id}>
                <div className="convite-piloto__quem">
                  <strong>{pessoa.email}</strong>
                  <span className="convite-piloto__estado">
                    Veio de {pessoa.origem} · Pediu a {dia(pessoa.pediuEm)}
                  </span>
                </div>
                <div className="convite-piloto__acoes">
                  <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => convidar(pessoa)} disabled={ocupado || semEmail}>
                    Enviar o convite por email
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {convites.length > 0 && (
        <>
          <h3 className="grupo__subtitulo">Convites</h3>
          <ul className="convites-piloto">
            {convites.map((convite) => (
              <li className="convite-piloto" key={convite.codigo}>
                <div className="convite-piloto__quem">
                  <strong>{convite.nota}</strong>
                  <span className="convite-piloto__estado">{estado(convite)}</span>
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
                {convite.cliente?.publicado && (
                  <div className="convite-piloto__acoes">
                    <button type="button" className="botao botao--contorno botao--pequeno" onClick={() => enviarEmail(convite, 'opiniao')} disabled={ocupado || semEmail}>
                      {convite.opiniaoEm ? 'Pedir a opinião outra vez' : 'Pedir a opinião'}
                    </button>
                    <button type="button" className="botao botao--texto botao--pequeno" onClick={() => enviarEmail(convite, 'fim')} disabled={ocupado || semEmail}>
                      {convite.fimEm ? 'Avisar do fim outra vez' : 'Avisar do fim do piloto'}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {aberto ? (
        <p className="nota-app">Já abrimos: os convites do piloto deixaram de funcionar, e quem quiser um site pede-o no /comecar.</p>
      ) : (
        <form className="grupo__campos" onSubmit={criar} noValidate>
          <div className="campo">
            <label htmlFor="piloto-nota">Um convite para mandares à mão</label>
            <p className="campo__ajuda" id="piloto-nota-ajuda">
              Para os escolhidos do Instagram (comentaram PILOTO ou mandaram mensagem). Escreve o @ ou o nome, só para saberes aqui de quem é cada ligação.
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
