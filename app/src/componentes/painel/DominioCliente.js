'use client';

import { useState } from 'react';
import DadosParaCopiar from '../comuns/DadosParaCopiar';
import { dataCompleta } from '@/lib/pagamentos/pagamentos';

// O que o registo disse do domínio pedido, quando a página abriu (lib/presenca/dominioLivre.js)
const NO_REGISTO = {
  livre: 'está livre',
  ocupado: 'já está registado: fala com o cliente e tira o pedido',
  desconhecido: 'não deu resposta: confirma na OVHcloud',
};

/**
 * O domínio tratado por nós (lib/presenca/dominiosPedidos.js), no painel. Por registar: o que o registo diz dele, os passos na
 * OVHcloud, os dados do titular para copiar e "Já registei"; registado: quando e o que fica na anuidade.
 * titular: [{ chave, nome, valor }] (componentes/comuns/DadosParaCopiar.js).
 */
export default function DominioCliente({ clienteId, pedido, estadoNoRegisto = '', titular, precoDominio, publicado }) {
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  async function marcar(acao) {
    if (acao === 'cancelar' && !window.confirm(`Tirar o pedido do ${pedido.dominio}? O preço do domínio sai da entrada e da anuidade.`)) return;
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch(`/api/clientes/${clienteId}/dominio`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ acao }),
      });
      if (resposta.status === 401) {
        window.location.href = '/painel/entrar';
        return;
      }
      const resultado = await resposta.json();
      if (resultado.ok) {
        // O domínio do site mudou: a página volta a abrir, para o editor ficar com ele
        window.location.reload();
        return;
      }
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação ao servidor.' });
    }
    setOcupado(false);
  }

  const desde = (iso) => (iso ? dataCompleta(iso.slice(0, 10)) : '');
  return (
    <section className="grupo" aria-labelledby="t-dominio">
      <h2 id="t-dominio">Domínio tratado por nós</h2>
      {pedido.estado === 'pedido' ? (
        <>
          <p className="campo__ajuda">
            Pediu <strong>{pedido.dominio}</strong>
            {pedido.pedidoEm && ` a ${desde(pedido.pedidoEm)}`}. No registo, {NO_REGISTO[estadoNoRegisto] ?? 'ainda não se perguntou'}.
          </p>
          <ol className="passos-app">
            <li>Na OVHcloud, encomenda o {pedido.dominio} com o cliente como titular (os dados abaixo) e paga o primeiro ano.</li>
            <li>
              Na zona DNS do domínio, cria os registos A e AAAA para @ e para www, com o IP do servidor (os mesmos do consultorioaberto.pt), e apaga os outros
              A e AAAA dessas duas.
            </li>
            <li>Carrega em «Já registei»: o {pedido.dominio} passa a ser o domínio do site{publicado ? ', e o site publica-se logo nele' : ''}.</li>
            <li>
              Regista o pagamento: com a entrada, se ainda não a pagou (o domínio já lá está); senão, um pagamento «Domínio (o primeiro ano)» de {precoDominio} €.
            </li>
          </ol>
          <h3 className="grupo__subtitulo">O titular</h3>
          <DadosParaCopiar dados={titular} />
          <div className="acoes">
            <button type="button" className="botao botao--tinta" disabled={ocupado} onClick={() => marcar('registado')}>
              Já registei e apontei o DNS
            </button>
            <button type="button" className="botao botao--texto" disabled={ocupado} onClick={() => marcar('cancelar')}>
              Tirar o pedido
            </button>
          </div>
        </>
      ) : (
        <p className="campo__ajuda">
          <strong>{pedido.dominio}</strong>, registado{pedido.registadoEm && ` a ${desde(pedido.registadoEm)}`}. Renova-se todos os anos na OVHcloud: os {precoDominio} € já
          estão na anuidade. Se o cliente sair, dás-lhe o código de transferência do domínio, que é dele.
        </p>
      )}
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
