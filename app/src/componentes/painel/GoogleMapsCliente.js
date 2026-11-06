'use client';

import { useState } from 'react';
import DadosParaCopiar from '../comuns/DadosParaCopiar';
import { dataCompleta } from '@/lib/pagamentos/pagamentos';

/**
 * O perfil do cliente no Google Maps, no painel: em que passo está, a ligação do perfil e os dados para o preencher.
 * estados: ESTADOS_GOOGLE (lib/presenca/google.js). dados: dadosParaOGoogle. emailGoogle: o email que o cliente junta como gestor.
 */
// clinica: as mensagens vão para a clínica, no plural e sem o primeiro nome
export default function GoogleMapsCliente({ clienteId, inicial, estados, dados, emailGoogle, primeiroNome, clinica = false, numeroWhatsapp }) {
  const [google, setGoogle] = useState(inicial);
  const [escolha, setEscolha] = useState({ estado: inicial.estado, ligacao: inicial.ligacao });
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function guardar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(`/api/clientes/${clienteId}/google`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(escolha),
      });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return;
      }
      const resultado = await resposta.json();
      if (resultado.ok) {
        setGoogle(resultado.google);
        setMensagem({
          tipo: 'ok',
          texto: resultado.google.estado === 'cliente' ? 'Guardado. A app do cliente já mostra os passos.' : 'Guardado.',
        });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
    }
    setOcupado(false);
  }

  const lembrete =
    numeroWhatsapp && google.estado === 'cliente'
      ? `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(
          clinica
            ? 'Olá! Para a clínica aparecer no Google Maps, falta um passo que só vocês podem fazer: confirmar à Google que a clínica é vossa. Os passos estão na vossa app O meu consultório, em «Google Maps». Leva cerca de 15 minutos.'
            : `Olá ${primeiroNome}! Para o teu consultório aparecer no Google Maps, falta um passo que só tu podes fazer: confirmar à Google que o consultório é teu. Os passos estão na tua app O meu consultório, em «Google Maps». Leva cerca de 15 minutos.`,
        )}`
      : '';
  const mudou = escolha.estado !== google.estado || escolha.ligacao !== google.ligacao;

  return (
    <section className="grupo" aria-labelledby="t-google">
      <h2 id="t-google">Google Maps</h2>
      <p className="campo__ajuda">
        A Google só deixa confirmar o consultório a quem o gere, muitas vezes com um vídeo gravado lá. Por isso, o cliente cria o perfil com a conta Google
        dele, confirma-o e junta {emailGoogle} como gestor. Depois completas tu o resto. Quando escolhes «{estados.cliente}», a app dele mostra os passos.
      </p>
      <form className="formulario-linha" onSubmit={guardar} noValidate>
        <div className="campo">
          <label htmlFor="google-estado">Passo</label>
          <select id="google-estado" value={escolha.estado} onChange={(evento) => setEscolha({ ...escolha, estado: evento.target.value })}>
            {Object.entries(estados).map(([valor, nome]) => (
              <option key={valor} value={valor}>
                {nome}
              </option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="google-ligacao">Ligação do perfil</label>
          <input
            id="google-ligacao"
            type="url"
            inputMode="url"
            placeholder="https://maps.app.goo.gl/…"
            value={escolha.ligacao}
            onChange={(evento) => setEscolha({ ...escolha, ligacao: evento.target.value })}
          />
        </div>
        <button className="botao botao--tinta" type="submit" disabled={ocupado || !mudou}>
          Guardar
        </button>
      </form>
      {google.desde && google.estado !== 'por_fazer' && (
        <p className="campo__ajuda">
          {estados[google.estado]} desde {dataCompleta(google.desde.slice(0, 10))}.
        </p>
      )}
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
      {lembrete && (
        <div className="acoes">
          <a className="botao botao--contorno botao--pequeno" href={lembrete} target="_blank" rel="noopener">
            Lembrar por WhatsApp
          </a>
        </div>
      )}

      <h3 className="grupo__subtitulo">Dados para o perfil</h3>
      <p className="campo__ajuda">
        O site leva ?de=maps no fim: as visitas que vêm do Google Maps aparecem à parte nas estatísticas. Junta também a fotografia e, se der consultas
        online, o atributo das consultas online.
      </p>
      <DadosParaCopiar dados={dados} />
    </section>
  );
}
