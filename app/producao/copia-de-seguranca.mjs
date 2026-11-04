// Cópia de segurança da base de dados e das fotografias, numa pasta com a data e a hora (copias/2026-10-27_033000).
// Guarda as 14 mais recentes e apaga as outras. No servidor, corre todos os dias (consultorio-copia.timer).
//
// Uso, na pasta app:   node producao/copia-de-seguranca.mjs
//
// Com COPIAS_FORA (um destino do rclone, por exemplo "copias-fora:"), a pasta das cópias é depois espelhada para fora
// do servidor: se o servidor se perder, as cópias não vão com ele. Ver producao/LEIA-ME.md.
//
// Os sites publicados não entram: voltam a ser gerados com "Voltar a publicar todos os sites", no painel.
// O .env.local também não: guarda-o à parte, num gestor de palavras-passe.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// As mesmas pastas que a app usa (src/lib/caminhos.js)
const APP = path.resolve(import.meta.dirname, '..');
const DADOS = process.env.CONSULTORIO_DADOS || path.join(APP, 'dados');
const COPIAS = process.env.CONSULTORIO_COPIAS || path.join(APP, 'copias');
const A_GUARDAR = Number(process.env.COPIAS_A_GUARDAR) || 14;
const FORA = process.env.COPIAS_FORA || '';
const RCLONE = process.env.RCLONE || 'rclone';

// Os nomes das pastas ordenam-se como as datas. A app lê-os para mostrar a última cópia no painel (src/lib/copias.js).
const NOME = /^\d{4}-\d{2}-\d{2}_\d{6}$/;
const doisDigitos = (numero) => String(numero).padStart(2, '0');
const contar = (numero, um, varios) => `${numero} ${numero === 1 ? um : varios}`;

function nomeDaCopia(data) {
  const dia = [data.getFullYear(), doisDigitos(data.getMonth() + 1), doisDigitos(data.getDate())].join('-');
  return `${dia}_${doisDigitos(data.getHours())}${doisDigitos(data.getMinutes())}${doisDigitos(data.getSeconds())}`;
}

async function copiar() {
  const origem = path.join(DADOS, 'consultorio.db');
  // Abrir uma base de dados que não existe criava uma vazia
  if (!existsSync(origem)) throw new Error(`Não encontrei a base de dados em ${origem}`);

  const destino = path.join(COPIAS, nomeDaCopia(new Date()));
  // Só fica com o nome final quando estiver completa
  const parcial = `${destino}.parcial`;
  await mkdir(parcial, { recursive: true });

  // VACUUM INTO tira uma fotografia coerente da base de dados, mesmo com a app a escrever nela
  const bd = new DatabaseSync(origem);
  try {
    bd.exec('PRAGMA busy_timeout = 10000');
    bd.prepare('VACUUM INTO ?').run(path.join(parcial, 'consultorio.db'));
  } finally {
    bd.close();
  }

  // Confirma que a cópia abre e está inteira
  const copia = new DatabaseSync(path.join(parcial, 'consultorio.db'));
  let clientes;
  try {
    const verificacao = copia.prepare('PRAGMA integrity_check').get();
    if (Object.values(verificacao)[0] !== 'ok') throw new Error('A cópia da base de dados não passou na verificação');
    clientes = copia.prepare('SELECT COUNT(*) AS total FROM clientes').get().total;
  } finally {
    copia.close();
  }

  const fotografias = path.join(DADOS, 'fotografias');
  let totalFotografias = 0;
  if (existsSync(fotografias)) {
    await cp(fotografias, path.join(parcial, 'fotografias'), { recursive: true });
    // Só as imagens: cada fotografia tem ao lado a informação dela (o foco e as medidas, "<nome>.json")
    totalFotografias = (await readdir(fotografias)).filter((nome) => /\.(jpg|png|webp)$/.test(nome)).length;
  }

  await rename(parcial, destino);
  return { destino, clientes, totalFotografias };
}

// Apaga as cópias mais antigas e as que ficaram a meio
async function arrumar() {
  const nomes = await readdir(COPIAS);
  const completas = nomes.filter((nome) => NOME.test(nome)).sort();
  const aApagar = [...completas.slice(0, -A_GUARDAR), ...nomes.filter((nome) => nome.endsWith('.parcial'))];
  for (const nome of aApagar) await rm(path.join(COPIAS, nome), { recursive: true, force: true });
  return aApagar.length;
}

// Espelha a pasta das cópias para fora do servidor (o rclone apaga lá as que saíram daqui).
// No Windows, o rclone dos testes é um .cmd, que precisa da linha de comandos para correr.
function enviarParaFora() {
  const resultado = spawnSync(RCLONE, ['sync', COPIAS, FORA], { encoding: 'utf8', shell: process.platform === 'win32' });
  if (resultado.error || resultado.status !== 0) {
    throw new Error(`A cópia local está feita, mas o envio para ${FORA} falhou: ${(resultado.error?.message ?? resultado.stderr ?? '').trim()}`);
  }
}

try {
  const { destino, clientes, totalFotografias } = await copiar();
  const apagadas = await arrumar();
  console.log(`Cópia feita em ${destino}: ${contar(clientes, 'cliente', 'clientes')} e ${contar(totalFotografias, 'fotografia', 'fotografias')}.`);
  if (apagadas) console.log(`${contar(apagadas, 'cópia antiga apagada', 'cópias antigas apagadas')}. Ficam as ${A_GUARDAR} mais recentes.`);
  if (FORA) {
    enviarParaFora();
    console.log(`Cópias enviadas para ${FORA}.`);
  }
} catch (erro) {
  console.error(`A cópia de segurança falhou: ${erro.message}`);
  // Os restos ficam para trás: a próxima cópia apaga-os
  process.exitCode = 1;
}
