'use client';

import { useCallback, useRef, useState } from 'react';
import { pedirMeu } from './pedirMeu';

/**
 * A agenda da app (lib/agenda/agenda.js), partilhada pelo «Hoje» (as horas pedidas e as próximas horas) e pelo «Horário»
 * (o horário da semana e como te marcam consulta): a forma de marcar, o link da agenda online e a agenda guardada.
 *
 * guardar(mudanca, textoOk) manda a mudança (PATCH /api/meu) e, se correr bem, fica com o que o servidor guardou e avisa.
 * Os pedidos seguem um de cada vez, pela ordem dos toques, e a mudança pode ser uma função da agenda guardada mais
 * recente (agenda => ({ agenda: … })): dois toques seguidos não mandam cada um a sua agenda, com o segundo a apagar o
 * primeiro. Com { adiar: true }, devolve o resultado sem o aplicar (para uma animação acabar primeiro): aplicar() depois,
 * que fica com o último que o servidor guardou (se outro pedido acabou entretanto, é esse, e nada volta atrás).
 */
export function useAgenda(inicial, avisar) {
  const [forma, setForma] = useState(inicial.forma);
  const [link, setLink] = useState(inicial.link ?? '');
  const [agenda, setAgenda] = useState(inicial.agenda ?? { semanas: 2, profissionais: {} });
  const [ocupado, setOcupado] = useState(false);
  // O que o servidor guardou por último (mesmo o que ainda não se aplicou) e a fila dos pedidos
  const ultimo = useRef(null);
  const fila = useRef(Promise.resolve());
  const pendentes = useRef(0);
  const agendaGuardada = () => ultimo.current?.agenda ?? inicial.agenda ?? { semanas: 2, profissionais: {} };

  const aplicar = useCallback(() => {
    const resultado = ultimo.current;
    if (!resultado) return;
    setForma(resultado.formaDeMarcar);
    setLink(resultado.marcacaoOnline ?? '');
    if (resultado.agenda) setAgenda(resultado.agenda);
  }, []);

  const guardar = useCallback(
    (mudanca, textoOk, { adiar = false } = {}) => {
      pendentes.current += 1;
      setOcupado(true);
      const vez = fila.current.then(async () => {
        // Um erro a montar a mudança não deixa o «Guardar» preso nem a hora a meio: conta como não guardado
        let resultado;
        try {
          resultado = await pedirMeu(typeof mudanca === 'function' ? mudanca(agendaGuardada()) : mudanca);
        } catch {
          resultado = { ok: false };
        } finally {
          pendentes.current -= 1;
          if (!pendentes.current) setOcupado(false);
        }
        if (!resultado.ok) {
          avisar(resultado.erro ?? 'Não foi possível guardar.', 'erro');
          return null;
        }
        ultimo.current = resultado;
        if (!adiar) {
          aplicar();
          if (textoOk) avisar(textoOk);
        }
        return resultado;
      });
      fila.current = vez.catch(() => null);
      return vez;
    },
    [aplicar, avisar],
  );

  return { forma, setForma, link, setLink, agenda, ocupado, guardar, aplicar, pessoas: inicial.pessoas, duracao: inicial.duracao, morada: inicial.morada };
}
