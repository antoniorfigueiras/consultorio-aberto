'use client';

import { useState } from 'react';
import EscolherDominio from '../pedido/EscolherDominio';

/**
 * Na app: o domínio do site. Com domínio próprio, onde está; com um pedido por registar, o pedido (e desistir); sem
 * nenhum, escolher um e pedi-lo (lib/presenca/dominiosPedidos.js). atual: o domínio do site; pedido: dados.dominioPorNos.
 */
export default function DominioMeu({ atual = '', pedido: inicial = null, nome, endereco, preco, clinica = false }) {
  const [pedido, setPedido] = useState(inicial);
  const [escolhido, setEscolhido] = useState('');
  const [estado, setEstado] = useState('');
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const teu = clinica ? 'vosso' : 'teu';

  async function enviar(metodo) {
    setOcupado(true);
    setMensagem(null);
    try {
      const resposta = await fetch('/api/meu/dominio', {
        method: metodo,
        headers: { 'content-type': 'application/json' },
        body: metodo === 'POST' ? JSON.stringify({ dominio: escolhido }) : undefined,
      });
      const resultado = await resposta.json().catch(() => ({}));
      if (resultado.ok) {
        setPedido(resultado.dominioPorNos);
        setMensagem({ tipo: 'ok', texto: metodo === 'POST' ? 'Pedido enviado. Avisamos quando o site estiver no domínio novo.' : 'Pronto: desististe do pedido.' });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  return (
    <section className="grupo" aria-labelledby="t-dominio">
      <h2 id="t-dominio">Domínio</h2>
      {atual ? (
        <p className="campo__ajuda">
          O {clinica ? 'vosso' : 'teu'} site está em <strong>{atual}</strong>.
          {pedido?.estado === 'registado' && ` Tratamos da renovação todos os anos: está na anuidade. Se um dia saíres, o domínio é ${teu}.`}
        </p>
      ) : pedido?.estado === 'pedido' ? (
        <>
          <p className="campo__ajuda">
            {clinica ? 'Pediram' : 'Pediste'} o <strong>{pedido.dominio}</strong>. Registamo-lo em nome {clinica ? 'da clínica' : 'teu'} nos próximos dias úteis e
            avisamos quando o site estiver nele. Até lá, continua em {endereco}.
          </p>
          <div className="acoes">
            <button type="button" className="botao botao--texto" disabled={ocupado} onClick={() => enviar('DELETE')}>
              Desistir do pedido
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="campo__ajuda">
            O site está em {endereco}. Se {clinica ? 'quiserem' : 'quiseres'} um endereço só {teu}, verificamos se está livre, registamo-lo em nome{' '}
            {clinica ? 'da clínica' : 'teu'} e ligamo-lo ao site, por mais {preco} € por ano. Os QR já impressos continuam a funcionar.
          </p>
          <div className="campo">
            <label htmlFor="meu-dominio">O domínio que {clinica ? 'querem' : 'queres'}</label>
            <EscolherDominio id="meu-dominio" nome={nome} valor={escolhido} aoMudar={setEscolhido} aoVerificar={setEstado} />
          </div>
          <div className="acoes">
            <button type="button" className="botao botao--tinta" disabled={ocupado || !['livre', 'desconhecido'].includes(estado)} onClick={() => enviar('POST')}>
              Pedir este domínio
            </button>
          </div>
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
