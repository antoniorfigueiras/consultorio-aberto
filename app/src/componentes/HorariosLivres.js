'use client';

import { useState } from 'react';
import { MAXIMO_HORARIOS, ONDE, agoraEmLisboa, comMaiuscula, diaPorExtenso, horariosFuturos, somarDias } from '@/lib/disponibilidade';
import { pedirMeu } from './pedirMeu';

/**
 * As horas livres que o site mostra. O paciente toca numa e pede-a por WhatsApp.
 * opcoesOnde: 'consultorio' e/ou 'online', conforme o profissional dá consultas.
 */
export default function HorariosLivres({ inicial, opcoesOnde, semVagas, publicado }) {
  const [horarios, setHorarios] = useState(inicial);
  const [novo, setNovo] = useState({ dia: '', hora: '', onde: opcoesOnde[0] });
  const [mensagem, setMensagem] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const hoje = agoraEmLisboa().dia;
  const futuros = horariosFuturos(horarios);
  const noSite = publicado ? 'Já aparece no teu site.' : 'Vai aparecer quando o teu site for publicado.';

  async function guardar(lista, textoOk) {
    setOcupado(true);
    setMensagem(null);
    const resultado = await pedirMeu({ horariosLivres: lista });
    setOcupado(false);
    if (!resultado.ok) {
      setMensagem({ tipo: 'erro', texto: resultado.erro ?? 'Não foi possível guardar.' });
      return false;
    }
    setHorarios(resultado.horariosLivres);
    setMensagem({ tipo: 'ok', texto: textoOk });
    return true;
  }

  async function juntar(evento) {
    evento.preventDefault();
    if (!novo.dia || !novo.hora) {
      setMensagem({ tipo: 'erro', texto: 'Escolhe o dia e a hora.' });
      return;
    }
    if (await guardar([...futuros, novo], `Horário juntado. ${noSite}`)) setNovo({ ...novo, hora: '' });
  }

  const porExtenso = (horario) => `${comMaiuscula(diaPorExtenso(horario.dia))}, às ${horario.hora}`;

  return (
    <section className="grupo" aria-labelledby="t-horarios">
      <h2 id="t-horarios">Horários livres</h2>
      <p className="campo__ajuda">
        Mostra no site as horas que tens livres. O paciente toca numa e pede-a por WhatsApp, com a mensagem já escrita. Quando a marcares, carrega em «Já
        está marcado» e ela sai do site, para mais ninguém a pedir. As horas que já passaram saem sozinhas.
      </p>
      {semVagas && <p className="nota-app">Estás sem vagas: enquanto for assim, os horários livres não aparecem no site.</p>}

      {futuros.length ? (
        <ul className="lista-horarios">
          {futuros.map((horario) => (
            <li key={`${horario.dia} ${horario.hora}`}>
              <span className="lista-horarios__quando">
                <strong>{comMaiuscula(diaPorExtenso(horario.dia))}</strong>
                <span>
                  às {horario.hora} · {ONDE[horario.onde]}
                </span>
              </span>
              <button
                type="button"
                className="botao botao--contorno botao--pequeno"
                disabled={ocupado}
                aria-label={`Já está marcado: tirar do site o horário de ${porExtenso(horario)}`}
                onClick={() =>
                  guardar(
                    futuros.filter((outro) => outro !== horario),
                    `${porExtenso(horario)}: saiu do site. Se desmarcarem, volta a juntá-lo.`,
                  )
                }
              >
                Já está marcado
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="nota-app">Ainda não tens horários livres no site.</p>
      )}

      <form className="formulario-linha" onSubmit={juntar} noValidate>
        <div className="campo">
          <label htmlFor="horario-dia">Dia</label>
          <input
            id="horario-dia"
            type="date"
            min={hoje}
            max={somarDias(hoje, 90)}
            value={novo.dia}
            onChange={(evento) => setNovo({ ...novo, dia: evento.target.value })}
          />
        </div>
        <div className="campo">
          <label htmlFor="horario-hora">Hora</label>
          <input id="horario-hora" type="time" step="900" value={novo.hora} onChange={(evento) => setNovo({ ...novo, hora: evento.target.value })} />
        </div>
        {opcoesOnde.length > 1 && (
          <div className="campo">
            <label htmlFor="horario-onde">Onde</label>
            <select id="horario-onde" value={novo.onde} onChange={(evento) => setNovo({ ...novo, onde: evento.target.value })}>
              {opcoesOnde.map((onde) => (
                <option key={onde} value={onde}>
                  {ONDE[onde]}
                </option>
              ))}
            </select>
          </div>
        )}
        <button className="botao botao--tinta" type="submit" disabled={ocupado || futuros.length >= MAXIMO_HORARIOS}>
          Juntar horário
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
