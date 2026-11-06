'use client';

import { useEffect, useState } from 'react';

const ESPERA_DO_MBWAY = 6 * 60_000;
const dataPorExtenso = (iso) => (iso ? new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', timeZone: 'Europe/Lisbon' }).format(new Date(iso)) : '');
// "123456789" passa a "123 456 789", como no multibanco
const emGrupos = (referencia) => String(referencia).replace(/(\d{3})(?=\d)/g, '$1 ');

/**
 * Pagar a entrada, na página de aprovação, depois de aprovar (componentes/app/AprovarSite.js e lib/pagamentos/cobrancas.js): a
 * referência Multibanco (a entidade, a referência e o valor), o MB Way (o pedido vai para a app MB Way do cliente, e a
 * página espera que o aprove) ou a transferência (o IBAN). Com a entrada paga, diz que a recebemos.
 * precos: { entrada, anuidade }; pagamento: { iban, titular }; online: { referencia, pagoEm, telemovel }.
 */
export default function PagarEntrada({ precos, pagamento, online }) {
  const [metodo, setMetodo] = useState(online.referencia ? 'multibanco' : '');
  const [referencia, setReferencia] = useState(online.referencia);
  const [telemovel, setTelemovel] = useState(online.telemovel ?? '');
  const [pedidoMbway, setPedidoMbway] = useState(null);
  const [pagoEm, setPagoEm] = useState(online.pagoEm ?? '');
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function pedir(corpo) {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/pagamento', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
      const resultado = await resposta.json();
      if (!resultado.ok) {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível. Tenta outra vez.' });
        return null;
      }
      return resultado.cobranca;
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
      return null;
    } finally {
      setOcupado(false);
    }
  }

  async function escolherMultibanco() {
    setMetodo('multibanco');
    if (referencia) return;
    const cobranca = await pedir({ metodo: 'multibanco' });
    if (cobranca) setReferencia(cobranca);
  }

  async function enviarMbway(evento) {
    evento.preventDefault();
    const cobranca = await pedir({ metodo: 'mbway', telemovel });
    if (cobranca) setPedidoMbway({ ...cobranca, desde: Date.now() });
  }

  // À espera do MB Way: pergunta de poucos em poucos segundos se já foi pago (o pedido expira em 5 minutos)
  useEffect(() => {
    if (!pedidoMbway || pagoEm) return undefined;
    const intervalo = setInterval(async () => {
      if (Date.now() - pedidoMbway.desde > ESPERA_DO_MBWAY) {
        clearInterval(intervalo);
        setPedidoMbway(null);
        setMensagem({ tipo: 'erro', texto: 'O pedido MB Way expirou sem ser aprovado. Podes enviar outro.' });
        return;
      }
      try {
        const resultado = await (await fetch(`/api/meu/pagamento?id=${encodeURIComponent(pedidoMbway.id)}`, { cache: 'no-store' })).json();
        if (resultado.cobranca?.estado === 'paga') {
          clearInterval(intervalo);
          setPagoEm(resultado.cobranca.pagoEm || new Date().toISOString());
        }
      } catch {}
    }, 4000);
    return () => clearInterval(intervalo);
  }, [pedidoMbway, pagoEm]);

  if (pagoEm) {
    return (
      <>
        <h2 id="t-pagar">Pagamento recebido</h2>
        <div className="aprovar__pagamento" role="status">
          <p>
            <strong>Recebemos o pagamento a {dataPorExtenso(pagoEm)}. Obrigado!</strong>
          </p>
          <p className="campo__ajuda">Publicamos o site em breve e avisamos-te.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <h2 id="t-pagar">Pagar a entrada</h2>
      <div className="aprovar__pagamento">
        <p>
          <strong>{precos.entrada} € de entrada</strong>, e depois {precos.anuidade} € por ano para manter o site no ar.
        </p>
        <div className="fichas aprovar__metodos" role="group" aria-label="Como pagar">
          <button type="button" className="ficha" aria-pressed={metodo === 'multibanco'} disabled={ocupado} onClick={escolherMultibanco}>
            Referência Multibanco
          </button>
          <button type="button" className="ficha" aria-pressed={metodo === 'mbway'} disabled={ocupado} onClick={() => setMetodo('mbway')}>
            MB Way
          </button>
          {pagamento.iban && (
            <button type="button" className="ficha" aria-pressed={metodo === 'transferencia'} onClick={() => setMetodo('transferencia')}>
              Transferência
            </button>
          )}
        </div>

        {metodo === 'multibanco' && referencia && (
          <div className="aprovar__referencia">
            <dl>
              <div>
                <dt>Entidade</dt>
                <dd>{referencia.entidade}</dd>
              </div>
              <div>
                <dt>Referência</dt>
                <dd>{emGrupos(referencia.referencia)}</dd>
              </div>
              <div>
                <dt>Valor</dt>
                <dd>{referencia.valor}</dd>
              </div>
            </dl>
            <p className="campo__ajuda">Paga no multibanco ou no homebanking, em «Pagamentos de serviços». A referência fica aqui, e avisamos-te quando o pagamento chegar.</p>
          </div>
        )}

        {metodo === 'mbway' &&
          (pedidoMbway ? (
            <p className="aviso aviso--nota" role="status">
              Enviámos o pedido para o MB Way do {emGrupos(String(telemovel).replace(/\D/g, '').replace(/^(00)?351(?=9\d{8}$)/, ''))}. Abre a app MB Way e aprova o pagamento: tens 5 minutos. Esta página atualiza-se sozinha.
            </p>
          ) : (
            <form className="aprovar__mbway" onSubmit={enviarMbway}>
              <div className="campo">
                <label htmlFor="aprovar-telemovel">O telemóvel com o MB Way</label>
                <input id="aprovar-telemovel" type="tel" inputMode="numeric" autoComplete="tel-national" value={telemovel} onChange={(evento) => setTelemovel(evento.target.value)} />
              </div>
              <button type="submit" className="botao botao--tinta" disabled={ocupado}>
                Enviar o pedido MB Way
              </button>
            </form>
          ))}

        {metodo === 'transferencia' && pagamento.iban && (
          <div className="aprovar__referencia">
            <p>
              Transferência para o IBAN <strong className="aprovar__iban">{pagamento.iban}</strong>
              {pagamento.titular ? ` (${pagamento.titular})` : ''}.
            </p>
            <p className="campo__ajuda">Escreve o nome do site na descrição. Publicamos assim que a transferência chegar.</p>
          </div>
        )}

        {mensagem && (
          <p className={`aviso aviso--${mensagem.tipo}`} role={mensagem.tipo === 'erro' ? 'alert' : 'status'}>
            {mensagem.texto}
          </p>
        )}
      </div>
    </>
  );
}
