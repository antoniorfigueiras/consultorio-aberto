import { readdir } from 'node:fs/promises';
import { COPIAS } from './caminhos';

// As pastas das cópias têm a data e a hora no nome (2026-10-27_033000), na hora do servidor
const NOME = /^(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})(\d{2})$/;

// Há quantas horas foi feita a última cópia de segurança, ou null se ainda não houver nenhuma
export async function horasDesdeAUltimaCopia() {
  const ultima = (await readdir(COPIAS).catch(() => [])).filter((nome) => NOME.test(nome)).sort().at(-1);
  if (!ultima) return null;
  const [, ano, mes, dia, hora, minuto, segundo] = ultima.match(NOME).map(Number);
  return (Date.now() - new Date(ano, mes - 1, dia, hora, minuto, segundo)) / 3_600_000;
}

// O que o painel mostra. As cópias são diárias: passadas 36 horas sem uma nova, alguma coisa falhou.
export function estadoDasCopias(horas) {
  if (horas === null) return { atrasada: true, texto: 'Ainda não há cópias de segurança. Vê o producao/LEIA-ME.md.' };
  const inteiras = Math.round(horas);
  const quando =
    inteiras < 1 ? 'há menos de uma hora' : inteiras === 1 ? 'há 1 hora' : inteiras < 48 ? `há ${inteiras} horas` : `há ${Math.floor(inteiras / 24)} dias`;
  return horas > 36
    ? { atrasada: true, texto: `A última cópia de segurança foi ${quando}. Vê o que falhou: journalctl -u consultorio-copia` }
    : { atrasada: false, texto: `A última cópia de segurança foi ${quando}.` };
}
