'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { DURACOES, INTERVALOS, MAXIMO_PERIODOS, ONDE_DA_AGENDA, SEMANAS, agendaVazia, consultasPorSemana } from '@/lib/agenda/agenda';
import Gaveta from './Gaveta';
import { useAvisar } from './Recados';
import { abanar, movimentoReduzido, vibrar } from './animar';
import {
  CURTOS,
  DIAS,
  ORDEM_DOS_DIAS,
  blocosDoDia,
  diaDaSemanaDe,
  hora,
  horaCurta,
  horasDoDiaDaSemana,
  limitesDaGrelha,
  minutos,
  numeroDoDia,
  ondeNaMeiaHora,
  passoNaLista,
  pintarPeriodos,
  plural,
  problemasDoHorario,
  somarDias,
} from './agendaDaApp';

// A grelha: 0,6 px por minuto (uma meia hora tem 18 px, uma hora 36)
const K = 0.6;
const MEIA_HORA = 30 * K;
const FIM_MAXIMO = 23 * 60 + 30;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
// Os períodos que se desenham e pintam: com as duas horas e o início antes do fim (os outros só se corrigem à mão)
const validos = (periodos = []) => periodos.filter((p) => HHMM.test(p.de ?? '') && HHMM.test(p.ate ?? '') && p.de < p.ate);

const CORES = { consultorio: '#14352D', online: '#F2A65A' };
const NOMES = { horas: 'Com horas livres no site', contacto: 'Pelo contacto', link: 'Numa agenda online' };
const formas = (clinica) => [
  {
    valor: 'horas',
    ajuda: clinica ? 'Cada pessoa da equipa tem o seu horário, e o site mostra as horas livres sozinho.' : 'Pintas o horário uma vez, e o site mostra as horas livres sozinho.',
  },
  { valor: 'contacto', ajuda: 'O botão «Marcar consulta» abre o WhatsApp, com as perguntas já feitas, ou liga. Não há nada para gerir.' },
  { valor: 'link', ajuda: clinica ? 'Já usam a Doctoralia, o Calendly ou outra? O botão leva lá.' : 'Já usas a Doctoralia, o Calendly ou outra? O botão leva lá.' },
];

// O horário de uma pessoa, para ver se mudou (o servidor guarda os períodos por ordem e sem os dias vazios)
const assinatura = (prof) =>
  JSON.stringify([prof.duracao, prof.intervalo, ORDEM_DOS_DIAS.map((ds) => [...(prof.horario?.[ds] ?? [])].sort((a, b) => String(a.de).localeCompare(String(b.de))).map((p) => `${p.de}-${p.ate}-${p.onde}`))]);
const soOHorario = (prof) => ({ duracao: prof.duracao, intervalo: prof.intervalo, horario: prof.horario ?? {} });

// Um ajuste com − e + (a duração da consulta e o intervalo): o número novo entra de cima ou de baixo
function Ajuste({ titulo, valor, texto, lista, aoMudar, menos, mais, desligado }) {
  const linha = useRef(null);
  const [sentido, setSentido] = useState(null);
  function passo(n) {
    const novo = passoNaLista(lista, valor, n);
    if (novo === valor) {
      abanar(linha.current, 4);
      return;
    }
    vibrar(6);
    setSentido(n > 0 ? 'sobe' : 'desce');
    aoMudar(novo);
  }
  return (
    <div className="m-ajuste">
      <small>{titulo}</small>
      <div className="m-ajuste__linha" ref={linha}>
        <button type="button" aria-label={menos} disabled={desligado} onClick={() => passo(-1)}>
          −
        </button>
        <span className="m-ajuste__valor" aria-live="polite">
          <b key={valor} className={sentido ? `m-ajuste__valor--${sentido}` : undefined}>
            {texto}
          </b>
        </span>
        <button type="button" aria-label={mais} disabled={desligado} onClick={() => passo(1)}>
          +
        </button>
      </div>
    </div>
  );
}

/**
 * O «Horário» da app (pesquisa/app/prototipo.html): como te marcam consulta (numa gaveta) e o horário da semana, pintado
 * com o dedo numa grelha de meias horas (o pincel do consultório, o do online e o de apagar; começar numa meia hora já
 * pintada com o mesmo pincel apaga). Os blocos mostram as consultas que cabem, cortadas pelo intervalo, e o fim onde já
 * não cabe outra fica mais claro. As horas que não são certas acertam-se à mão, por baixo. Numa clínica, um horário por
 * pessoa: os rascunhos de todas guardam-se juntos. agenda: useAgenda(). opcoesOnde: 'consultorio' e/ou 'online'.
 */
export default function HorarioMeu({ agenda: estado, clinica, opcoesOnde, publicado, hoje }) {
  const { forma, setForma, link, agenda, guardar, ocupado, pessoas, duracao: duracaoDoSite } = estado;
  const avisar = useAvisar();
  const id = useId();
  const [ativo, setAtivo] = useState(pessoas[0]?.id);
  const [rascunhos, setRascunhos] = useState({});
  const [pincel, setPincel] = useState(opcoesOnde[0] ?? 'consultorio');
  const [limitesBase, setLimitesBase] = useState(() => limitesDaGrelha(agenda.profissionais));
  const [formasAbertas, setFormasAbertas] = useState(false);
  const [escolhida, setEscolhida] = useState(forma);
  const [linkRascunho, setLinkRascunho] = useState(link);
  const [erroDoLink, setErroDoLink] = useState(null);
  const corpo = useRef(null);
  const ondas = useRef(null);
  const pintura = useRef(null);
  const campoDoLink = useRef(null);

  const nomeDe = (quem) => pessoas.find((p) => p.id === quem)?.nome ?? '';
  const guardadoDe = (quem) => agenda.profissionais[quem];
  const rascunhoDe = (quem) => rascunhos[quem] ?? (guardadoDe(quem) ? soOHorario(guardadoDe(quem)) : agendaVazia(duracaoDoSite));
  const mudouDe = (quem) => Boolean(rascunhos[quem]) && assinatura(rascunhos[quem]) !== assinatura(guardadoDe(quem) ?? agendaVazia(duracaoDoSite));
  const rascunho = rascunhoDe(ativo);
  // O mesmo, só com os períodos que se desenham (para as contas e a pré-visualização)
  const rascunhoValido = { ...rascunho, horario: Object.fromEntries(Object.entries(rascunho.horario).map(([d, lista]) => [d, validos(lista)])) };
  const alterados = pessoas.filter((p) => mudouDe(p.id)).map((p) => p.id);
  const temHorario = Object.keys(agenda.profissionais).length > 0;
  const parado = forma !== 'horas';

  // A grelha vai das 8h às 21h e cresce (nunca encolhe, para não fugir debaixo do dedo) até onde o horário for
  const doRascunho = limitesDaGrelha({ ativo: rascunhoValido });
  const limites = { inicio: Math.min(limitesBase.inicio, doRascunho.inicio), fim: Math.max(limitesBase.fim, doRascunho.fim) };
  useEffect(() => {
    if (limites.inicio < limitesBase.inicio || limites.fim > limitesBase.fim) setLimitesBase(limites);
  }, [limites.inicio, limites.fim, limitesBase.inicio, limitesBase.fim]); // eslint-disable-line react-hooks/exhaustive-deps
  const linhas = (limites.fim - limites.inicio) / 30;
  const altura = linhas * MEIA_HORA;

  const mudarRascunho = (mudanca, quem = ativo) => setRascunhos((todos) => ({ ...todos, [quem]: { ...(todos[quem] ?? rascunhoDe(quem)), ...mudanca } }));

  // ---------- Pintar com o dedo (ou com o rato) ----------

  // A meia hora debaixo do dedo: a coluna (o dia) e a linha
  function meiaHoraDe(evento) {
    const coluna = document.elementFromPoint(evento.clientX, evento.clientY)?.closest?.('[data-c]');
    if (!coluna || !corpo.current?.contains(coluna)) return null;
    const l = Math.floor((evento.clientY - coluna.getBoundingClientRect().top) / MEIA_HORA);
    if (l < 0 || l >= linhas) return null;
    return { c: Number(coluna.dataset.c), l };
  }

  // Uma onda na meia hora pintada (fora do React: só aparece e sai)
  function onda({ c, l }, onde) {
    if (movimentoReduzido() || !ondas.current) return;
    const coluna = corpo.current.querySelector(`[data-c="${c}"]`);
    if (!coluna) return;
    const elemento = document.createElement('i');
    elemento.className = 'm-onda';
    elemento.style.cssText = `left:${coluna.offsetLeft}px;width:${coluna.offsetWidth}px;top:${l * MEIA_HORA}px;height:${MEIA_HORA}px;background:${CORES[onde]}`;
    elemento.addEventListener('animationend', () => elemento.remove());
    ondas.current.append(elemento);
  }

  // Pinta (ou apaga) as meias horas de onde o dedo estava até onde está: depressa, salta algumas, e pintam-se as do meio
  function pintarAte(alvo) {
    const p = pintura.current;
    const pontos = [];
    if (!p.ultima) pontos.push(alvo);
    else {
      const passos = Math.max(Math.abs(alvo.c - p.ultima.c), Math.abs(alvo.l - p.ultima.l));
      for (let i = 1; i <= passos; i++) pontos.push({ c: Math.round(p.ultima.c + ((alvo.c - p.ultima.c) * i) / passos), l: Math.round(p.ultima.l + ((alvo.l - p.ultima.l) * i) / passos) });
    }
    p.ultima = alvo;
    let mudou = false;
    for (const ponto of pontos) {
      const ds = ORDEM_DOS_DIAS[ponto.c];
      const de = limites.inicio + ponto.l * 30;
      const antes = validos(p.horario[ds]);
      const depois = pintarPeriodos(antes, de, de + 30, p.modo);
      if (JSON.stringify(antes) === JSON.stringify(depois)) continue;
      // Os períodos por acertar à mão (sem horas) ficam
      const porAcertar = (p.horario[ds] ?? []).filter((periodo) => !validos([periodo]).length);
      if (depois.length || porAcertar.length) p.horario[ds] = [...depois, ...porAcertar];
      else delete p.horario[ds];
      mudou = true;
      if (p.modo) onda(ponto, p.modo);
    }
    if (mudou) mudarRascunho({ horario: { ...p.horario } }, p.quem);
  }

  function comecarAPintar(evento) {
    if (parado || (evento.pointerType === 'mouse' && evento.button !== 0)) return;
    const alvo = meiaHoraDe(evento);
    if (!alvo) return;
    evento.preventDefault();
    const horario = { ...rascunho.horario };
    const atual = ondeNaMeiaHora(validos(horario[ORDEM_DOS_DIAS[alvo.c]]), limites.inicio + alvo.l * 30);
    // Começar numa meia hora já pintada com o mesmo pincel apaga; o resto pinta
    const modo = pincel === 'apagar' || atual === pincel ? null : pincel;
    pintura.current = { modo, ultima: null, horario, quem: ativo, ponteiro: evento.pointerId };
    try {
      corpo.current.setPointerCapture(evento.pointerId);
    } catch {
      // Um ponteiro que já não está no ecrã não se deixa prender: pinta-se na mesma
    }
    vibrar(6);
    pintarAte(alvo);
  }
  function aPintar(evento) {
    if (pintura.current?.ponteiro !== evento.pointerId) return;
    const alvo = meiaHoraDe(evento);
    if (alvo) pintarAte(alvo);
  }
  const pararDePintar = () => {
    pintura.current = null;
  };

  // ---------- À mão ----------

  const mudarDia = (ds, periodos) => {
    const horario = { ...rascunho.horario };
    if (periodos.length) horario[ds] = periodos;
    else delete horario[ds];
    mudarRascunho({ horario });
  };
  const mudarPeriodo = (ds, i, mudanca) => mudarDia(ds, (rascunho.horario[ds] ?? []).map((p, j) => (j === i ? { ...p, ...mudanca } : p)));
  function juntarPeriodo(ds) {
    const lista = rascunho.horario[ds] ?? [];
    if (!lista.length) return mudarDia(ds, [{ de: '09:00', ate: '13:00', onde: opcoesOnde[0] }]);
    const ultimo = validos(lista).at(-1) ?? { ate: '13:00', onde: opcoesOnde[0] };
    const de = Math.min(minutos(ultimo.ate) + 60, 20 * 60);
    return mudarDia(ds, [...lista, { de: hora(de), ate: hora(Math.min(de + 180, 23 * 60 + 45)), onde: ultimo.onde }]);
  }

  // ---------- Guardar ----------

  const noSite = publicado ? 'O site já mostra isto.' : 'O site vai mostrar isto quando for publicado.';
  const problemas = alterados.flatMap((quem) => problemasDoHorario(rascunhoDe(quem)).map((problema) => ({ ...problema, quem })));
  const semConsultas = alterados.filter((quem) => consultasPorSemana(rascunhoDe(quem)) === 0);
  const podeGuardar = alterados.length > 0 && !problemas.length && !semConsultas.length && !ocupado;

  async function guardarHorario() {
    if (!podeGuardar) return;
    const quem = [...alterados];
    const novos = Object.fromEntries(quem.map((q) => [q, rascunhoDe(q)]));
    const deQuem = clinica && quem.length === 1 ? ` de ${nomeDe(quem[0])}` : clinica ? 's' : '';
    const fim = forma === 'horas' ? (publicado ? 'O site já mostra as horas novas.' : 'O site vai mostrá-las quando for publicado.') : 'Fica guardado para quando o site mostrar as horas.';
    const resultado = await guardar(
      (atual) => {
        const profissionais = { ...atual.profissionais };
        for (const q of quem) {
          const antes = profissionais[q];
          profissionais[q] = { ...novos[q], fechados: antes?.fechados ?? [], ocupadas: antes?.ocupadas ?? [], pedidas: antes?.pedidas ?? {} };
        }
        return { agenda: { ...atual, profissionais }, ...(forma === 'horas' ? { formaDeMarcar: 'horas' } : {}) };
      },
      `${clinica && quem.length > 1 ? 'Horários guardados' : `Horário${deQuem} guardado`}. ${fim}`,
    );
    if (!resultado) return;
    vibrar(18);
    setRascunhos((todos) => {
      const resto = { ...todos };
      for (const q of quem) if (assinatura(resto[q]) === assinatura(novos[q])) delete resto[q];
      return resto;
    });
  }

  // ---------- Como te marcam consulta ----------

  function abrirFormas() {
    setEscolhida(forma);
    setLinkRascunho(link);
    setErroDoLink(null);
    setFormasAbertas(true);
  }

  async function guardarForma() {
    if (escolhida === 'link') {
      const limpo = linkRascunho.trim();
      if (!/^https?:\/\/\S+\.\S+$/.test(limpo)) {
        setErroDoLink('Cola o link completo da agenda, começado por https://');
        abanar(campoDoLink.current);
        campoDoLink.current?.querySelector('input')?.focus();
        return;
      }
      if (escolhida === forma && limpo === link) return setFormasAbertas(false);
      const resultado = await guardar({ marcacaoOnline: limpo, formaDeMarcar: 'link' }, `O botão passa a «Marcar online». ${noSite}`);
      if (resultado) setFormasAbertas(false);
      return;
    }
    if (escolhida === forma) return setFormasAbertas(false);
    if (escolhida === 'contacto') {
      const resultado = await guardar({ formaDeMarcar: 'contacto' }, `Fica pelo contacto: o botão «Marcar consulta» abre o WhatsApp. ${noSite}`);
      if (resultado) setFormasAbertas(false);
      return;
    }
    // Com horas livres: com o horário guardado, muda já; sem ele, muda aqui e guarda-se com o horário
    if (temHorario) {
      const resultado = await guardar({ formaDeMarcar: 'horas' }, `O site mostra as horas livres. ${noSite}`);
      if (resultado) setFormasAbertas(false);
      return;
    }
    setForma('horas');
    setFormasAbertas(false);
    avisar(clinica ? 'Pintem o horário e guardem: o site passa a mostrar as horas livres.' : 'Pinta o horário e guarda: o site passa a mostrar as horas livres.');
  }

  // ---------- A pré-visualização: a próxima semana, de segunda a domingo ----------

  const ds = diaDaSemanaDe(hoje);
  const segunda = somarDias(hoje, (8 - ds) % 7 || 7);
  const previa = ORDEM_DOS_DIAS.map((dia, c) => ({ dia: somarDias(segunda, c), ds: dia, horas: horasDoDiaDaSemana(rascunhoValido, dia) })).filter((d) => d.horas.length);
  const consultas = consultasPorSemana(rascunhoValido);
  const nomeAtivo = nomeDe(ativo);
  const textoDaGrelha = `O horário da semana${clinica ? ` de ${nomeAtivo}` : ''}, das ${horaCurta(limites.inicio)} às ${horaCurta(limites.fim)}: arrasta para pintar`;

  return (
    <>
      <header className="m-topo">
        <h1 className="m-topo__titulo" id="t-horario">
          {clinica ? 'O horário' : 'O teu horário'}
        </h1>
        <p className="m-topo__sub">
          {clinica ? 'Pintem as horas de consulta de cada pessoa. O site mostra sozinho as que estão livres.' : 'Pinta as horas em que dás consulta. O site mostra sozinho as que estão livres.'}
        </p>
      </header>

      <button type="button" className="m-como-marcam" aria-haspopup="dialog" onClick={abrirFormas}>
        <span>
          {clinica ? 'Como se marca consulta' : 'Como te marcam consulta'}
          <strong>{NOMES[forma]}</strong>
        </span>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </button>

      <div className={`m-horario${parado ? ' m-horario--parado' : ''}`}>
        {parado && (
          <p className="m-nota-forma">
            {forma === 'link' ? 'O botão do site leva à agenda online' : 'O botão do site abre o WhatsApp'}, por isso o site não mostra horas.{' '}
            {temHorario ? 'O horário fica guardado, para quando quiseres voltar.' : 'Para mostrar as horas livres, escolhe «Com horas livres no site».'}{' '}
            <button type="button" className="m-texto-botao" onClick={abrirFormas}>
              Mudar
            </button>
          </p>
        )}

        {clinica && pessoas.length > 1 && (
          <div className="m-pessoas" role="group" aria-label="De quem é o horário">
            {pessoas.map((pessoa) => (
              <button key={pessoa.id} type="button" className="m-pessoa" aria-pressed={pessoa.id === ativo} onClick={() => setAtivo(pessoa.id)}>
                {pessoa.nome}
                {mudouDe(pessoa.id) && <i className="m-pessoa__por-guardar" aria-label=" (por guardar)" />}
              </button>
            ))}
          </div>
        )}

        <div className="m-pinceis" role="group" aria-label="O que pintas">
          {opcoesOnde.map((onde) => (
            <button key={onde} type="button" className="m-pincel" aria-pressed={pincel === onde} disabled={parado} onClick={() => {
                vibrar(6);
                setPincel(onde);
              }}>
              <i style={{ '--cor': CORES[onde] }} aria-hidden="true" />
              {onde === 'consultorio' ? 'Consultório' : 'Online'}
            </button>
          ))}
          <button type="button" className="m-pincel m-pincel--apagar" aria-pressed={pincel === 'apagar'} disabled={parado} onClick={() => {
              vibrar(6);
              setPincel('apagar');
            }}>
            <i aria-hidden="true" />
            Apagar
          </button>
        </div>

        <div className="m-grelha-caixa">
          {limites.inicio > 0 && (
            <button type="button" className="m-grelha__mais" disabled={parado} onClick={() => setLimitesBase({ inicio: Math.max(0, limites.inicio - 60), fim: limites.fim })}>
              Mais cedo
            </button>
          )}
          <div className="m-grelha-dias" aria-hidden="true">
            <span />
            {ORDEM_DOS_DIAS.map((dia) => (
              <span key={dia}>{CURTOS[dia]}</span>
            ))}
          </div>
          <div className="m-grelha" style={{ height: altura }}>
            <div className="m-grelha__horas" aria-hidden="true">
              {Array.from({ length: Math.ceil((limites.fim - limites.inicio) / 60) }, (_, i) => limites.inicio + i * 60).map((m) => (
                <span key={m} style={{ top: (m - limites.inicio) * K }}>
                  {m / 60}
                </span>
              ))}
            </div>
            <div
              className="m-grelha__corpo"
              ref={corpo}
              role="application"
              aria-label={textoDaGrelha}
              onPointerDown={comecarAPintar}
              onPointerMove={aPintar}
              onPointerUp={pararDePintar}
              onPointerCancel={pararDePintar}
              onLostPointerCapture={pararDePintar}
            >
              {ORDEM_DOS_DIAS.map((dia, c) => (
                <div key={dia} className="m-coluna" data-c={c}>
                  {blocosDoDia(validos(rascunho.horario[dia]), rascunho.duracao, rascunho.intervalo).map((bloco) => {
                    const alto = (bloco.ate - bloco.de) * K;
                    const folga = Math.max(2, rascunho.intervalo * K);
                    // Um corte do tamanho do intervalo antes de cada consulta (tirando a primeira) e antes da sobra
                    const cortes = bloco.consultas.slice(1).map((m) => (m - bloco.de) * K - folga);
                    if (bloco.consultas.length && bloco.sobra < bloco.ate) cortes.push((bloco.sobra - bloco.de) * K - folga);
                    const sobra = bloco.consultas.length ? (bloco.sobra - bloco.de) * K : 0;
                    return (
                      <div key={`${bloco.de}-${bloco.onde}`} className={`m-periodo m-periodo--${bloco.onde}`} style={{ top: (bloco.de - limites.inicio) * K, height: alto }}>
                        {bloco.sobra < bloco.ate && <i className="m-periodo__sobra" style={{ top: sobra }} />}
                        {cortes.map((y) => (
                          <i key={y} className="m-periodo__corte" style={{ top: y, height: folga }} />
                        ))}
                        {alto >= 36 && (
                          <>
                            <span className="m-periodo__de">{horaCurta(bloco.de)}</span>
                            <span className={`m-periodo__ate${alto - sobra >= 14 || !bloco.consultas.length ? ' m-periodo__ate--claro' : ''}`}>{horaCurta(bloco.ate)}</span>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
              <div className="m-ondas" ref={ondas} aria-hidden="true" />
            </div>
          </div>
          {limites.fim < FIM_MAXIMO && (
            <button type="button" className="m-grelha__mais" disabled={parado} onClick={() => setLimitesBase({ inicio: limites.inicio, fim: Math.min(FIM_MAXIMO, limites.fim + 60) })}>
              Mais tarde
            </button>
          )}
        </div>

        <div className="m-ajustes">
          <Ajuste
            titulo="Cada consulta"
            valor={rascunho.duracao}
            texto={`${rascunho.duracao} min`}
            lista={DURACOES}
            menos="Consulta mais curta"
            mais="Consulta mais longa"
            desligado={parado}
            aoMudar={(valor) => mudarRascunho({ duracao: valor })}
          />
          <Ajuste
            titulo="Intervalo"
            valor={rascunho.intervalo}
            texto={rascunho.intervalo ? `${rascunho.intervalo} min` : 'Sem'}
            lista={INTERVALOS}
            menos="Intervalo mais curto"
            mais="Intervalo mais longo"
            desligado={parado}
            aoMudar={(valor) => mudarRascunho({ intervalo: valor })}
          />
        </div>

        <p className="m-resumo">
          Cabem <strong>{plural(consultas, 'consulta', 'consultas')}</strong> por semana.
        </p>
        {problemas.length > 0 && (
          <ul className="m-problemas" role="alert">
            {problemas.map((problema) => (
              <li key={`${problema.quem}-${problema.ds}-${problema.texto}`}>{clinica && pessoas.length > 1 ? `${nomeDe(problema.quem)}: ${problema.texto}` : problema.texto}</li>
            ))}
          </ul>
        )}

        <p className="m-previa-titulo">No site, na próxima semana</p>
        {previa.length ? (
          <div className="m-previa">
            {previa.map((d) => (
              <div key={d.dia} className="m-previa__dia">
                <strong>
                  {CURTOS[d.ds]} {numeroDoDia(d.dia)}
                </strong>
                {d.horas.map((h) => (
                  <span key={h.hora} className={h.onde === 'online' ? 'online' : undefined}>
                    {h.hora}
                  </span>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <p className="m-horas-dica">{clinica ? 'Pintem pelo menos uma consulta para aparecer aqui.' : 'Pinta pelo menos uma consulta para aparecer aqui.'}</p>
        )}
        <p className="m-semanas">
          <label htmlFor={`${id}-semanas`}>O site mostra</label>{' '}
          <select
            id={`${id}-semanas`}
            value={agenda.semanas}
            disabled={ocupado}
            onChange={(evento) => {
              const semanas = Number(evento.target.value);
              guardar((atual) => ({ agenda: { ...atual, semanas } }), `O site mostra ${semanas === 1 ? 'a próxima semana' : `as próximas ${semanas} semanas`}.`);
            }}
          >
            {SEMANAS.map((s) => (
              <option key={s} value={s}>
                {s === 1 ? 'a próxima semana' : `as próximas ${s} semanas`}
              </option>
            ))}
          </select>
        </p>

        <details className="m-a-mao">
          <summary>Acertar as horas à mão</summary>
          <p className="m-horas-dica">Para as horas que não são certas (das 9h15 às 13h, por exemplo). É o mesmo horário da grelha.</p>
          <ul className="m-a-mao__dias">
            {ORDEM_DOS_DIAS.map((dia) => {
              const periodos = rascunho.horario[dia] ?? [];
              return (
                <li key={dia}>
                  <strong>{DIAS[dia]}</strong>
                  {periodos.length === 0 && <span className="m-a-mao__fora">Sem consultas</span>}
                  {periodos.map((periodo, i) => (
                    <div key={i} className="m-a-mao__periodo">
                      <input type="time" step="900" value={periodo.de} disabled={parado} aria-label={`${DIAS[dia]}: começa às`} onChange={(evento) => mudarPeriodo(dia, i, { de: evento.target.value })} />
                      <span>às</span>
                      <input type="time" step="900" value={periodo.ate} disabled={parado} aria-label={`${DIAS[dia]}: acaba às`} onChange={(evento) => mudarPeriodo(dia, i, { ate: evento.target.value })} />
                      {opcoesOnde.length > 1 && (
                        <select aria-label={`${DIAS[dia]}: onde`} value={periodo.onde} disabled={parado} onChange={(evento) => mudarPeriodo(dia, i, { onde: evento.target.value })}>
                          {opcoesOnde.map((onde) => (
                            <option key={onde} value={onde}>
                              {ONDE_DA_AGENDA[onde]}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        className="m-a-mao__tirar"
                        disabled={parado}
                        aria-label={`Tirar este período de ${DIAS[dia].toLowerCase()}`}
                        onClick={() => mudarDia(dia, periodos.filter((_, j) => j !== i))}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {periodos.length < MAXIMO_PERIODOS && (
                    <button type="button" className="m-texto-botao" disabled={parado} onClick={() => juntarPeriodo(dia)}>
                      {periodos.length ? '+ Outro período' : '+ Juntar um período'}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </details>

        <button type="button" className={`m-guardar${!alterados.length && guardadoDe(ativo) ? ' m-guardar--feito' : ''}`} disabled={!podeGuardar} onClick={guardarHorario}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          <span>{alterados.length ? (clinica && alterados.length > 1 ? `Guardar os ${alterados.length} horários` : 'Guardar o horário') : guardadoDe(ativo) ? 'Horário guardado' : 'Guardar o horário'}</span>
        </button>
        {alterados.length > 0 && semConsultas.length > 0 && !problemas.length && <p className="m-horas-dica">{clinica ? 'Pintem' : 'Pinta'} pelo menos uma consulta (um bloco do tamanho de uma consulta).</p>}
      </div>

      <Gaveta
        aberta={formasAbertas}
        aoFechar={() => setFormasAbertas(false)}
        titulo={clinica ? 'Como se marca consulta' : 'Como te marcam consulta'}
        texto={clinica ? 'Escolham a forma que vos dá menos trabalho. Muda-se quando quiserem.' : 'Escolhe a forma que te dá menos trabalho. Muda-se quando quiseres.'}
        acoes={
          <button type="button" className="botao botao--tinta" disabled={ocupado} onClick={guardarForma}>
            Guardar
          </button>
        }
      >
        <div className="m-opcoes" role="radiogroup" aria-label={clinica ? 'Como se marca consulta' : 'Como te marcam consulta'}>
          {formas(clinica).map((opcao) => (
            <button
              key={opcao.valor}
              type="button"
              className="m-opcao"
              role="radio"
              aria-checked={escolhida === opcao.valor}
              onClick={() => {
                vibrar(6);
                setEscolhida(opcao.valor);
                setErroDoLink(null);
              }}
            >
              <span>
                <strong>{NOMES[opcao.valor]}</strong>
                <small>{opcao.ajuda}</small>
              </span>
            </button>
          ))}
        </div>
        {escolhida === 'link' && (
          <div className="campo m-campo-link" ref={campoDoLink}>
            <label htmlFor={`${id}-link`}>O link da agenda online</label>
            <input
              id={`${id}-link`}
              type="url"
              inputMode="url"
              placeholder="https://www.doctoralia.pt/…"
              value={linkRascunho}
              aria-invalid={erroDoLink ? true : undefined}
              aria-describedby={erroDoLink ? `${id}-erro-link` : undefined}
              onChange={(evento) => {
                setLinkRascunho(evento.target.value);
              }}
            />
            {erroDoLink && (
              <p className="m-erro" id={`${id}-erro-link`}>
                {erroDoLink}
              </p>
            )}
          </div>
        )}
      </Gaveta>
    </>
  );
}
