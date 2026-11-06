// A página «A sua consulta» (marcado.html) de cada site com agenda (lib/agenda/agenda.js). O profissional envia-a ao paciente
// na mensagem de confirmação, com a consulta no fim da ligação: marcado.html#d=2026-11-10T15:00&m=50&o=consultorio&c=…
// A página monta-se no telemóvel do paciente, a partir dessa ligação: a data e a hora nunca chegam ao servidor (o que
// vem depois do # não sai do browser). «Guardar no meu calendário» cria lá mesmo um ficheiro .ics, com um lembrete na
// véspera; «Google Calendar» abre o Google com a consulta preenchida. Os atributos não são data-quando: o script do site
// apaga os data-quando que já passaram (as horas livres).
import { cru, html } from './html.js';

const SCRIPT = `
(() => {
  const raiz = document.querySelector('[data-consulta]');
  const p = new URLSearchParams(location.hash.slice(1));
  const inicio = p.get('d') || '';
  const minutos = Number(p.get('m'));
  const onde = p.get('o') === 'online' ? 'online' : 'consultorio';
  const com = (p.get('c') || '').slice(0, 80);
  if (!/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}$/.test(inicio) || !(minutos >= 15 && minutos <= 240)) return;
  const [dia, hora] = inicio.split('T');
  const [a, me, d] = dia.split('-').map(Number);
  const [h, mi] = hora.split(':').map(Number);
  const fimMin = h * 60 + mi + minutos;
  const fim = String(Math.floor(fimMin / 60) % 24).padStart(2, '0') + ':' + String(fimMin % 60).padStart(2, '0');
  const data = new Date(Date.UTC(a, me - 1, d, 12));
  const porExtenso = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(data);
  const nome = raiz.dataset.nome;
  const morada = raiz.dataset.morada;
  const quem = com ? com + ' (' + nome + ')' : nome;
  raiz.querySelector('[data-consulta-quando]').textContent = porExtenso.charAt(0).toUpperCase() + porExtenso.slice(1) + ', das ' + hora + ' às ' + fim;
  raiz.querySelector('[data-consulta-onde]').textContent = (com ? 'Com ' + com + '. ' : '') + (onde === 'online' ? 'Consulta online: o link segue no dia.' : morada);
  const titulo = 'Consulta com ' + quem;
  const lugar = onde === 'online' ? 'Online' : morada;
  const carimbo = (x) => x.replace(/[-:]/g, '') + '00';
  const fimISO = dia + 'T' + fim;
  const agora = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const escapar = (t) => String(t).replace(/([,;\\\\])/g, '\\\\$1');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Consultorio Aberto//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', 'UID:' + carimbo(inicio) + '-' + Math.random().toString(36).slice(2) + '@consultorioaberto.pt', 'DTSTAMP:' + agora,
    'DTSTART;TZID=Europe/Lisbon:' + carimbo(inicio), 'DTEND;TZID=Europe/Lisbon:' + carimbo(fimISO),
    'SUMMARY:' + escapar(titulo), 'LOCATION:' + escapar(lugar),
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + escapar(titulo + ', amanhã às ' + hora), 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\\r\\n');
  const guardar = raiz.querySelector('[data-ics]');
  guardar.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  guardar.download = 'consulta-' + dia + '.ics';
  const google = new URL('https://calendar.google.com/calendar/render');
  google.searchParams.set('action', 'TEMPLATE');
  google.searchParams.set('text', titulo);
  google.searchParams.set('dates', carimbo(inicio) + '/' + carimbo(fimISO));
  google.searchParams.set('ctz', 'Europe/Lisbon');
  if (lugar) google.searchParams.set('location', lugar);
  raiz.querySelector('[data-google]').href = google.href;
  raiz.querySelector('[data-com-consulta]').hidden = false;
  raiz.querySelector('[data-sem-consulta]').hidden = true;
})();
`;

/** O conteúdo da página (vai dentro do documento do site, com o desenho da família) */
export const paginaDaConsulta = (ctx) =>
  html`<section class="seccao seccao--legal" aria-labelledby="t-consulta"><div class="contentor estreito consulta" data-consulta data-nome="${ctx.nome}" data-morada="${ctx.contactos.morada ?? ''}">
  <h1 id="t-consulta">A sua consulta</h1>
  <div data-com-consulta hidden>
    <p class="consulta__quando" data-consulta-quando></p>
    <p class="consulta__onde" data-consulta-onde></p>
    <p class="consulta__botoes"><a class="botao botao--acento" data-ics href="#">Guardar no meu calendário</a> <a class="botao" data-google href="#" rel="noopener">Google Calendar</a></p>
    <p class="consulta__nota">O calendário do seu telemóvel lembra-o na véspera. Esta página monta-se no seu telemóvel: a data e a hora vão na própria ligação.</p>
  </div>
  <p data-sem-consulta>Esta ligação não traz uma consulta. Se recebeu uma confirmação, abra a ligação completa da mensagem.</p>
</div></section>
<script>${cru(SCRIPT)}</script>`;
