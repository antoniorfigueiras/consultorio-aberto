'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { agoraEmLisboa } from '@/lib/agenda/disponibilidade';
import { TIPOS_PAGAMENTO, dataCompleta, euros } from '@/lib/pagamentos/pagamentos';

/**
 * Os pagamentos de um cliente, no painel: até quando está pago, a lista e o registo de um pagamento novo.
 * valores: o preço da entrada e da anuidade deste cliente (o combinado, se for fundador, e com o desconto dos convites),
 * para preencher o valor. descontoTexto: a explicação do desconto, se houver.
 * numeroWhatsapp: o número do cliente, com indicativo, para o lembrete da renovação.
 */
// clinica: o lembrete vai para a clínica, no plural e sem o primeiro nome
export default function PagamentosCliente({ clienteId, primeiroNome, clinica = false, numeroWhatsapp, inicial, valores, descontoTexto = '' }) {
  const router = useRouter();
  const [pagamentos, setPagamentos] = useState(inicial.pagamentos);
  const [estado, setEstado] = useState(inicial.estado);
  const tipoSugerido = pagamentos.length ? 'anuidade' : 'entrada';
  const [novo, setNovo] = useState({ dia: agoraEmLisboa().dia, tipo: tipoSugerido, valor: valores[tipoSugerido], nota: '' });
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  // Os valores mudam quando a página se atualiza (um pagamento gasta o desconto dos convites, o preço de fundador muda…)
  useEffect(() => {
    setNovo((atual) => ({ ...atual, valor: valores[atual.tipo] ?? atual.valor }));
  }, [valores.entrada, valores.anuidade]);

  async function pedir(url, opcoes) {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(url, opcoes);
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

  function atualizar(resultado, textoOk) {
    if (!resultado) return;
    if (!resultado.ok) {
      setErros(resultado.erros ?? {});
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      return;
    }
    setErros({});
    setPagamentos(resultado.pagamentos);
    setEstado(resultado.estado);
    setNovo({ dia: agoraEmLisboa().dia, tipo: 'anuidade', valor: valores.anuidade, nota: '' });
    setMensagem({ tipo: 'ok', texto: textoOk });
    // O desconto dos convites e o resto da página dependem dos pagamentos
    router.refresh();
  }

  async function registar(evento) {
    evento.preventDefault();
    atualizar(
      await pedir(`/api/clientes/${clienteId}/pagamentos`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(novo) }),
      'Pagamento registado.',
    );
  }

  async function apagar(pagamento) {
    if (!window.confirm(`Apagar o pagamento de ${euros(pagamento.valorCentimos)} de ${dataCompleta(pagamento.dia)}?`)) return;
    atualizar(await pedir(`/api/clientes/${clienteId}/pagamentos/${pagamento.id}`, { method: 'DELETE' }), 'Pagamento apagado.');
  }

  // Quando a renovação se aproxima (ou já passou), uma mensagem pronta para o WhatsApp do cliente
  const lembrete =
    numeroWhatsapp && estado && ['renova', 'atraso'].includes(estado.estado)
      ? `https://wa.me/${numeroWhatsapp}?text=${encodeURIComponent(
          `${clinica ? 'Olá! A anuidade do vosso site' : `Olá ${primeiroNome}! A anuidade do teu site`} (${valores.anuidade} €) ${estado.estado === 'atraso' ? 'era' : 'renova'} a ${dataCompleta(estado.ate)}. ${clinica ? 'Querem que vos envie' : 'Queres que te envie'} os dados para o pagamento?`,
        )}`
      : '';

  const campo = (nome, rotulo, entrada) => (
    <div className="campo">
      <label htmlFor={`pagamento-${nome}`}>{rotulo}</label>
      {entrada}
      {erros[nome] && <p className="campo__erro">{erros[nome]}</p>}
    </div>
  );

  return (
    <section className="grupo" aria-labelledby="t-pagamentos">
      <h2 id="t-pagamentos">Pagamentos</h2>
      <p className="campo__ajuda">
        A entrada inclui o primeiro ano; cada anuidade acrescenta outro. A fatura faz-se no programa de faturação: aqui fica o registo, para saberes quem
        renova e quando.
      </p>

      {estado ? (
        <p className={`estado-pagamento estado-pagamento--${estado.estado}`}>{estado.texto}</p>
      ) : (
        <p className="nota-app">O site ainda não está publicado. Regista a entrada quando o cliente pagar.</p>
      )}
      {lembrete && (
        <div className="acoes">
          <a className="botao botao--contorno botao--pequeno" href={lembrete} target="_blank" rel="noopener">
            Lembrar por WhatsApp
          </a>
        </div>
      )}

      {pagamentos.length > 0 && (
        <ul className="lista-pagamentos">
          {pagamentos.map((pagamento) => (
            <li key={pagamento.id}>
              <span>
                <strong>
                  {TIPOS_PAGAMENTO[pagamento.tipo]} · {euros(pagamento.valorCentimos)}
                </strong>
                <span>
                  {dataCompleta(pagamento.dia)}
                  {pagamento.nota && ` · ${pagamento.nota}`}
                </span>
              </span>
              <button type="button" className="botao botao--texto" disabled={ocupado} onClick={() => apagar(pagamento)}>
                Apagar
              </button>
            </li>
          ))}
        </ul>
      )}

      {descontoTexto && <p className="campo__ajuda pagamentos__desconto">{descontoTexto}</p>}
      <form className="formulario-linha" onSubmit={registar} noValidate>
        {campo(
          'dia',
          'Dia',
          <input id="pagamento-dia" type="date" value={novo.dia} onChange={(evento) => setNovo({ ...novo, dia: evento.target.value })} />,
        )}
        {campo(
          'tipo',
          'Tipo',
          <select id="pagamento-tipo" value={novo.tipo} onChange={(evento) => setNovo({ ...novo, tipo: evento.target.value, valor: valores[evento.target.value] })}>
            {Object.entries(TIPOS_PAGAMENTO).map(([valor, nome]) => (
              <option key={valor} value={valor}>
                {nome}
              </option>
            ))}
          </select>,
        )}
        {campo(
          'valor',
          'Valor (€)',
          <input id="pagamento-valor" type="text" inputMode="decimal" value={novo.valor} onChange={(evento) => setNovo({ ...novo, valor: evento.target.value })} />,
        )}
        {campo(
          'nota',
          'Nota (opcional)',
          <input
            id="pagamento-nota"
            type="text"
            placeholder="MB Way, fatura FT 2026/14"
            value={novo.nota}
            onChange={(evento) => setNovo({ ...novo, nota: evento.target.value })}
          />,
        )}
        <button className="botao botao--tinta" type="submit" disabled={ocupado}>
          Registar pagamento
        </button>
      </form>

      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
