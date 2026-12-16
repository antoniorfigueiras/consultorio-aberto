'use client';

import { useEffect, useRef, useState } from 'react';
import { avisoVisivel } from '@/lib/agenda/disponibilidade';
import { acabou, animar, vibrar } from './animar';
import { diaEMes, diaPorExtenso } from './agendaDaApp';
import AvisoNoSite from './AvisoNoSite';
import PedidasMeu from './PedidasMeu';
import ProximasHoras from './ProximasHoras';

// As vagas na porta: o título, a frase de baixo e o nome curto do botão. As frases dizem o que o site mostra; antes de
// publicado, o que vai mostrar. Numa clínica, a clínica (como no site).
const PORTA = {
  individual: {
    sim: { titulo: 'Consultório aberto', frase: 'Aceitas novos pacientes.', botao: 'Aberto' },
    poucas: { titulo: 'Quase cheio', frase: 'Ainda cabem alguns.', botao: 'Poucas vagas' },
    nao: { titulo: 'Consultório cheio', frase: 'Para já, não aceitas mais.', botao: 'Fechado' },
    oculto: { titulo: 'Sem vagas no site', frase: 'O site não diz nada sobre vagas, e a app deixa de te perguntar por elas.' },
  },
  clinica: {
    sim: { titulo: 'Clínica aberta', frase: 'A clínica aceita novos pacientes.', botao: 'Aberta' },
    poucas: { titulo: 'Quase cheia', frase: 'Ainda cabem alguns.', botao: 'Poucas vagas' },
    nao: { titulo: 'Clínica cheia', frase: 'Para já, a clínica não aceita mais.', botao: 'Fechada' },
    oculto: { titulo: 'Sem vagas no site', frase: 'O site não diz nada sobre vagas, e a app deixa de perguntar por elas.' },
  },
};

// O que o site mostra, em cada caso (a segunda frase da porta)
function noSite(vagas, { publicado, rede }) {
  if (vagas === 'oculto') return '';
  const listaDeEspera = rede === 'sim' ? 'a lista de espera e colegas com vagas' : 'a lista de espera';
  if (!publicado) return { sim: 'Quando o site estiver no ar, vai dizer o mesmo.', poucas: 'Quando o site estiver no ar, vai dizer «Poucas vagas».', nao: `Quando o site estiver no ar, vai oferecer ${listaDeEspera}.` }[vagas];
  return { sim: 'O site diz o mesmo.', poucas: 'O site diz «Poucas vagas».', nao: `O site oferece ${listaDeEspera}.` }[vagas];
}

// O texto de cada botão das vagas. Nos ecrãs muito estreitos só se vê a primeira palavra («Poucas»); quem lê o ecrã
// ouve o nome inteiro, que vai no aria-label do botão
function BotaoDasVagas({ texto }) {
  const espaco = texto.indexOf(' ');
  if (espaco === -1) return texto;
  return (
    <span>
      {texto.slice(0, espaco)}
      <span className="m-vagas__resto">{texto.slice(espaco)}</span>
    </span>
  );
}

const CICLO = ['sim', 'poucas', 'nao'];
// As cores dos pontos dos botões das vagas, por cima do pinho
const PONTOS = { sim: '#6CC072', poucas: '#F2A65A', nao: '#A9AEB8' };

// O símbolo da marca (o anel com o ponto), no cimo
const ANEL = 'M64.06 41.93A27 27 0 1 1 37.47 33.8';
const PONTO = 'M77.41 19.32Q72.61 24.42 66.89 28.46A2.1 2.1 0 0 1 63.5 26.26Q64.87 19.39 67.58 12.93A6.1 6.1 0 1 1 77.41 19.32Z';

/**
 * A porta do consultório: aberta com vagas, entreaberta com poucas e fechada sem vagas. Plana, com a fotografia do espaço lá
 * dentro (16/12/2026: antes tinha arco, brilhos, luz no chão e uma placa pendurada). O resto diz-se no texto, incluindo o
 * aviso no site, nos dias dele. Tocar na porta passa às vagas seguintes.
 */
function CenaDaPorta({ saudacao, hoje, nome, clinica, vagas, aoMudarVagas, publicado, rede, aviso, fotoDaPorta }) {
  const textos = PORTA[clinica ? 'clinica' : 'individual'];
  const porta = textos[vagas] ?? textos.sim;
  const [entrada, setEntrada] = useState(true);
  const antes = useRef(vagas);
  const fora = avisoVisivel(aviso) ? aviso : null;

  // Ao abrir a app, a porta abre-se (ou fica fechada, sem vagas) devagar
  useEffect(() => {
    const espera = setTimeout(() => setEntrada(false), 350);
    return () => clearTimeout(espera);
  }, []);

  // Com vagas a mudar, o texto troca e o telemóvel dá um toque
  const [troca, setTroca] = useState(0);
  useEffect(() => {
    if (antes.current === vagas) return;
    antes.current = vagas;
    setTroca((n) => n + 1);
  }, [vagas]);

  const seguinte = () => aoMudarVagas(vagas === 'oculto' ? 'sim' : CICLO[(CICLO.indexOf(vagas) + 1) % CICLO.length]);

  // As setas mudam de botão (um grupo de escolha única)
  function setas(evento) {
    const passo = ['ArrowRight', 'ArrowDown'].includes(evento.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(evento.key) ? -1 : 0;
    if (!passo) return;
    evento.preventDefault();
    const atual = Math.max(0, CICLO.indexOf(vagas));
    const nova = CICLO[(atual + passo + CICLO.length) % CICLO.length];
    aoMudarVagas(nova);
    evento.currentTarget.parentElement.querySelector(`[data-vagas="${nova}"]`)?.focus();
  }

  return (
    <header className="m-cena" data-vagas={vagas} data-entrada={entrada ? '' : undefined}>
      <div className="m-cena__topo">
        <svg className="m-simbolo" viewBox="11 8.21 68.74 84.79" aria-hidden="true" focusable="false">
          <path d={ANEL} fill="none" stroke="#FAF7F2" strokeWidth="12" strokeLinecap="round" />
          <path d={PONTO} fill="#F2A65A" />
        </svg>
        <p className="m-cena__data">{diaPorExtenso(hoje)}</p>
      </div>
      <h1 className="m-saudacao" id="t-hoje">{`${saudacao}, ${nome}`}</h1>

      <div className="m-cena__linha">
        <div className="m-porta-palco">
          <button
            type="button"
            className="m-porta"
            aria-label={`A porta do ${clinica ? 'consultório da clínica' : 'consultório'}: toca para mudar as vagas`}
            onClick={() => {
              vibrar(12);
              seguinte();
            }}
          >
            <span className={`m-porta__vao${fotoDaPorta ? ' m-porta__vao--foto' : ''}`} style={fotoDaPorta ? { '--foto-porta': `url("${fotoDaPorta.url}")`, '--foco-porta': fotoDaPorta.foco } : undefined} />
            <span className="m-porta__folha">
              <i className="m-porta__puxador" />
            </span>
          </button>
        </div>
        {/* O aviso para quem lê o ecrã fica à volta: o texto de dentro troca (e anima) a cada mudança */}
        <div className="m-porta-texto" aria-live="polite">
          <div key={troca} className={troca ? 'm-porta-texto__muda' : undefined}>
            <p className="m-porta-titulo">{porta.titulo}</p>
            <p className="m-porta-sub">{[porta.frase, noSite(vagas, { publicado, rede })].filter(Boolean).join(' ')}</p>
            {fora && publicado && <p className="m-porta-sub">{/f[ée]rias/i.test(fora.texto) ? 'O aviso das férias está no site.' : 'O teu aviso está no site.'}</p>}
          </div>
        </div>
      </div>

      <div className="m-vagas" role="radiogroup" aria-label={clinica ? 'As vagas da clínica' : 'As tuas vagas'}>
        <i className="m-vagas__marca" aria-hidden="true" />
        {CICLO.map((valor) => (
          <button
            key={valor}
            type="button"
            role="radio"
            data-vagas={valor}
            aria-label={textos[valor].botao}
            aria-checked={vagas === valor}
            tabIndex={vagas === valor || (vagas === 'oculto' && valor === 'sim') ? 0 : -1}
            onClick={() => {
              vibrar(10);
              aoMudarVagas(valor);
            }}
            onKeyDown={setas}
          >
            <i style={{ '--cor': PONTOS[valor] }} aria-hidden="true" />
            <BotaoDasVagas texto={textos[valor].botao} />
          </button>
        ))}
      </div>
      <div className="m-cena__rodape">
        <button type="button" onClick={() => aoMudarVagas(vagas === 'oculto' ? 'sim' : 'oculto')}>
          {vagas === 'oculto' ? 'Voltar a mostrar as vagas' : 'Não mostrar as vagas'}
        </button>
      </div>
    </header>
  );
}

/**
 * O «Hoje» da app (14/12/2026, pesquisa/app/prototipo.html): a porta com as vagas, por cima; por baixo, numa folha, o que
 * pede atenção (o site por aprovar, as vagas por confirmar, uma hora pedida no site), as próximas horas e o aviso para
 * quando se está fora. topo: o que vem antes das horas (a aprovação, «Põe a app pronta», o Google Maps na vez do cliente).
 */
export default function HojeMeu({
  saudacao,
  hoje,
  nome,
  clinica,
  vagas,
  aoMudarVagas,
  publicado,
  rede,
  fotoDaPorta,
  porConfirmar,
  vagasDesde,
  aoConfirmarVagas,
  aoFecharConfirmar,
  aConfirmar,
  agenda,
  linkSite,
  aviso,
  aoMudarAviso,
  avisoAberto,
  aoAbrirAviso,
  irPara,
  topo,
}) {
  const confirmar = useRef(null);

  // «Sim, continuam certas»: guarda (a data das vagas passa a hoje) e o cartão sai
  async function confirmarVagas() {
    if (!(await aoConfirmarVagas())) return;
    vibrar(10);
    await acabou(animar(confirmar.current, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 260, fill: 'forwards' }));
    aoFecharConfirmar();
  }

  return (
    <>
      <CenaDaPorta
        saudacao={saudacao}
        hoje={hoje}
        nome={nome}
        clinica={clinica}
        vagas={vagas}
        aoMudarVagas={aoMudarVagas}
        publicado={publicado}
        rede={rede}
        aviso={aviso}
        fotoDaPorta={fotoDaPorta}
      />

      <div className="m-folha">
        {topo}

        {porConfirmar && vagas !== 'oculto' && (
          <div className="m-confirmar" ref={confirmar}>
            <p>Não mexes nas vagas desde {diaEMes(vagasDesde.slice(0, 10))}. Continuam certas?</p>
            <button type="button" className="botao botao--tinta botao--pequeno" disabled={aConfirmar} onClick={confirmarVagas}>
              Sim, continuam certas
            </button>
          </div>
        )}

        {/* As notificações das horas pedidas abrem aqui (/meu/?pedida=…#t-agenda, lib/agenda/pedidas.js) */}
        <div id="t-agenda" className="m-agenda">
          <PedidasMeu agenda={agenda} clinica={clinica} linkSite={linkSite} />
          <ProximasHoras agenda={agenda} clinica={clinica} semVagas={vagas === 'nao'} aviso={aviso} hoje={hoje} irPara={irPara} />
        </div>

        <AvisoNoSite aviso={aviso} aoMudar={aoMudarAviso} aberto={avisoAberto} aoAbrir={aoAbrirAviso} publicado={publicado} clinica={clinica} hoje={hoje} />
      </div>
    </>
  );
}
