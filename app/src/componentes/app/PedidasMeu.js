'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { horasDoProfissional } from '@/lib/agenda/agenda';
import { copiar, useAvisar } from './Recados';
import { SAIR, abanar, acabou, animar, movimentoReduzido, vibrar } from './animar';
import { DIAS, devolverHora, diaDaSemanaDe, diaEMes, diaPorExtenso, marcarHora } from './agendaDaApp';

const ONDE = { consultorio: 'no consultório', online: 'online' };
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

/** "Terça, 16 de dezembro, às 15:00", nos recados */
export const quandoPorExtenso = ({ dia, hora }) => `${diaPorExtenso(dia)}, às ${hora}`;

/** O bilhete de uma hora pedida no ecrã (para o encontrar a partir das próximas horas) */
export const bilheteDe = (quem, chave) => document.querySelector(`[data-pedida="${CSS.escape(`${quem}~${chave}`)}"]`);

/** As horas pedidas no site, de toda a equipa (numa clínica, quem usa a app responde por todos), por ordem */
export function horasPedidas({ forma, agenda, pessoas }) {
  if (forma !== 'horas') return [];
  return pessoas
    .flatMap((pessoa) => {
      const prof = agenda.profissionais[pessoa.id];
      if (!prof) return [];
      return horasDoProfissional(prof, { semanas: agenda.semanas })
        .filter((h) => h.estado === 'pedida')
        .map((h) => ({ ...h, quem: pessoa.id, nome: pessoa.nome }));
    })
    .sort((a, b) => a.chave.localeCompare(b.chave));
}

// A mensagem para o paciente, com a ligação para a página «A sua consulta» do site (lib/sites/marcado.js): a consulta vai
// depois do #, e não chega ao servidor. Sem domínio próprio, o endereço do site vem sem o início (/ana-agenda/):
// completa-se com o da app, que é o mesmo.
function mensagemDeConfirmacao(h, { agenda, clinica, morada, linkSite }) {
  const prof = agenda.profissionais[h.quem];
  const com = clinica ? `, com ${h.nome}` : '';
  const onde = h.onde === 'online' ? 'online (o link segue no dia)' : `no consultório${morada ? ` (${morada})` : ''}`;
  const dia = diaPorExtenso(h.dia);
  const texto = `Olá! Fica marcada a consulta de ${dia.charAt(0).toLowerCase()}${dia.slice(1)}, às ${h.hora}${com}, ${onde}.`;
  if (!linkSite) return texto;
  const raiz = new URL(linkSite.replace(/\/?$/, '/'), window.location.origin).href;
  const pagina = `${raiz}marcado.html#d=${h.chave}&m=${prof?.duracao ?? 50}&o=${h.onde}${clinica ? `&c=${encodeURIComponent(h.nome)}` : ''}`;
  return `${texto}\n\nPara a guardar no seu calendário, com um lembrete na véspera: ${pagina}`;
}

/**
 * Uma hora pedida no site, como um bilhete: «Sim, tirar do site» põe-lhe o carimbo «Marcado» e ele sai para o lado;
 * «Não, volta ao site» tira-o para cima. responder(h, sim, sair) guarda e chama sair() quando é para sair do ecrã.
 */
function Bilhete({ h, clinica, responder }) {
  const sombra = useRef(null);
  const folha = useRef(null);
  const [aResponder, setAResponder] = useState(null);

  async function tocar(sim) {
    if (aResponder) return;
    setAResponder(sim ? 'sim' : 'nao');
    vibrar(sim ? 18 : 8);
    if (sim) animar(folha.current, [{ transform: 'rotate(-1deg)' }, { transform: 'rotate(-1deg) translateY(3px) scale(.985)', offset: 0.5 }, { transform: 'rotate(-1deg)' }], { duration: 260, delay: 240 });
    const ok = await responder(h, sim, () =>
      acabou(
        animar(
          sombra.current,
          sim
            ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(60px) rotate(6deg)' }]
            : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-30px) scale(.96)' }],
          { duration: sim ? 460 : 380, easing: SAIR, fill: 'forwards' },
        ),
      ),
    );
    // Não se guardou (o recado diz porquê): o carimbo sai, e pode-se tentar outra vez
    if (!ok) setAResponder(null);
  }

  return (
    <div className={`m-bilhete-sombra${aResponder === 'sim' ? ' m-bilhete-sombra--carimbado' : ''}`} ref={sombra} data-pedida={`${h.quem}~${h.chave}`}>
      <article className="m-bilhete" ref={folha} aria-label={`Hora pedida: ${quandoPorExtenso(h)}`}>
        <div className="m-bilhete__cima">
          <p className="m-bilhete__rotulo">Pediram uma hora no site</p>
          <p className="m-bilhete__hora">
            {DIAS[diaDaSemanaDe(h.dia)]}, {h.hora}
          </p>
          <p className="m-bilhete__onde">
            {diaEMes(h.dia)} · {ONDE[h.onde] ?? ONDE.consultorio}
            {clinica ? `, com ${h.nome}` : ''}
          </p>
        </div>
        <div className="m-bilhete__baixo">
          <p className="m-bilhete__pergunta">A mensagem chega pelo WhatsApp. Ficou marcado?</p>
          <div className="m-bilhete__acoes">
            <button type="button" className="botao botao--tinta" disabled={Boolean(aResponder)} onClick={() => tocar(true)}>
              Sim, tirar do site
            </button>
            <button type="button" className="botao botao--contorno" disabled={Boolean(aResponder)} onClick={() => tocar(false)}>
              Não, volta ao site
            </button>
          </div>
          <p className="m-bilhete__nota">Enquanto não responderes, a hora fica fora do site.</p>
        </div>
        <span className="m-carimbo" aria-hidden="true">
          Marcado
        </span>
      </article>
    </div>
  );
}

/** Depois do «Sim»: a mensagem de confirmação para o paciente, que se pode mudar, enviar pelo WhatsApp ou copiar */
function Confirmacao({ texto: inicial, aoFechar }) {
  const caixa = useRef(null);
  const id = useId();
  const avisar = useAvisar();
  const [texto, setTexto] = useState(inicial);

  useEffect(() => {
    caixa.current?.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth', block: 'nearest' });
  }, []);

  async function fechar() {
    await acabou(animar(caixa.current, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 260, fill: 'forwards' }));
    aoFechar();
  }

  return (
    <div className="m-confirmado" ref={caixa}>
      <p className="m-confirmado__titulo">Marcado. Saiu do site.</p>
      <p className="m-confirmado__texto">Queres confirmar ao paciente? O WhatsApp abre com a mensagem pronta: só escolhes a conversa dele. Podes mudar o texto.</p>
      <label className="escondido" htmlFor={id}>
        A mensagem para o paciente
      </label>
      <textarea id={id} className="m-balao" rows={6} value={texto} onChange={(evento) => setTexto(evento.target.value)} />
      <div className="m-confirmado__acoes">
        <a className="botao botao--tinta" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer">
          Enviar pelo WhatsApp
        </a>
        <button type="button" className="botao botao--contorno" onClick={() => copiar(texto, avisar, 'Copiada. Cola-a na conversa do paciente.')}>
          Copiar
        </button>
      </div>
      <button type="button" className="m-texto-botao m-confirmado__fechar" onClick={fechar}>
        Agora não
      </button>
    </div>
  );
}

/**
 * As horas pedidas no site, no «Hoje» (pesquisa/14-agenda-e-marcacoes.md): uma hora tocada no site fica fora dele até
 * se responder aqui (ou na notificação). Depois do «Sim», a confirmação para o paciente. agenda: useAgenda().
 */
export default function PedidasMeu({ agenda: estado, clinica, linkSite }) {
  const { agenda, guardar, aplicar, pessoas, morada } = estado;
  const avisar = useAvisar();
  const [confirmacao, setConfirmacao] = useState(null);
  const pedidas = horasPedidas(estado);

  const confirmar = (h) => setConfirmacao({ chave: `${h.quem}~${h.chave}`, texto: mensagemDeConfirmacao(h, { agenda, clinica, morada, linkSite }) });

  // Guarda a resposta; sair: a animação de saída do bilhete (sem ela, a resposta aplica-se logo). Devolve se guardou.
  async function responder(h, sim, sair) {
    const mudanca = (atual) => ({ agenda: sim ? marcarHora(atual, h.quem, h.chave, true) : devolverHora(atual, h.quem, h.chave) });
    // O carimbo tem tempo de bater antes de o bilhete sair
    const [resultado] = await Promise.all([guardar(mudanca, null, { adiar: true }), esperar(sim && sair && !movimentoReduzido() ? 900 : 0)]);
    if (!resultado) return false;
    if (sair) await sair();
    aplicar();
    avisar(`${quandoPorExtenso(h)}: ${sim ? 'marcada, saiu do site' : 'livre outra vez, volta ao site'}.`);
    if (sim) confirmar(h);
    return true;
  }

  // A notificação abre a app com ?pedida=<quem>~<hora> (e, com «Sim, tirar do site», &resposta=sim): responde aqui
  useEffect(() => {
    const parametros = new URLSearchParams(window.location.search);
    const [quem, chave] = (parametros.get('pedida') ?? '').split('~');
    if (!quem || !chave) return;
    // Sai do endereço, para um recarregar não responder outra vez
    window.history.replaceState(null, '', `${window.location.pathname}#t-agenda`);
    const pessoa = pessoas.find((p) => p.id === quem);
    const prof = agenda.profissionais[quem];
    const h = pessoa && prof && horasDoProfissional(prof, { semanas: agenda.semanas }).find((candidata) => candidata.chave === chave);
    if (!h) return;
    const comNome = { ...h, quem, nome: pessoa.nome };
    const resposta = parametros.get('resposta');
    if (resposta === 'sim' && h.estado === 'pedida') responder(comNome, true);
    else if (resposta === 'sim' && h.estado === 'ocupada') confirmar(comNome);
    else if (resposta === 'nao' && h.estado === 'pedida') responder(comNome, false);
    else if (h.estado === 'pedida') {
      // Tocou na notificação (sem responder): o bilhete fica à vista
      const bilhete = bilheteDe(quem, chave);
      bilhete?.scrollIntoView({ block: 'center' });
      abanar(bilhete, 7);
    }
    // Só uma vez, ao abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!pedidas.length && !confirmacao) return null;
  return (
    <div className="m-pedidas">
      {pedidas.map((h) => (
        <Bilhete key={`${h.quem}~${h.chave}`} h={h} clinica={clinica} responder={responder} />
      ))}
      {confirmacao && <Confirmacao key={confirmacao.chave} texto={confirmacao.texto} aoFechar={() => setConfirmacao(null)} />}
    </div>
  );
}
