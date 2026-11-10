'use client';

import { useEffect, useState } from 'react';
import { DURACOES, INTERVALOS, MAXIMO_PERIODOS, ONDE_DA_AGENDA, SEMANAS, agendaVazia, consultasPorSemana, horasDoProfissional } from '@/lib/agenda/agenda';
import { pedirMeu } from './pedirMeu';

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const ORDEM_DOS_DIAS = [1, 2, 3, 4, 5, 6, 0];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const ROTULOS = { livre: 'Livre', pedida: 'Pedida', ocupada: 'Ocupada' };

// "Terça, 10 de novembro" nas mensagens e "Terça, 10 nov." por cima das horas (para «Fechar este dia» caber ao lado):
// os mesmos nomes dos dias do horário
const diaCurto = (dia, curto = false) => {
  const data = new Date(`${dia}T12:00:00Z`);
  const mes = MESES[data.getUTCMonth()];
  return `${DIAS[data.getUTCDay()]}, ${data.getUTCDate()}${curto ? ` ${mes.slice(0, 3)}.` : ` de ${mes}`}`;
};

const formas = (clinica) => [
  { valor: 'contacto', nome: 'Pelo contacto', ajuda: 'O botão «Marcar consulta» abre o WhatsApp, com as perguntas já feitas, ou liga. Não há nada para gerir.' },
  {
    valor: 'horas',
    nome: 'Com horas livres no site',
    ajuda: clinica ? 'Cada pessoa da equipa preenche o horário uma vez, e o site mostra as horas livres sozinho.' : 'Preenches o horário uma vez, e o site mostra as horas livres sozinho.',
  },
  { valor: 'link', nome: 'Numa agenda online', ajuda: clinica ? 'Já usam a Doctoralia, o Calendly ou outra? O botão leva lá.' : 'Já usas a Doctoralia, o Calendly ou outra? O botão leva lá.' },
];

const minutos = (hora) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));
const hora = (total) => `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
const artigoDoDia = (ds) => (ds === 0 || ds === 6 ? 'ao' : 'à');

/**
 * A agenda na app (lib/agenda/agenda.js, pesquisa/14): como se marca consulta, o horário da semana de cada pessoa e as
 * próximas horas, com «Ocupada» e «Fechar este dia». Sem dados de pacientes.
 * inicial: { forma, link, agenda, pessoas: [{ id, nome }], duracao (minutos, do site), morada }.
 * opcoesOnde: 'consultorio' e/ou 'online'. semVagas: com «Sem vagas», o site não mostra horas. linkSite: o endereço do
 * site publicado, para a ligação «Guardar no calendário» da confirmação (sem ele, a confirmação vai sem ligação).
 */
export default function AgendaMeu({ inicial, clinica, opcoesOnde, semVagas, publicado, linkSite = '' }) {
  const { pessoas } = inicial;
  const [forma, setForma] = useState(inicial.forma);
  const [link, setLink] = useState(inicial.link);
  const [agenda, setAgenda] = useState(inicial.agenda ?? { semanas: 2, profissionais: {} });
  const [ativo, setAtivo] = useState(pessoas[0]?.id);
  const guardado = agenda.profissionais[ativo];
  const [rascunho, setRascunho] = useState(guardado ?? agendaVazia(inicial.duracao));
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const noSite = publicado ? 'O site já mostra isto.' : 'O site vai mostrar isto quando for publicado.';
  const nomeAtivo = pessoas.find((p) => p.id === ativo)?.nome ?? '';
  const mudouOHorario = JSON.stringify(guardado ? [guardado.duracao, guardado.intervalo, guardado.horario] : null) !== JSON.stringify([rascunho.duracao, rascunho.intervalo, rascunho.horario]);

  async function guardar(mudanca, textoOk) {
    setOcupado(true);
    setMensagem(null);
    const resultado = await pedirMeu(mudanca);
    setOcupado(false);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      return false;
    }
    setForma(resultado.formaDeMarcar);
    setLink(resultado.marcacaoOnline);
    if (resultado.agenda) {
      setAgenda(resultado.agenda);
      if (resultado.agenda.profissionais[ativo]) setRascunho(resultado.agenda.profissionais[ativo]);
    }
    setMensagem({ tipo: 'ok', texto: textoOk });
    return true;
  }

  // ---------- A forma de marcar ----------
  function escolherForma(valor) {
    if (valor === forma) return;
    if (valor === 'contacto') return guardar({ formaDeMarcar: 'contacto' }, `Fica pelo contacto: o botão «Marcar consulta» abre o WhatsApp. ${noSite}`);
    if (valor === 'link' && link) return guardar({ formaDeMarcar: 'link' }, `O botão passa a «Marcar online». ${noSite}`);
    if (valor === 'horas' && Object.keys(agenda.profissionais).length) return guardar({ formaDeMarcar: 'horas' }, `O site mostra as horas livres. ${noSite}`);
    // Falta o link ou o horário: escolhe-se aqui, e guarda-se com ele
    setMensagem(null);
    setForma(valor);
  }

  // ---------- O horário (o rascunho de quem está escolhido) ----------
  const mudarRascunho = (mudanca) => setRascunho((atual) => ({ ...atual, ...mudanca }));
  const mudarDia = (ds, periodos) => {
    const horario = { ...rascunho.horario };
    if (periodos.length) horario[ds] = periodos;
    else delete horario[ds];
    mudarRascunho({ horario });
  };
  const ligarDia = (ds) => mudarDia(ds, rascunho.horario[ds]?.length ? [] : [{ de: '09:00', ate: '13:00', onde: opcoesOnde[0] }]);
  const juntarPeriodo = (ds) => {
    const lista = rascunho.horario[ds];
    const ultimo = lista[lista.length - 1];
    const de = Math.min(minutos(ultimo.ate) + 60, 20 * 60);
    mudarDia(ds, [...lista, { de: hora(de), ate: hora(Math.min(de + 180, 23 * 60 + 45)), onde: ultimo.onde }]);
  };
  const mudarPeriodo = (ds, i, mudanca) => mudarDia(ds, rascunho.horario[ds].map((p, j) => (j === i ? { ...p, ...mudanca } : p)));

  function guardarHorario() {
    const prof = { ...rascunho, ...(guardado ? { fechados: guardado.fechados, ocupadas: guardado.ocupadas, pedidas: guardado.pedidas } : {}) };
    const nova = { ...agenda, profissionais: { ...agenda.profissionais, [ativo]: prof } };
    const quem = clinica ? ` de ${nomeAtivo}` : '';
    guardar({ agenda: nova, ...(forma === 'horas' ? { formaDeMarcar: 'horas' } : {}) }, `Horário${quem} guardado. ${noSite}`);
  }

  function escolherPessoa(id) {
    setAtivo(id);
    setRascunho(agenda.profissionais[id] ?? agendaVazia(inicial.duracao));
    setMensagem(null);
  }

  // ---------- As horas pedidas no site: «Ficou marcado?» e a confirmação para o paciente ----------
  // Todas as pessoas: numa clínica, quem usa a app responde por toda a equipa
  const pedidas =
    forma === 'horas'
      ? pessoas.flatMap((pessoa) => {
          const prof = agenda.profissionais[pessoa.id];
          return prof ? horasDoProfissional(prof, { semanas: agenda.semanas }).filter((h) => h.estado === 'pedida').map((h) => ({ ...h, quem: pessoa.id, nome: pessoa.nome })) : [];
        })
      : [];
  const [respondidas, setRespondidas] = useState([]);
  const [confirmacao, setConfirmacao] = useState(null);

  function mensagemDeConfirmacao(h) {
    const prof = agenda.profissionais[h.quem];
    const com = clinica ? `, com ${h.nome}` : '';
    const onde = h.onde === 'online' ? 'online (o link segue no dia)' : `no consultório${inicial.morada ? ` (${inicial.morada})` : ''}`;
    const dia = diaCurto(h.dia);
    const texto = `Olá! Fica marcada a consulta de ${dia.charAt(0).toLowerCase()}${dia.slice(1)}, às ${h.hora}${com}, ${onde}.`;
    if (!linkSite) return texto;
    // A página «A sua consulta» do site (lib/sites/marcado.js): a consulta vai depois do #, e não chega ao servidor
    // Sem domínio próprio, o endereço do site vem sem o início (/ana-agenda/): completa-se com o da app, que é o mesmo
    const raiz = new URL(linkSite.replace(/\/?$/, '/'), window.location.origin).href;
    const pagina = `${raiz}marcado.html#d=${h.chave}&m=${prof?.duracao ?? 50}&o=${h.onde}${clinica ? `&c=${encodeURIComponent(h.nome)}` : ''}`;
    return `${texto}\n\nPara a guardar no seu calendário, com um lembrete na véspera: ${pagina}`;
  }

  async function marcarPedida(h) {
    const prof = agenda.profissionais[h.quem];
    const pedidasDaPessoa = { ...prof.pedidas };
    delete pedidasDaPessoa[h.chave];
    const ok = await guardar(
      { agenda: { ...agenda, profissionais: { ...agenda.profissionais, [h.quem]: { ...prof, ocupadas: [...new Set([...prof.ocupadas, h.chave])], pedidas: pedidasDaPessoa } } } },
      `${diaCurto(h.dia)}, às ${h.hora}: marcado, saiu do site.`,
    );
    if (ok) setConfirmacao({ texto: mensagemDeConfirmacao(h) });
  }

  // «Não»: não ficou marcado, e a hora volta ao site. Enquanto não houver resposta, fica fora dele (lib/agenda/agenda.js)
  async function devolverPedida(h) {
    const prof = agenda.profissionais[h.quem];
    const pedidasDaPessoa = { ...prof.pedidas };
    delete pedidasDaPessoa[h.chave];
    const ok = await guardar(
      { agenda: { ...agenda, profissionais: { ...agenda.profissionais, [h.quem]: { ...prof, pedidas: pedidasDaPessoa } } } },
      `${diaCurto(h.dia)}, às ${h.hora}: não ficou marcado, voltou ao site.`,
    );
    if (ok) setRespondidas((lista) => [...lista, `${h.quem}~${h.chave}`]);
  }

  async function copiarConfirmacao() {
    try {
      await navigator.clipboard.writeText(confirmacao.texto);
      setMensagem({ tipo: 'ok', texto: 'Copiada. Cola-a na conversa do paciente.' });
    } catch {
      setMensagem({ tipo: 'erro', texto: 'Não foi possível copiar. Seleciona o texto e copia à mão.' });
    }
  }

  // A notificação abre a app com ?pedida=<quem>~<hora> (e, com «Sim, tirar do site», &resposta=sim): responde aqui
  useEffect(() => {
    const parametros = new URLSearchParams(window.location.search);
    const [quem, chave] = (parametros.get('pedida') ?? '').split('~');
    if (!quem || !chave) return;
    const pessoa = pessoas.find((p) => p.id === quem);
    const prof = inicial.agenda?.profissionais?.[quem];
    const h = prof && horasDoProfissional(prof, { semanas: inicial.agenda.semanas }).find((candidata) => candidata.chave === chave);
    if (parametros.get('resposta') === 'sim' && h && pessoa) {
      const comNome = { ...h, quem, nome: pessoa.nome };
      if (h.estado === 'pedida') marcarPedida(comNome);
      else if (h.estado === 'ocupada') setConfirmacao({ texto: mensagemDeConfirmacao(comNome) });
    }
    // «Não, volta ao site», na notificação
    if (parametros.get('resposta') === 'nao' && h?.estado === 'pedida' && pessoa) devolverPedida({ ...h, quem, nome: pessoa.nome });
    // Sai do endereço, para um recarregar não responder outra vez
    window.history.replaceState(null, '', `${window.location.pathname}#t-agenda`);
    // Só uma vez, ao abrir
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- As próximas horas ----------
  const mudarGuardado = (mudanca, textoOk) => guardar({ agenda: { ...agenda, profissionais: { ...agenda.profissionais, [ativo]: { ...guardado, ...mudanca } } } }, textoOk);
  function tocarHora(h) {
    // Uma hora pedida no site: é o «Sim, ficou marcado», com a confirmação para o paciente
    if (h.estado === 'pedida') return marcarPedida({ ...h, quem: ativo, nome: nomeAtivo });
    const livre = h.estado === 'ocupada';
    const ocupadas = livre ? guardado.ocupadas.filter((c) => c !== h.chave) : [...guardado.ocupadas, h.chave];
    const pedidas = { ...guardado.pedidas };
    delete pedidas[h.chave];
    const quando = `${diaCurto(h.dia)}, às ${h.hora}`;
    mudarGuardado({ ocupadas, pedidas }, livre ? `${quando}: livre outra vez, volta ao site.` : `${quando}: ocupada, saiu do site.`);
  }
  function fecharDia(dia, fechado) {
    const fechados = fechado ? guardado.fechados.filter((d) => d !== dia) : [...guardado.fechados, dia];
    const quando = diaCurto(dia);
    mudarGuardado({ fechados }, fechado ? `${quando}: aberto outra vez.` : `${quando}: fechado, saiu do site.`);
  }

  const horas = guardado ? horasDoProfissional(guardado, { semanas: agenda.semanas }) : [];
  const porDia = [];
  for (const h of horas) {
    if (porDia.at(-1)?.dia !== h.dia) porDia.push({ dia: h.dia, horas: [] });
    porDia.at(-1).horas.push(h);
  }
  const consultas = consultasPorSemana(rascunho);

  return (
    <section className="grupo" aria-labelledby="t-agenda">
      <h2 id="t-agenda">{clinica ? 'Como se marca consulta' : 'Como te marcam consulta'}</h2>
      <p className="campo__ajuda">{clinica ? 'Escolham a forma que vos dá menos trabalho. Muda-se quando quiserem.' : 'Escolhe a forma que te dá menos trabalho. Muda-se quando quiseres.'}</p>
      <div className="formas" role="radiogroup" aria-labelledby="t-agenda">
        {formas(clinica).map((opcao) => (
          <button key={opcao.valor} type="button" className="forma" role="radio" aria-checked={forma === opcao.valor} disabled={ocupado} onClick={() => escolherForma(opcao.valor)}>
            <strong>{opcao.nome}</strong>
            <span>{opcao.ajuda}</span>
          </button>
        ))}
      </div>

      {forma === 'link' && (
        <form
          className="formulario-linha"
          onSubmit={(evento) => {
            evento.preventDefault();
            guardar({ marcacaoOnline: link, formaDeMarcar: 'link' }, `O botão passa a «Marcar online». ${noSite}`);
          }}
        >
          <div className="campo">
            <label htmlFor="agenda-link">O link da agenda online</label>
            <input id="agenda-link" type="url" inputMode="url" placeholder="https://www.doctoralia.pt/…" value={link} onChange={(evento) => setLink(evento.target.value)} />
          </div>
          <button className="botao botao--tinta" type="submit" disabled={ocupado || !link.trim()}>
            Guardar
          </button>
        </form>
      )}

      {confirmacao && (
        <div className="agenda-confirmacao">
          <p className="agenda-confirmacao__titulo">Marcado. Saiu do site.</p>
          <p className="campo__ajuda">Queres enviar a confirmação ao paciente? Podes mudar o texto.</p>
          <div className="campo">
            <label htmlFor="agenda-confirmacao">A mensagem</label>
            <textarea id="agenda-confirmacao" rows={7} value={confirmacao.texto} onChange={(evento) => setConfirmacao({ texto: evento.target.value })} />
          </div>
          <div className="agenda-acoes">
            <a className="botao botao--tinta" href={`https://wa.me/?text=${encodeURIComponent(confirmacao.texto)}`} target="_blank" rel="noopener noreferrer">
              Enviar pelo WhatsApp
            </a>
            <button type="button" className="botao botao--contorno" onClick={copiarConfirmacao}>
              Copiar
            </button>
          </div>
          <p className="campo__ajuda">«Enviar pelo WhatsApp» abre o WhatsApp, e escolhes a conversa do paciente: não precisamos do número dele.</p>
          <button type="button" className="agenda-texto" onClick={() => setConfirmacao(null)}>
            Fechar
          </button>
        </div>
      )}

      {pedidas
        .filter((h) => !respondidas.includes(`${h.quem}~${h.chave}`))
        .map((h) => (
          <div key={`${h.quem}~${h.chave}`} className="agenda-pedida" role="group" aria-label={`Hora pedida: ${diaCurto(h.dia)}, às ${h.hora}`}>
            <p className="agenda-pedida__titulo">Pediram uma hora no site</p>
            <p>
              {diaCurto(h.dia)}, às {h.hora}
              {clinica ? `, com ${h.nome}` : ''}. A mensagem chega pelo WhatsApp. Ficou marcado?
            </p>
            <p className="campo__ajuda">Enquanto não responderes, a hora fica fora do site.</p>
            <div className="agenda-acoes">
              <button type="button" className="botao botao--tinta" disabled={ocupado} onClick={() => marcarPedida(h)}>
                Sim, tirar do site
              </button>
              <button type="button" className="botao botao--contorno" disabled={ocupado} onClick={() => devolverPedida(h)}>
                Não, volta ao site
              </button>
            </div>
          </div>
        ))}

      {forma === 'horas' && (
        <>
          {semVagas && <p className="nota-app">{clinica ? 'A clínica está sem vagas' : 'Estás sem vagas'}: enquanto for assim, as horas não aparecem no site.</p>}
          {clinica && pessoas.length > 1 && (
            <div className="agenda-pessoas" role="group" aria-label="De quem é o horário">
              {pessoas.map((pessoa) => (
                <button key={pessoa.id} type="button" className="agenda-pessoa" aria-pressed={pessoa.id === ativo} onClick={() => escolherPessoa(pessoa.id)}>
                  {pessoa.nome}
                </button>
              ))}
            </div>
          )}

          <h3 className="agenda-titulo">{clinica ? `O horário da semana de ${nomeAtivo}` : 'O horário da semana'}</h3>
          <p className="campo__ajuda">Preenche-se uma vez. As horas livres calculam-se sozinhas, com a duração da consulta e o intervalo.</p>
          <div className="agenda-duas">
            <div className="campo">
              <label htmlFor="agenda-duracao">Consulta</label>
              <select id="agenda-duracao" value={rascunho.duracao} onChange={(evento) => mudarRascunho({ duracao: Number(evento.target.value) })}>
                {DURACOES.map((d) => (
                  <option key={d} value={d}>{`${d} minutos`}</option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor="agenda-intervalo">Intervalo</label>
              <select id="agenda-intervalo" value={rascunho.intervalo} onChange={(evento) => mudarRascunho({ intervalo: Number(evento.target.value) })}>
                {INTERVALOS.map((i) => (
                  <option key={i} value={i}>{i ? `${i} minutos` : 'Sem intervalo'}</option>
                ))}
              </select>
            </div>
          </div>
          <ul className="agenda-dias">
            {ORDEM_DOS_DIAS.map((ds) => {
              const periodos = rascunho.horario[ds] ?? [];
              return (
                <li key={ds} className="agenda-dia">
                  <label className="interruptor agenda-dia__cabeca">
                    <input type="checkbox" role="switch" checked={periodos.length > 0} aria-label={`Consultas ${artigoDoDia(ds)} ${DIAS[ds].toLowerCase()}`} onChange={() => ligarDia(ds)} />
                    <span className="interruptor__trilho" aria-hidden="true" />
                    <span>{DIAS[ds]}</span>
                  </label>
                  {periodos.length === 0 && <p className="agenda-dia__fora">Sem consultas</p>}
                  {periodos.map((periodo, i) => (
                    <div key={i} className="agenda-periodo">
                      <input type="time" step="900" value={periodo.de} aria-label={`${DIAS[ds]}: começa às`} onChange={(evento) => mudarPeriodo(ds, i, { de: evento.target.value })} />
                      <span>às</span>
                      <input type="time" step="900" value={periodo.ate} aria-label={`${DIAS[ds]}: acaba às`} onChange={(evento) => mudarPeriodo(ds, i, { ate: evento.target.value })} />
                      <button type="button" className="agenda-tirar" aria-label={`Tirar este período de ${DIAS[ds].toLowerCase()}`} onClick={() => mudarDia(ds, periodos.filter((_, j) => j !== i))}>
                        ×
                      </button>
                      {opcoesOnde.length > 1 && (
                        <select aria-label={`${DIAS[ds]}: onde`} value={periodo.onde} onChange={(evento) => mudarPeriodo(ds, i, { onde: evento.target.value })}>
                          {opcoesOnde.map((onde) => (
                            <option key={onde} value={onde}>
                              {ONDE_DA_AGENDA[onde]}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ))}
                  {periodos.length > 0 && periodos.length < MAXIMO_PERIODOS && (
                    <button type="button" className="agenda-mais" onClick={() => juntarPeriodo(ds)}>
                      + Outro período
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="agenda-resumo">
            Cabem <strong>{consultas === 1 ? '1 consulta' : `${consultas} consultas`}</strong> por semana. O site mostra as próximas{' '}
            <select
              aria-label="Quantas semanas o site mostra"
              value={agenda.semanas}
              disabled={ocupado}
              onChange={(evento) => guardar({ agenda: { ...agenda, semanas: Number(evento.target.value) } }, `O site mostra ${evento.target.value === '1' ? 'a próxima semana' : `as próximas ${evento.target.value} semanas`}.`)}
            >
              {SEMANAS.map((s) => (
                <option key={s} value={s}>{`${s} ${s === 1 ? 'semana' : 'semanas'}`}</option>
              ))}
            </select>
            .
          </p>
          <button type="button" className="botao botao--tinta" disabled={ocupado || (!mudouOHorario && guardado) || consultas === 0} onClick={guardarHorario}>
            {!mudouOHorario && guardado ? 'Horário guardado' : 'Guardar o horário'}
          </button>
          {consultas === 0 && <p className="campo__ajuda">Liga pelo menos um dia, com tempo para uma consulta.</p>}

          {guardado && (
            <>
              <h3 className="agenda-titulo">As próximas horas</h3>
              <p className="campo__ajuda">É o que o site mostra. Marcaste uma hora por telefone? Toca nela, e sai do site.</p>
              <ul className="agenda-legenda" aria-hidden="true">
                <li><span className="agenda-amostra" />Livre</li>
                <li><span className="agenda-amostra agenda-amostra--pedida" />Pedida</li>
                <li><span className="agenda-amostra agenda-amostra--ocupada" />Ocupada</li>
              </ul>
              {porDia.length === 0 && <p className="nota-app">Sem horas nas próximas semanas.</p>}
              {porDia.map(({ dia, horas: doDia }) => {
                const fechado = doDia[0].estado === 'fechada';
                return (
                  <div key={dia} className="agenda-dia-horas">
                    <div className="agenda-dia-horas__cabeca">
                      <strong>{diaCurto(dia, true)}</strong>
                      <button type="button" className="agenda-texto" disabled={ocupado} onClick={() => fecharDia(dia, fechado)}>
                        {fechado ? 'Abrir este dia' : 'Fechar este dia'}
                      </button>
                    </div>
                    {fechado ? (
                      <p className="campo__ajuda">Fechado: este dia não aparece no site.</p>
                    ) : (
                      <div className="agenda-horas">
                        {doDia.map((h) => (
                          <button
                            key={h.chave}
                            type="button"
                            className={`agenda-hora agenda-hora--${h.estado}`}
                            disabled={ocupado}
                            aria-label={`${h.hora}, ${ROTULOS[h.estado].toLowerCase()}: ${h.estado === 'ocupada' ? 'tocar para a pôr livre' : 'tocar para a pôr ocupada'}`}
                            onClick={() => tocarHora(h)}
                          >
                            <b>{h.hora}</b>
                            <small>{h.estado === 'livre' && h.onde === 'online' ? 'Online' : ROTULOS[h.estado]}</small>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <p className="campo__ajuda">Vais de férias? O aviso no site, aqui em baixo, também fecha esses dias.</p>
            </>
          )}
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
