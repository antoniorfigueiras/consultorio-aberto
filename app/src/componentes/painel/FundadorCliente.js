'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { dataCompleta } from '@/lib/pagamentos/pagamentos';

const vazio = { entrada: '', anuidade: '', frase: '', autorizadoEm: '', retiradoEm: '' };

/**
 * O acordo de fundador, no painel: o preço combinado e, com autorização, o nome, a fotografia, uma frase e a ligação
 * para o site na página principal. precosBase: os preços de config.json. maximoFrase: lib/pagamentos/fundadores.js.
 */
export default function FundadorCliente({ clienteId, inicial, precosBase, publicado, maximoFrase }) {
  const router = useRouter();
  const [guardado, setGuardado] = useState(inicial);
  const [fundador, setFundador] = useState(Boolean(inicial));
  const [campos, setCampos] = useState({ ...vazio, ...inicial, autorizado: Boolean(inicial?.autorizadoEm) });
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function guardar(evento) {
    evento.preventDefault();
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(`/api/clientes/${clienteId}/fundador`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ fundador, ...campos }),
      });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return;
      }
      const resultado = await resposta.json();
      if (resultado.ok) {
        setErros({});
        setGuardado(resultado.fundador);
        setCampos({ ...vazio, ...resultado.fundador, autorizado: Boolean(resultado.fundador?.autorizadoEm) });
        setMensagem({ tipo: 'ok', texto: 'Guardado.' });
        // Os pagamentos, mais abaixo, passam a usar o preço combinado
        router.refresh();
      } else {
        setErros(resultado.erros ?? {});
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
    }
    setOcupado(false);
  }

  const mudar = (nome) => (evento) => setCampos({ ...campos, [nome]: evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value });
  const erro = (nome) => erros[nome] && <p className="campo__erro">{erros[nome]}</p>;

  let situacao = '';
  if (guardado?.autorizadoEm) {
    situacao = publicado
      ? `Aparece na página principal desde ${dataCompleta(guardado.autorizadoEm.slice(0, 10))}.`
      : 'Aparece na página principal quando o site for publicado.';
  } else if (guardado?.retiradoEm) {
    situacao = `Retirou na app a autorização para aparecer na página principal, a ${dataCompleta(guardado.retiradoEm.slice(0, 10))}.`;
  }

  return (
    <section className="grupo" aria-labelledby="t-fundador">
      <h2 id="t-fundador">Fundador</h2>
      <p className="campo__ajuda">
        Para os primeiros clientes: um preço combinado e, se autorizarem, o nome, a fotografia, uma frase e a ligação para o site na página principal.
      </p>
      <form className="grupo__campos" onSubmit={guardar} noValidate>
        <label className="interruptor">
          <input type="checkbox" role="switch" checked={fundador} onChange={(evento) => setFundador(evento.target.checked)} />
          <span className="interruptor__trilho" aria-hidden="true" />
          <span>É fundador</span>
        </label>
        {fundador && (
          <>
            <div className="formulario-linha formulario-linha--sem-margem">
              <div className="campo">
                <label htmlFor="fundador-entrada">Entrada (€)</label>
                <input id="fundador-entrada" type="text" inputMode="decimal" placeholder={precosBase.preco} value={campos.entrada} onChange={mudar('entrada')} />
                {erro('entrada')}
              </div>
              <div className="campo">
                <label htmlFor="fundador-anuidade">Anuidade (€)</label>
                <input id="fundador-anuidade" type="text" inputMode="decimal" placeholder={precosBase.anuidade} value={campos.anuidade} onChange={mudar('anuidade')} />
                {erro('anuidade')}
              </div>
            </div>
            <p className="campo__ajuda">
              Em branco, ficam os preços normais ({precosBase.preco} € e {precosBase.anuidade} € por ano). Os pagamentos e o lembrete da renovação usam estes
              valores.
            </p>
            <div className="campo">
              <label htmlFor="fundador-frase">Frase sobre a experiência</label>
              <p className="campo__ajuda" id="fundador-frase-ajuda">
                Nas palavras do cliente, sobre o site ou a app. Até {maximoFrase} caracteres ({campos.frase.length} agora).
              </p>
              <textarea
                id="fundador-frase"
                rows={3}
                maxLength={maximoFrase}
                aria-describedby="fundador-frase-ajuda"
                aria-invalid={erros.frase ? true : undefined}
                value={campos.frase}
                onChange={mudar('frase')}
              />
              {erro('frase')}
            </div>
            <label className="interruptor">
              <input type="checkbox" role="switch" checked={campos.autorizado} onChange={mudar('autorizado')} aria-describedby="fundador-autorizado-ajuda" />
              <span className="interruptor__trilho" aria-hidden="true" />
              <span>Autorizou mostrar o site e a frase na página principal</span>
            </label>
            <p className="campo__ajuda" id="fundador-autorizado-ajuda">
              Pede a autorização por escrito (uma mensagem chega) e guarda-a. O cliente pode retirá-la na app quando quiser.
            </p>
          </>
        )}
        {situacao && <p className="nota-app">{situacao}</p>}
        <div className="acoes">
          <button className="botao botao--contorno botao--pequeno" type="submit" disabled={ocupado}>
            Guardar
          </button>
        </div>
      </form>
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
