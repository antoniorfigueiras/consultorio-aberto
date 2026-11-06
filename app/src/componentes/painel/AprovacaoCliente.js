'use client';

import { useState } from 'react';
import { NOMES_DAS_ETAPAS, etapaDoPedido } from '@/lib/pagamentos/etapas';

const data = (iso) => (iso ? new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Lisbon' }).format(new Date(iso)) : '');

/**
 * A aprovação do site pelo cliente, no painel (lib/pagamentos/aprovacao.js): a etapa, "Enviar para aprovação" (o link da app, que
 * abre /meu/aprovar; com o email ligado, vai também por email), os pedidos de alterações e o aviso de que o site mudou
 * desde o envio ou a aprovação. Só nos pedidos ainda por publicar.
 * cliente: { id, estado, dados }; versao: a do site agora; seccoes: os nomes das secções das alterações;
 * whatsapp: o número do cliente (351…), para enviar o link.
 */
// entradaPaga: o dia em que a entrada foi paga (pela app, lib/pagamentos/cobrancas.js, ou registada à mão), se já foi
export default function AprovacaoCliente({ cliente: inicial, versao, seccoes, whatsapp, email = false, entradaPaga = '' }) {
  const [cliente, setCliente] = useState(inicial);
  const [link, setLink] = useState('');
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const aprovacao = cliente.dados.aprovacao ?? null;
  const etapa = etapaDoPedido(cliente);
  const primeiroNome = cliente.dados.nome.trim().split(/\s+/)[0];
  const mudouDesde = aprovacao && etapa !== 'aprovado' ? aprovacao.versao !== versao : aprovacao?.aprovadaVersao && aprovacao.aprovadaVersao !== versao;
  const nomeDaSeccao = (valor) => seccoes.find((seccao) => seccao.valor === valor)?.nome ?? valor;

  async function enviar() {
    setOcupado(true);
    setMensagem(null);
    try {
      const resultado = await (await fetch(`/api/clientes/${cliente.id}/aprovacao`, { method: 'POST' })).json();
      if (resultado.ok) {
        setCliente(resultado.cliente);
        setLink(resultado.link);
        setMensagem({
          tipo: 'ok',
          texto: resultado.porEmail
            ? 'Enviado por email. Podes também enviar o link por WhatsApp. O link do envio anterior deixou de funcionar.'
            : 'Link criado. Envia-o ao cliente. O link do envio anterior deixou de funcionar.',
        });
      } else {
        setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível enviar.' });
      }
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Sem ligação. Tenta outra vez.' });
    }
    setOcupado(false);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setMensagem({ tipo: 'ok', texto: 'Link copiado.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível copiar. Seleciona o link e copia à mão.' });
    }
  }

  const textoDoWhatsapp =
    (aprovacao?.envios ?? 1) > 1
      ? `Olá ${primeiroNome}! O teu site já tem as alterações. Vê-o e diz-nos se o aprovas: ${link}`
      : `Olá ${primeiroNome}! O teu site está pronto. Vê-o e diz-nos se o aprovas: ${link}\n\nSe quiseres mudar alguma coisa, pedes lá mesmo. ${cliente.dados?.piloto === 'sim' ? 'Depois de o aprovares, publicamos.' : 'Depois de o aprovares, pagas a entrada e publicamos.'}`;

  return (
    <section className="grupo aprovacao-cliente" aria-labelledby="t-aprovacao">
      <h2 id="t-aprovacao">Aprovação do cliente</h2>
      <p className="linha-estado">
        <span className={`estado estado--${etapa}`}>{NOMES_DAS_ETAPAS[etapa]}</span>
        {aprovacao?.enviadoEm && <span>Enviado a {data(aprovacao.enviadoEm)}{aprovacao.envios > 1 ? ` (${aprovacao.envios}.ª vez)` : ''}</span>}
        {etapa === 'aprovado' && <span>Aprovado a {data(aprovacao.aprovadoEm)}</span>}
        {etapa === 'aprovado' && entradaPaga && <span>Entrada paga a {entradaPaga}</span>}
      </p>
      <p className="campo__ajuda">
        {etapa === 'por_rever'
          ? 'Quando o site estiver pronto, envia-o ao cliente: abre na app dele, só para ele, com "Aprovar" e "Pedir alterações". Só paga depois de aprovar.'
          : etapa === 'aprovado'
            ? entradaPaga
              ? 'O cliente aprovou o site e pagou a entrada. Já podes publicar.'
              : 'O cliente aprovou o site e confirmou os dados e as fotografias. Falta a entrada: paga-a na app (referência ou MB Way, e aparece sozinha em Pagamentos) ou, por transferência, regista-a tu. Depois, publica.'
            : etapa === 'alteracoes'
              ? 'O cliente pediu alterações. Faz as mudanças e envia a versão nova.'
              : 'À espera da resposta do cliente.'}
      </p>
      {mudouDesde && (
        <p className="aviso aviso--nota">
          {etapa === 'aprovado' ? 'O site mudou depois de o cliente o aprovar. Confirma com ele antes de publicar.' : 'O site mudou desde o último envio. Envia a versão nova ao cliente.'}
        </p>
      )}
      {aprovacao?.alteracoes?.length > 0 && (
        <div className="aprovacao-cliente__pedidos">
          <h3 className="grupo__subtitulo">Alterações pedidas</h3>
          <ol reversed>
            {[...aprovacao.alteracoes].reverse().map((pedido) => (
              <li key={pedido.em}>
                <p className="campo__ajuda">
                  {data(pedido.em)}
                  {pedido.seccoes.length ? ` · ${pedido.seccoes.map(nomeDaSeccao).join(', ')}` : ''}
                </p>
                {pedido.texto && <p className="aprovacao-cliente__texto">{pedido.texto}</p>}
              </li>
            ))}
          </ol>
        </div>
      )}
      {link && (
        <div className="campo">
          <label htmlFor="campo-link-aprovacao">Link para aprovar</label>
          <input id="campo-link-aprovacao" type="text" readOnly value={link} onFocus={(evento) => evento.target.select()} />
        </div>
      )}
      <div className="acoes">
        {etapa !== 'aprovado' && (
          <button type="button" className="botao botao--tinta botao--pequeno" disabled={ocupado} onClick={enviar}>
            {etapa === 'por_rever' ? 'Enviar para aprovação' : etapa === 'alteracoes' || mudouDesde ? 'Enviar a versão nova' : 'Enviar outra vez'}
          </button>
        )}
        {link && (
          <>
            <button type="button" className="botao botao--contorno botao--pequeno" onClick={copiar}>
              Copiar o link
            </button>
            {whatsapp && (
              <a className="botao botao--luz botao--pequeno" href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(textoDoWhatsapp)}`} target="_blank" rel="noopener">
                Enviar por WhatsApp
              </a>
            )}
          </>
        )}
      </div>
      {!email && etapa === 'por_rever' && <p className="campo__ajuda">O envio de emails ainda não está ligado: o link fica aqui, para enviares por WhatsApp.</p>}
      {mensagem && (
        <p className={`aviso aviso--${mensagem.tipo}`} role="status">
          {mensagem.texto}
        </p>
      )}
    </section>
  );
}
