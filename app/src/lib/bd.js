import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { DADOS, MODELOS } from './caminhos';

// Em desenvolvimento o Next recarrega os módulos: a ligação fica guardada para não abrir várias
function bd() {
  if (globalThis.__bdConsultorio) return globalThis.__bdConsultorio;
  mkdirSync(DADOS, { recursive: true });
  const ligacao = new DatabaseSync(path.join(DADOS, 'consultorio.db'));
  ligacao.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      estado TEXT NOT NULL DEFAULT 'por_rever',
      dados TEXT NOT NULL,
      criado_em TEXT NOT NULL,
      atualizado_em TEXT NOT NULL,
      publicado_em TEXT
    );
    CREATE TABLE IF NOT EXISTS subscricoes (
      endpoint TEXT PRIMARY KEY,
      chaves TEXT NOT NULL,
      criado_em TEXT NOT NULL
    );
  `);
  // Coluna acrescentada depois: o resumo (hash) do link de acesso do cliente à app "O meu consultório"
  const colunas = ligacao.prepare('PRAGMA table_info(clientes)').all().map((coluna) => coluna.name);
  if (!colunas.includes('token_hash')) ligacao.exec('ALTER TABLE clientes ADD COLUMN token_hash TEXT');
  semearExemplo(ligacao);
  globalThis.__bdConsultorio = ligacao;
  return ligacao;
}

// O site de exemplo da página principal vive na base de dados, mas quem manda é modelos/exemplo.json:
// sempre que o servidor arranca, o exemplo é atualizado a partir do ficheiro
function semearExemplo(ligacao) {
  const { slug, ...dados } = JSON.parse(readFileSync(path.join(MODELOS, 'exemplo.json'), 'utf8'));
  const agora = new Date().toISOString();
  const existente = ligacao.prepare('SELECT id, estado FROM clientes WHERE slug = ?').get(slug);
  if (!existente) {
    ligacao
      .prepare('INSERT INTO clientes (slug, estado, dados, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?)')
      .run(slug, 'exemplo', JSON.stringify(dados), agora, agora);
  } else if (existente.estado === 'exemplo') {
    ligacao.prepare('UPDATE clientes SET dados = ?, atualizado_em = ? WHERE id = ?').run(JSON.stringify(dados), agora, existente.id);
  }
}

function paraCliente(linha) {
  if (!linha) return null;
  return {
    id: Number(linha.id),
    slug: linha.slug,
    estado: linha.estado,
    dados: JSON.parse(linha.dados),
    criadoEm: linha.criado_em,
    atualizadoEm: linha.atualizado_em,
    publicadoEm: linha.publicado_em,
  };
}

export function listarClientes() {
  return bd().prepare('SELECT * FROM clientes ORDER BY criado_em DESC').all().map(paraCliente);
}

export function obterCliente(id) {
  return paraCliente(bd().prepare('SELECT * FROM clientes WHERE id = ?').get(Number(id)));
}

export function obterClientePorSlug(slug) {
  return paraCliente(bd().prepare('SELECT * FROM clientes WHERE slug = ?').get(String(slug)));
}

export function slugDisponivel(slug, ignorarId = 0) {
  return !bd().prepare('SELECT 1 FROM clientes WHERE slug = ? AND id <> ?').get(slug, Number(ignorarId));
}

// "Joana Silva" passa a "joana-silva"; se já existir, "joana-silva-2"
export function gerarSlug(texto) {
  const base =
    String(texto)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'cliente';
  let slug = base;
  for (let n = 2; !slugDisponivel(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export function criarCliente(dados) {
  const agora = new Date().toISOString();
  const slug = gerarSlug(dados.nome);
  const resultado = bd()
    .prepare('INSERT INTO clientes (slug, estado, dados, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?)')
    .run(slug, 'por_rever', JSON.stringify(dados), agora, agora);
  return obterCliente(resultado.lastInsertRowid);
}

export function atualizarCliente(id, { slug, dados }) {
  bd()
    .prepare('UPDATE clientes SET slug = ?, dados = ?, atualizado_em = ? WHERE id = ?')
    .run(slug, JSON.stringify(dados), new Date().toISOString(), Number(id));
  return obterCliente(id);
}

// Guarda só o resumo (hash) do link de acesso: quem tiver a base de dados não consegue entrar como o cliente
export function definirToken(id, hash) {
  bd().prepare('UPDATE clientes SET token_hash = ? WHERE id = ?').run(hash, Number(id));
}

export function obterClientePorToken(hash) {
  return paraCliente(bd().prepare('SELECT * FROM clientes WHERE token_hash = ?').get(String(hash)));
}

export function marcaDoToken(id) {
  return bd().prepare('SELECT token_hash FROM clientes WHERE id = ?').get(Number(id))?.token_hash?.slice(0, 12) ?? null;
}

// ---------- Aparelhos onde ativaste as notificações do painel (Web Push) ----------

export function guardarSubscricao({ endpoint, keys }) {
  bd()
    .prepare('INSERT INTO subscricoes (endpoint, chaves, criado_em) VALUES (?, ?, ?) ON CONFLICT (endpoint) DO UPDATE SET chaves = excluded.chaves')
    .run(endpoint, JSON.stringify(keys), new Date().toISOString());
}

export function apagarSubscricao(endpoint) {
  bd().prepare('DELETE FROM subscricoes WHERE endpoint = ?').run(String(endpoint));
}

export function listarSubscricoes() {
  return bd()
    .prepare('SELECT endpoint, chaves FROM subscricoes')
    .all()
    .map((linha) => ({ endpoint: linha.endpoint, keys: JSON.parse(linha.chaves) }));
}

export function marcarPublicado(id) {
  const agora = new Date().toISOString();
  bd()
    .prepare("UPDATE clientes SET estado = CASE WHEN estado = 'exemplo' THEN 'exemplo' ELSE 'publicado' END, publicado_em = ? WHERE id = ?")
    .run(agora, Number(id));
  return obterCliente(id);
}
