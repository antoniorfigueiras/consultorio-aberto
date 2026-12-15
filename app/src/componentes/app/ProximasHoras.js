'use client';

import { useEffect, useRef, useState } from 'react';
import { horasDoProfissional } from '@/lib/agenda/agenda';
import { SAIR, SUAVE, abanar, acabou, animar, movimentoReduzido, vibrar } from './animar';
import { CURTOS, diaDaSemanaDe, diaPorExtenso, fecharDia as fecharDiaNaAgenda, marcarHora, numeroDoDia, plural, somarDias } from './agendaDaApp';
import { bilheteDe, quandoPorExtenso } from './PedidasMeu';

const ROTULOS = { livre: 'Livre', pedida: 'Pedida', ocupada: 'Marcada' };
const FORMAS = { contacto: 'pelo contacto (WhatsApp ou telefone)', link: 'na agenda online' };
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// Um número das contas que pisca uma vez quando muda, para se ver o que mudou
function Conta({ valor, children }) {
  const elemento = useRef(null);
  const anterior = useRef(valor);
  useEffect(() => {
    if (anterior.current === valor) return;
    anterior.current = valor;
    animar(elemento.current, [{ backgroundColor: 'rgba(242, 166, 90, .45)' }, { backgroundColor: 'rgba(242, 166, 90, 0)' }], { duration: 1100, easing: 'ease-out' });
  }, [valor]);
  return <b ref={elemento}>{children}</b>;
}

// "7 horas livres, 1 por responder e 2 marcadas" (sem o que for zero)
function Contas({ livres, pedidas, ocupadas, semanas }) {
  const partes = [
    livres > 0 && (
      <Conta key="livres" valor={livres}>
        {plural(livres, 'hora livre', 'horas livres')}
      </Conta>
    ),
    pedidas > 0 && (
      <Conta key="pedidas" valor={pedidas}>
        {pedidas} por responder
      </Conta>
    ),
    ocupadas > 0 && (
      <Conta key="ocupadas" valor={ocupadas}>
        {plural(ocupadas, 'marcada', 'marcadas')}
      </Conta>
    ),
  ].filter(Boolean);
  const quando = semanas === 1 ? 'Na próxima semana' : `Nas próximas ${semanas} semanas`;
  if (!partes.length) return <p className="m-semana__resumo">{quando}, não há horas.</p>;
  return (
    <p className="m-semana__resumo">
      {quando}:{' '}
      {partes.map((parte, i) => (
        <span key={parte.key}>
          {i === 0 ? '' : i === partes.length - 1 ? ' e ' : ', '}
          {parte}
        </span>
      ))}
      .
    </p>
  );
}

/**
 * As próximas horas, no «Hoje»: as contas da semana, os dias (com um ponto por hora) e as horas do dia escolhido. Marcaste
 * por telefone? Toca na hora, e sai do site (vira-se, e fica riscada); «Fechar este dia» tira o dia inteiro (as horas
 * caem). Uma hora pedida leva ao bilhete dela. O ecrã muda logo, e guarda-se por trás; se não se guardar, volta atrás.
 * agenda: useAgenda(). aviso: o aviso no site (os dias dele não aparecem no site). irPara(aba): abre outra aba.
 */
export default function ProximasHoras({ agenda: estado, clinica, semVagas, aviso, hoje, irPara }) {
  const { forma, agenda, guardar, pessoas } = estado;
  const comHorario = pessoas.filter((pessoa) => agenda.profissionais[pessoa.id]);
  const [quem, setQuem] = useState(comHorario[0]?.id ?? null);
  const ativo = agenda.profissionais[quem] ? quem : (comHorario[0]?.id ?? null);
  const prof = ativo ? agenda.profissionais[ativo] : null;
  // O que já mudou no ecrã enquanto se guarda: '<quem>~<hora>' → 'ocupada' ou 'livre', '<quem>~<dia>' → fechado
  const [provisorio, setProvisorio] = useState({});
  const [escolhido, setEscolhido] = useState(null);
  // As horas entram a deslizar quando se escolhe outro dia ou se abre um dia fechado (ao abrir a app, já lá estão)
  const [entrar, setEntrar] = useState(false);
  const grelha = useRef(null);
  const faixa = useRef(null);

  // O dia escolhido fica à vista na faixa dos dias
  useEffect(() => {
    if (!escolhido) return;
    faixa.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth', block: 'nearest', inline: 'nearest' });
  }, [escolhido]);

  const cabeca = (
    <h2 className="m-titulo-seccao" id="t-proximas">
      As próximas horas
    </h2>
  );

  if (forma !== 'horas' || !prof) {
    return (
      <section className="m-semana" aria-labelledby="t-proximas">
        {cabeca}
        <p className="m-sem-horas">
          {forma !== 'horas'
            ? `Os pacientes marcam ${FORMAS[forma] ?? FORMAS.contacto}: não há horas para gerir aqui.`
            : clinica
              ? 'Ainda não há horário: o site mostra as horas livres assim que pintarem o de cada pessoa.'
              : 'Ainda não há horário: o site mostra as horas livres assim que o pintares.'}{' '}
          <button type="button" className="m-texto-botao" onClick={() => irPara('horario')}>
            {forma !== 'horas' ? 'Mudar' : 'Pintar o horário'}
          </button>
        </p>
      </section>
    );
  }

  const comAviso = (dia) => Boolean(aviso) && aviso.de <= dia && dia <= aviso.ate;
  // O estado de cada hora (como em lib/agenda/agenda.js), com o que ainda se está a guardar por cima
  const estadoDe = (h) => {
    if (provisorio[`${ativo}~${h.dia}`] ?? prof.fechados?.includes(h.dia)) return 'fechada';
    const mudou = provisorio[`${ativo}~${h.chave}`];
    if (mudou) return mudou;
    if (prof.ocupadas?.includes(h.chave)) return 'ocupada';
    if (prof.pedidas?.[h.chave]) return 'pedida';
    return 'livre';
  };
  const dias = Array.from({ length: agenda.semanas * 7 }, (_, i) => somarDias(hoje, i));
  const porDia = new Map(dias.map((dia) => [dia, []]));
  const contas = { livres: 0, pedidas: 0, ocupadas: 0 };
  for (const hora of horasDoProfissional(prof, { semanas: agenda.semanas })) {
    const h = { ...hora, estado: estadoDe(hora) };
    porDia.get(h.dia)?.push(h);
    if (h.estado === 'livre' && !comAviso(h.dia)) contas.livres += 1;
    else if (h.estado === 'pedida') contas.pedidas += 1;
    else if (h.estado === 'ocupada') contas.ocupadas += 1;
  }
  // Sem escolha, o primeiro dia com horas (fora do aviso)
  const primeiro = dias.find((d) => porDia.get(d).length && !comAviso(d)) ?? dias.find((d) => porDia.get(d).length) ?? dias[0];
  const dia = escolhido && porDia.has(escolhido) ? escolhido : primeiro;
  const doDia = porDia.get(dia) ?? [];
  const fechado = doDia.length > 0 && doDia.every((h) => h.estado === 'fechada');
  const foraPeloAviso = comAviso(dia);

  function tocarHora(h, botao) {
    // Uma hora pedida responde-se no bilhete dela, lá em cima
    if (h.estado === 'pedida') {
      const bilhete = bilheteDe(ativo, h.chave);
      if (!bilhete) return;
      bilhete.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => abanar(bilhete, 7), 350);
      return;
    }
    const chave = `${ativo}~${h.chave}`;
    if (chave in provisorio) return;
    const marcada = h.estado === 'livre';
    const pessoa = ativo;
    vibrar(10);
    // A hora vira-se e, a meio, já mostra o estado novo
    const vira = animar(botao, [{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)', offset: 0.5 }, { transform: 'rotateX(0)' }], { duration: 480, easing: SUAVE });
    const trocar = () => setProvisorio((atual) => ({ ...atual, [chave]: marcada ? 'ocupada' : 'livre' }));
    if (vira) setTimeout(trocar, 200);
    else trocar();
    Promise.all([
      guardar((atual) => ({ agenda: marcarHora(atual, pessoa, h.chave, marcada) }), `${quandoPorExtenso(h)}: ${marcada ? 'marcada, saiu do site' : 'livre outra vez, volta ao site'}.`),
      vira ? esperar(220) : null,
    ]).then(() =>
      setProvisorio((atual) => {
        const resto = { ...atual };
        delete resto[chave];
        return resto;
      }),
    );
  }

  async function mudarDia() {
    const chave = `${ativo}~${dia}`;
    if (chave in provisorio) return;
    const fechar = !fechado;
    const pessoa = ativo;
    const qual = dia;
    vibrar(14);
    // Ao fechar, as horas caem uma a uma
    if (fechar) {
      const horas = [...(grelha.current?.querySelectorAll('.m-hora') ?? [])];
      await Promise.all(
        horas.map((botao, i) =>
          acabou(animar(botao, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(18px) rotate(4deg)' }], { duration: 300, delay: i * 35, easing: SAIR, fill: 'forwards' })),
        ),
      );
    }
    if (!fechar) setEntrar(true);
    setProvisorio((atual) => ({ ...atual, [chave]: fechar }));
    await guardar((atual) => ({ agenda: fecharDiaNaAgenda(atual, pessoa, qual, fechar) }), `${diaPorExtenso(qual)}: ${fechar ? 'fechado, saiu do site' : 'aberto outra vez'}.`);
    setProvisorio((atual) => {
      const resto = { ...atual };
      delete resto[chave];
      return resto;
    });
  }

  return (
    <section className="m-semana" aria-labelledby="t-proximas">
      {cabeca}
      {clinica && comHorario.length > 1 && (
        <div className="m-pessoas" role="group" aria-label="De quem são as horas">
          {comHorario.map((pessoa) => (
            <button
              key={pessoa.id}
              type="button"
              className="m-pessoa"
              aria-pressed={pessoa.id === ativo}
              onClick={() => {
                setQuem(pessoa.id);
                setEscolhido(null);
                setEntrar(true);
              }}
            >
              {pessoa.nome}
            </button>
          ))}
        </div>
      )}
      <Contas {...contas} semanas={agenda.semanas} />
      {semVagas && <p className="m-nota">{clinica ? 'A clínica está sem vagas' : 'Estás sem vagas'}: enquanto for assim, as horas não aparecem no site.</p>}

      <div className="m-dias" role="group" aria-label={`Os próximos ${dias.length} dias`} ref={faixa}>
        {dias.map((d) => {
          const horas = porDia.get(d);
          return (
            <button
              key={d}
              type="button"
              className={`m-dia${horas.length ? '' : ' m-dia--vazio'}`}
              aria-pressed={d === dia}
              aria-label={`${diaPorExtenso(d)}: ${horas.length ? plural(horas.length, 'hora', 'horas') : 'sem consultas'}`}
              onClick={() => {
                if (d === dia) return;
                vibrar(6);
                setEscolhido(d);
                setEntrar(true);
              }}
            >
              <small>{CURTOS[diaDaSemanaDe(d)]}</small>
              <b>{numeroDoDia(d)}</b>
              <span className="m-dia__pontos">
                {horas.slice(0, 6).map((h) => (
                  <i key={h.chave} className={comAviso(d) && h.estado === 'livre' ? 'fechada' : h.estado} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="m-horas-cabeca">
        <strong>{diaPorExtenso(dia)}</strong>
        {doDia.length > 0 && !foraPeloAviso && (
          <button type="button" className="m-texto-botao" onClick={mudarDia}>
            {fechado ? 'Abrir este dia' : 'Fechar este dia'}
          </button>
        )}
      </div>
      {!doDia.length ? (
        <p className="m-horas-dica">
          Sem consultas neste dia.{' '}
          <button type="button" className="m-texto-botao" onClick={() => irPara('horario')}>
            Mudar o horário
          </button>
        </p>
      ) : foraPeloAviso ? (
        <p className="m-horas-fechado">É um dia do aviso no site: as horas deste dia não aparecem.</p>
      ) : fechado ? (
        <p className="m-horas-fechado" key={`fechado-${dia}`}>
          Fechado: este dia não aparece no site.
        </p>
      ) : (
        <>
          <div className={`m-horas${entrar ? ' m-horas--entra' : ''}`} key={`${ativo}-${dia}`} ref={grelha}>
            {doDia.map((h) => {
              const online = h.onde === 'online';
              return (
                <button
                  key={h.chave}
                  type="button"
                  className={`m-hora m-hora--${h.estado}${online ? ' m-hora--online' : ''}`}
                  aria-label={`${h.hora}, ${ROTULOS[h.estado].toLowerCase()}${online ? ', online' : ''}: ${
                    h.estado === 'pedida' ? 'responde no bilhete, lá em cima' : h.estado === 'ocupada' ? 'toca para a pôr livre' : 'toca para a marcar'
                  }`}
                  onClick={(evento) => tocarHora(h, evento.currentTarget)}
                >
                  <b>{h.hora}</b>
                  <small>
                    {ROTULOS[h.estado]}
                    {online && h.estado !== 'ocupada' ? ' · online' : ''}
                  </small>
                </button>
              );
            })}
          </div>
          <p className="m-horas-dica">Marcaste por telefone? Toca na hora, e sai do site.</p>
        </>
      )}
    </section>
  );
}
