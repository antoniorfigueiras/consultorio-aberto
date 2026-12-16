import { DatabaseSync } from 'node:sqlite';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { DADOS, FOTOGRAFIAS, MODELOS } from './caminhos';
import { ENDERECOS_RESERVADOS } from '../sites/enderecos';
import { identidadeDoAspetoAntigo } from '../sites/identidade/migracao.js';

// Sobe sempre que as tabelas mudam: em desenvolvimento, a ligação guardada volta a preparar as tabelas sem reiniciar o servidor
const ESQUEMA = 17;

// Em desenvolvimento o Next recarrega os módulos: a ligação fica guardada para não abrir várias
function bd() {
  if (globalThis.__bdConsultorio?.esquema === ESQUEMA) return globalThis.__bdConsultorio.ligacao;
  mkdirSync(DADOS, { recursive: true });
  const ligacao = new DatabaseSync(path.join(DADOS, 'consultorio.db'));
  ligacao.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 10000;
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
    -- Totais de cada dia: visitas, toques nos contactos e de onde vieram as visitas. Nada sobre quem visita.
    CREATE TABLE IF NOT EXISTS estatisticas (
      cliente_id INTEGER NOT NULL,
      dia TEXT NOT NULL,
      tipo TEXT NOT NULL,
      total INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (cliente_id, dia, tipo)
    );
    -- Aparelhos onde o cliente ativou as notificações da app "O meu consultório"
    CREATE TABLE IF NOT EXISTS subscricoes_clientes (
      endpoint TEXT PRIMARY KEY,
      cliente_id INTEGER NOT NULL,
      chaves TEXT NOT NULL,
      criado_em TEXT NOT NULL
    );
    -- Tarefas periódicas já feitas (por exemplo, o resumo de uma semana), para não se repetirem
    CREATE TABLE IF NOT EXISTS tarefas (
      nome TEXT PRIMARY KEY,
      feita_em TEXT NOT NULL
    );
    -- Pagamentos de cada cliente: a entrada e as anuidades. As faturas ficam no programa de faturação.
    CREATE TABLE IF NOT EXISTS pagamentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      dia TEXT NOT NULL,
      tipo TEXT NOT NULL,
      valor_centimos INTEGER NOT NULL,
      nota TEXT NOT NULL DEFAULT '',
      criado_em TEXT NOT NULL
    );
    -- O código do link de convite de cada cliente (lib/publico/convites.js)
    CREATE TABLE IF NOT EXISTS convites (
      codigo TEXT PRIMARY KEY,
      cliente_id INTEGER NOT NULL UNIQUE,
      criado_em TEXT NOT NULL
    );
    -- Links de acesso pedidos por email (app/api/meu/link): o resumo (hash) de cada um e até quando vale
    CREATE TABLE IF NOT EXISTS links_email (
      hash TEXT PRIMARY KEY,
      cliente_id INTEGER NOT NULL,
      expira INTEGER NOT NULL
    );
    -- A lista de lançamento (lib/publico/lancamento.js): quem quer ser avisado quando o Consultório Aberto abrir.
    -- O token serve para confirmar a inscrição e para sair da lista.
    CREATE TABLE IF NOT EXISTS lista_lancamento (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      profissao TEXT NOT NULL,
      origem TEXT NOT NULL DEFAULT '',
      token TEXT NOT NULL UNIQUE,
      criado_em TEXT NOT NULL,
      confirmado_em TEXT,
      avisado_em TEXT
    );
    -- As respostas à pergunta opcional de quem confirma a inscrição (o que lhes tira mais tempo no consultório). Ficam
    -- à parte, sem o email nem o dia: na inscrição só se marca que já respondeu (respondeu), para não perguntar outra vez.
    CREATE TABLE IF NOT EXISTS respostas_lista (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dificuldades TEXT NOT NULL,
      outra TEXT NOT NULL DEFAULT '',
      mes TEXT NOT NULL
    );
    -- O email do lançamento que está a ser enviado (só há um), para as tarefas continuarem o envio
    CREATE TABLE IF NOT EXISTS envio_lancamento (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      assunto TEXT NOT NULL,
      texto TEXT NOT NULL,
      comecado_em TEXT NOT NULL
    );
    -- O guia «Abrir consultório» por email (lib/publico/cursoEmail.js): quem pediu os 5 emails, um por dia. É outro
    -- consentimento, à parte da lista de lançamento. enviados: quantos já saíram; ultimo_em: quando saiu o último.
    CREATE TABLE IF NOT EXISTS curso_email (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      origem TEXT NOT NULL DEFAULT '',
      token TEXT NOT NULL UNIQUE,
      criado_em TEXT NOT NULL,
      confirmado_em TEXT,
      enviados INTEGER NOT NULL DEFAULT 0,
      ultimo_em TEXT
    );
    -- Visitas às páginas do Consultório Aberto para psicólogos, por dia e por origem (lib/numeros/origens.js). Nada sobre quem visita.
    CREATE TABLE IF NOT EXISTS visitas_principal (
      dia TEXT NOT NULL,
      pagina TEXT NOT NULL,
      origem TEXT NOT NULL,
      total INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (dia, pagina, origem)
    );
    -- As metas de cada mês (AAAA-MM) que marcas no painel (lib/numeros/metas.js): um alvo por indicador. Sem linha, vale a
    -- sugerida pelo plano, se houver.
    CREATE TABLE IF NOT EXISTS metas (
      mes TEXT NOT NULL,
      indicador TEXT NOT NULL,
      alvo INTEGER NOT NULL,
      PRIMARY KEY (mes, indicador)
    );
    -- As versões editadas dos documentos para os pacientes (lib/documentos/documentos.js), uma por documento e por psicólogo da
    -- equipa (membro vazio fora das clínicas). Sem linha, vale o modelo.
    CREATE TABLE IF NOT EXISTS documentos_editados (
      cliente_id INTEGER NOT NULL,
      peca TEXT NOT NULL,
      membro TEXT NOT NULL DEFAULT '',
      html TEXT NOT NULL,
      atualizado_em TEXT NOT NULL,
      PRIMARY KEY (cliente_id, peca, membro)
    );
  `);
  // Coluna acrescentada depois: o resumo (hash) do link de acesso do cliente à app "O meu consultório"
  const colunas = ligacao.prepare('PRAGMA table_info(clientes)').all().map((coluna) => coluna.name);
  if (!colunas.includes('token_hash')) ligacao.exec('ALTER TABLE clientes ADD COLUMN token_hash TEXT');
  // As tuas notas sobre cada cliente: só aparecem no painel, por isso ficam fora dos dados do site
  if (!colunas.includes('notas')) ligacao.exec("ALTER TABLE clientes ADD COLUMN notas TEXT NOT NULL DEFAULT ''");
  // Em JSON, também fora dos dados do site: em que passo está o perfil no Google Maps e o acordo de fundador
  if (!colunas.includes('google')) ligacao.exec("ALTER TABLE clientes ADD COLUMN google TEXT NOT NULL DEFAULT ''");
  if (!colunas.includes('fundador')) ligacao.exec("ALTER TABLE clientes ADD COLUMN fundador TEXT NOT NULL DEFAULT ''");
  // Os convites para o piloto (lib/publico/piloto.js): cada código serve para um pedido, antes de abrirmos (cliente_id: quem o
  // usou). inscrito_id: a inscrição da lista que pediu para entrar, se o convite foi por email; os _em: quando saiu o
  // email do convite e o que pede a opinião. As bases de antes de 10/11/2026 têm também fim_em, do email do fim do
  // piloto grátis, que já não se usa.
  ligacao.exec('CREATE TABLE IF NOT EXISTS convites_piloto (codigo TEXT PRIMARY KEY, nota TEXT NOT NULL, criado_em TEXT NOT NULL, cliente_id INTEGER)');
  // Os pedidos de pagamento pelo serviço de pagamentos (lib/pagamentos/cobrancas.js): uma referência Multibanco ou um pedido MB Way.
  // O identificador é nosso e vai para o serviço; quando o pagamento entra, regista-se em pagamentos.
  ligacao.exec(`
    CREATE TABLE IF NOT EXISTS admin_passkeys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      credencial TEXT NOT NULL UNIQUE,
      chave_publica TEXT NOT NULL,
      contador INTEGER NOT NULL DEFAULT 0,
      transportes TEXT NOT NULL DEFAULT '[]',
      descricao TEXT NOT NULL DEFAULT '',
      criada_em TEXT NOT NULL,
      usada_em TEXT
    );
    CREATE TABLE IF NOT EXISTS admin_definicoes (
      chave TEXT PRIMARY KEY,
      valor TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS passkeys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      credencial TEXT NOT NULL UNIQUE,
      chave_publica TEXT NOT NULL,
      contador INTEGER NOT NULL DEFAULT 0,
      transportes TEXT NOT NULL DEFAULT '[]',
      descricao TEXT NOT NULL DEFAULT '',
      criada_em TEXT NOT NULL,
      usada_em TEXT
    );
    CREATE TABLE IF NOT EXISTS codigos_entrada (
      cliente_id INTEGER PRIMARY KEY,
      hash TEXT NOT NULL,
      expira INTEGER NOT NULL,
      tentativas INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS aparelhos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      chave_hash TEXT NOT NULL,
      descricao TEXT NOT NULL DEFAULT '',
      criado_em TEXT NOT NULL,
      visto_em TEXT NOT NULL,
      UNIQUE (cliente_id, chave_hash)
    );
    CREATE TABLE IF NOT EXISTS cobrancas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cliente_id INTEGER NOT NULL,
      identificador TEXT NOT NULL UNIQUE,
      metodo TEXT NOT NULL,
      tipo TEXT NOT NULL,
      valor_centimos INTEGER NOT NULL,
      entidade TEXT NOT NULL DEFAULT '',
      referencia TEXT NOT NULL DEFAULT '',
      transacao TEXT NOT NULL DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'pendente',
      criado_em TEXT NOT NULL,
      pago_em TEXT
    )
  `);
  const colunasDoPiloto = ligacao.prepare('PRAGMA table_info(convites_piloto)').all().map((coluna) => coluna.name);
  for (const coluna of ['inscrito_id INTEGER', 'enviado_em TEXT', 'opiniao_em TEXT']) {
    if (!colunasDoPiloto.includes(coluna.split(' ')[0])) ligacao.exec(`ALTER TABLE convites_piloto ADD COLUMN ${coluna}`);
  }
  // De onde veio o pedido (por exemplo, instagram) e quem o convidou
  if (!colunas.includes('origem')) ligacao.exec("ALTER TABLE clientes ADD COLUMN origem TEXT NOT NULL DEFAULT ''");
  if (!colunas.includes('convidado_por')) ligacao.exec('ALTER TABLE clientes ADD COLUMN convidado_por INTEGER');
  // O resumo do link do último "Enviar para aprovação" (lib/pagamentos/aprovacao.js), à parte do token_hash do painel
  if (!colunas.includes('aprovacao_hash')) ligacao.exec('ALTER TABLE clientes ADD COLUMN aprovacao_hash TEXT');
  // A segurança da app (lib/acesso/acesso.js): o link do painel vale 7 dias e uma vez (quando foi criado e quando se usou), e
  // a versão das sessões (para terminar as dos outros aparelhos). Os links que já existiam contam a partir de agora.
  if (!colunas.includes('token_criado_em')) {
    ligacao.exec('ALTER TABLE clientes ADD COLUMN token_criado_em TEXT');
    ligacao.prepare('UPDATE clientes SET token_criado_em = ? WHERE token_hash IS NOT NULL').run(new Date().toISOString());
  }
  if (!colunas.includes('token_usado_em')) ligacao.exec('ALTER TABLE clientes ADD COLUMN token_usado_em TEXT');
  if (!colunas.includes('sessao_versao')) ligacao.exec('ALTER TABLE clientes ADD COLUMN sessao_versao INTEGER NOT NULL DEFAULT 0');
  // Os convites para a lista de lançamento (lib/publico/lancamento.js): o código da ligação de cada inscrito, quem convidou
  // (o id de outra inscrição) e o email sem variantes (emailBase), para cada colega contar uma vez
  const colunasDaLista = ligacao.prepare('PRAGMA table_info(lista_lancamento)').all().map((coluna) => coluna.name);
  if (!colunasDaLista.includes('codigo')) ligacao.exec('ALTER TABLE lista_lancamento ADD COLUMN codigo TEXT');
  // Se a inscrição é para uma clínica, com uma equipa (a página /clinicas e a caixa do formulário)
  if (!colunasDaLista.includes('clinica')) ligacao.exec('ALTER TABLE lista_lancamento ADD COLUMN clinica INTEGER NOT NULL DEFAULT 0');
  if (!colunasDaLista.includes('convidado_por')) ligacao.exec('ALTER TABLE lista_lancamento ADD COLUMN convidado_por INTEGER');
  if (!colunasDaLista.includes('email_base')) ligacao.exec("ALTER TABLE lista_lancamento ADD COLUMN email_base TEXT NOT NULL DEFAULT ''");
  if (!colunasDaLista.includes('respondeu')) ligacao.exec('ALTER TABLE lista_lancamento ADD COLUMN respondeu INTEGER NOT NULL DEFAULT 0');
  // Os lembretes depois do email do lançamento (lib/publico/lancamento.js, LEMBRETES): quantos recebeu e quando foi o último
  if (!colunasDaLista.includes('lembretes')) ligacao.exec('ALTER TABLE lista_lancamento ADD COLUMN lembretes INTEGER NOT NULL DEFAULT 0');
  if (!colunasDaLista.includes('lembrado_em')) ligacao.exec('ALTER TABLE lista_lancamento ADD COLUMN lembrado_em TEXT');
  // Quando pediu, na página de confirmação, para ser convidado para o piloto (lib/publico/piloto.js): o consentimento para esse email
  if (!colunasDaLista.includes('piloto_em')) ligacao.exec('ALTER TABLE lista_lancamento ADD COLUMN piloto_em TEXT');
  // O envio que está a meio: 0 é o email do lançamento; 1 e 2, os lembretes
  const colunasDoEnvio = ligacao.prepare('PRAGMA table_info(envio_lancamento)').all().map((coluna) => coluna.name);
  if (!colunasDoEnvio.includes('etapa')) ligacao.exec('ALTER TABLE envio_lancamento ADD COLUMN etapa INTEGER NOT NULL DEFAULT 0');
  ligacao.exec('CREATE UNIQUE INDEX IF NOT EXISTS lista_lancamento_codigo ON lista_lancamento (codigo)');
  for (const { id, email } of ligacao.prepare("SELECT id, email FROM lista_lancamento WHERE email_base = ''").all()) {
    ligacao.prepare('UPDATE lista_lancamento SET email_base = ? WHERE id = ?').run(emailBase(email), id);
  }
  semearExemplo(ligacao);
  migrarIdentidades(ligacao);
  migrarFotografiaDasClinicas(ligacao);
  globalThis.__bdConsultorio = { ligacao, esquema: ESQUEMA };
  return ligacao;
}

// Os sites do desenho antigo (sem identidade) passam ao novo, com o aspeto mais parecido (sites/identidade/migracao.js).
// Repetível: corre sempre que a base de dados abre, e só mexe nos que ainda não têm identidade. Os sites publicados ficam
// no desenho novo quando se voltam a publicar (no painel, "Voltar a publicar todos os sites").
function migrarIdentidades(ligacao) {
  const semIdentidade = ligacao.prepare("SELECT id, slug, dados FROM clientes WHERE json_extract(dados, '$.identidade') IS NULL").all();
  if (!semIdentidade.length) return;
  const profissoes = JSON.parse(readFileSync(path.join(MODELOS, 'site', 'profissoes.json'), 'utf8'));
  for (const linha of semIdentidade) {
    const dados = JSON.parse(linha.dados);
    dados.identidade = identidadeDoAspetoAntigo(dados, { semente: linha.slug, corDaProfissao: profissoes[dados.profissao ?? 'psicologia']?.cor });
    ligacao.prepare('UPDATE clientes SET dados = ? WHERE id = ?').run(JSON.stringify(dados), linha.id);
  }
}

// Desde 4/11/2026, numa clínica não há retrato (a abertura com pessoas são as caras da equipa: sites/familias/comuns.js).
// A fotografia que uma clínica tinha nesse lugar (uma fotografia de grupo, ou da entrada) passa para a frente das do
// espaço, para não se perder (e, com a abertura da sala, continuar no topo). Com as 4 do espaço já ocupadas, fica onde
// está, sem uso. Repetível: só mexe nas clínicas que ainda a têm e cabem.
function migrarFotografiaDasClinicas(ligacao) {
  const comFotografia = ligacao
    .prepare("SELECT id, dados FROM clientes WHERE json_extract(dados, '$.tipo') = 'clinica' AND COALESCE(json_extract(dados, '$.fotografia'), '') != ''")
    .all();
  for (const linha of comFotografia) {
    const dados = JSON.parse(linha.dados);
    const galeria = dados.galeria ?? [];
    if (galeria.length >= 4) continue;
    dados.galeria = [dados.fotografia, ...galeria.filter((nome) => nome !== dados.fotografia)];
    dados.fotografia = '';
    ligacao.prepare('UPDATE clientes SET dados = ? WHERE id = ?').run(JSON.stringify(dados), linha.id);
  }
}

// O site de exemplo da página principal vive na base de dados, mas quem manda é modelos/exemplo.json:
// o exemplo é atualizado a partir do ficheiro quando o servidor arranca e sempre que o ficheiro muda (exemploAtualizado)
const mudancaDoExemplo = () => statSync(path.join(MODELOS, 'exemplo.json')).mtimeMs;

export function exemploAtualizado() {
  if (globalThis.__exemploLidoEm === mudancaDoExemplo()) return;
  semearExemplo(bd());
}

function semearExemplo(ligacao) {
  globalThis.__exemploLidoEm = mudancaDoExemplo();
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
  // O retrato e as fotografias do consultório do exemplo vêm de modelos/exemplo/ (do Pexels, ver o CREDITOS.md de lá);
  // são copiadas outra vez se mudarem lá (com o mesmo nome)
  for (const nome of [dados.fotografia, ...(dados.galeria ?? [])].filter(Boolean)) {
    const origem = path.join(MODELOS, 'exemplo', nome);
    const destino = path.join(FOTOGRAFIAS, nome);
    if (!existsSync(origem) || (existsSync(destino) && statSync(destino).size === statSync(origem).size)) continue;
    mkdirSync(FOTOGRAFIAS, { recursive: true });
    copyFileSync(origem, destino);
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

// Para o endereço de saúde (/api/saude): a base de dados abre e responde
export const baseDeDadosResponde = () => bd().prepare('SELECT 1 AS um').get().um === 1;

export function listarClientes() {
  return bd().prepare('SELECT * FROM clientes ORDER BY criado_em DESC').all().map(paraCliente);
}

export function obterCliente(id) {
  return paraCliente(bd().prepare('SELECT * FROM clientes WHERE id = ?').get(Number(id)));
}

export function obterClientePorSlug(slug) {
  return paraCliente(bd().prepare('SELECT * FROM clientes WHERE slug = ?').get(String(slug)));
}

// Os endereços das páginas da app nunca estão disponíveis: o site do cliente vive em consultorioaberto.pt/<endereço>/
export function slugDisponivel(slug, ignorarId = 0) {
  if (ENDERECOS_RESERVADOS.has(slug)) return false;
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

// origem: de onde veio o pedido (lib/numeros/origens.js); convidadoPor: o id de quem convidou (lib/publico/convites.js)
export function criarCliente(dados, { origem = '', convidadoPor = null } = {}) {
  const agora = new Date().toISOString();
  const slug = gerarSlug(dados.nome);
  const resultado = bd()
    .prepare('INSERT INTO clientes (slug, estado, dados, criado_em, atualizado_em, origem, convidado_por) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(slug, 'por_rever', JSON.stringify(dados), agora, agora, origem, convidadoPor);
  return obterCliente(resultado.lastInsertRowid);
}

// De onde veio cada cliente (Map id → { origem, convidadoPor, estado, criadoEm }), para o painel e para os convites
export const origensDosClientes = () =>
  new Map(
    bd()
      .prepare('SELECT id, estado, origem, convidado_por, criado_em FROM clientes')
      .all()
      .map((linha) => [
        Number(linha.id),
        { origem: linha.origem, convidadoPor: linha.convidado_por == null ? null : Number(linha.convidado_por), estado: linha.estado, criadoEm: linha.criado_em },
      ]),
  );

export function atualizarCliente(id, { slug, dados }) {
  bd()
    .prepare('UPDATE clientes SET slug = ?, dados = ?, atualizado_em = ? WHERE id = ?')
    .run(slug, JSON.stringify(dados), new Date().toISOString(), Number(id));
  return obterCliente(id);
}

// Guarda só o resumo (hash) do link de acesso: quem tiver a base de dados não consegue entrar como o cliente.
// Um link novo vale 7 dias e uma vez (lib/acesso/acesso.js), e termina as sessões abertas (a marca muda).
export function definirToken(id, hash) {
  bd().prepare('UPDATE clientes SET token_hash = ?, token_criado_em = ?, token_usado_em = NULL WHERE id = ?').run(hash, new Date().toISOString(), Number(id));
}

// O link do painel: o cliente, quando foi criado e quando se usou (null se ainda não)
export function linkDoPainel(hash) {
  const linha = bd().prepare('SELECT * FROM clientes WHERE token_hash = ?').get(String(hash));
  return linha ? { cliente: paraCliente(linha), criadoEm: linha.token_criado_em, usadoEm: linha.token_usado_em } : null;
}

export function marcarLinkDoPainelUsado(id) {
  bd().prepare('UPDATE clientes SET token_usado_em = ? WHERE id = ?').run(new Date().toISOString(), Number(id));
}

// A marca das sessões da app: a versão, que muda com «Criar link» no painel e com «Terminar sessão nos outros
// aparelhos». O link das boas-vindas (ao publicar pela primeira vez) não a muda, para não fechar a sessão da aprovação.
export function marcaDoToken(id) {
  const linha = bd().prepare('SELECT sessao_versao FROM clientes WHERE id = ?').get(Number(id));
  return `v${linha?.sessao_versao ?? 0}`;
}

export function novaVersaoDasSessoes(id) {
  bd().prepare('UPDATE clientes SET sessao_versao = sessao_versao + 1 WHERE id = ?').run(Number(id));
}

// ---------- Os aparelhos onde o cliente entrou na app (lib/acesso/acesso.js) ----------
// Só o resumo da chave do aparelho (o cookie fica no aparelho) e uma descrição como «iPhone · Safari».

export const aparelhosDoCliente = (clienteId) =>
  bd()
    .prepare('SELECT chave_hash AS chaveHash, descricao, criado_em AS criadoEm, visto_em AS vistoEm FROM aparelhos WHERE cliente_id = ? ORDER BY visto_em DESC')
    .all(Number(clienteId))
    // Objetos simples: as linhas do node:sqlite não passam para os componentes do browser
    .map((linha) => ({ ...linha }));

export function guardarAparelho(clienteId, chaveHash, descricao) {
  const agora = new Date().toISOString();
  bd()
    .prepare('INSERT INTO aparelhos (cliente_id, chave_hash, descricao, criado_em, visto_em) VALUES (?, ?, ?, ?, ?) ON CONFLICT (cliente_id, chave_hash) DO UPDATE SET visto_em = excluded.visto_em, descricao = excluded.descricao')
    .run(Number(clienteId), chaveHash, descricao, agora, agora);
}

// ---------- As passkeys (Face ID, impressão digital; lib/acesso/passkeys.js) ----------
// Só a chave pública: com ela verifica-se a entrada, mas não se entra.

const paraPasskey = (linha) =>
  linha && {
    id: Number(linha.id),
    clienteId: Number(linha.cliente_id),
    credencial: linha.credencial,
    chavePublica: linha.chave_publica,
    contador: Number(linha.contador),
    transportes: JSON.parse(linha.transportes || '[]'),
    descricao: linha.descricao,
    criadaEm: linha.criada_em,
    usadaEm: linha.usada_em ?? '',
  };

export function guardarPasskey(clienteId, { credencial, chavePublica, contador, transportes, descricao }) {
  bd()
    .prepare('INSERT INTO passkeys (cliente_id, credencial, chave_publica, contador, transportes, descricao, criada_em) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(Number(clienteId), credencial, chavePublica, Number(contador) || 0, JSON.stringify(transportes ?? []), descricao, new Date().toISOString());
}

export const passkeyPorCredencial = (credencial) => paraPasskey(bd().prepare('SELECT * FROM passkeys WHERE credencial = ?').get(String(credencial)));

export const passkeysDoCliente = (clienteId) => bd().prepare('SELECT * FROM passkeys WHERE cliente_id = ? ORDER BY criada_em').all(Number(clienteId)).map(paraPasskey);

export function passkeyUsada(id, contador) {
  bd().prepare('UPDATE passkeys SET contador = ?, usada_em = ? WHERE id = ?').run(Number(contador) || 0, new Date().toISOString(), Number(id));
}

export function apagarPasskey(clienteId, id) {
  bd().prepare('DELETE FROM passkeys WHERE cliente_id = ? AND id = ?').run(Number(clienteId), Number(id));
}

// ---------- O painel com dois passos (lib/acesso/doisPassos.js) ----------
// As chaves de acesso do painel (só a pública) e as definições: o segredo da app autenticadora, o último código usado
// (para não servir duas vezes) e os resumos dos códigos de recuperação.

const paraChaveDoPainel = (linha) =>
  linha && {
    id: Number(linha.id),
    credencial: linha.credencial,
    chavePublica: linha.chave_publica,
    contador: Number(linha.contador),
    transportes: JSON.parse(linha.transportes || '[]'),
    descricao: linha.descricao,
    criadaEm: linha.criada_em,
    usadaEm: linha.usada_em ?? '',
  };

export function guardarChaveDoPainel({ credencial, chavePublica, contador, transportes, descricao }) {
  bd()
    .prepare('INSERT INTO admin_passkeys (credencial, chave_publica, contador, transportes, descricao, criada_em) VALUES (?, ?, ?, ?, ?, ?)')
    .run(credencial, chavePublica, Number(contador) || 0, JSON.stringify(transportes ?? []), descricao, new Date().toISOString());
}

export const chavesDoPainel = () => bd().prepare('SELECT * FROM admin_passkeys ORDER BY criada_em').all().map(paraChaveDoPainel);
export const chaveDoPainelPorCredencial = (credencial) => paraChaveDoPainel(bd().prepare('SELECT * FROM admin_passkeys WHERE credencial = ?').get(String(credencial)));

export function chaveDoPainelUsada(id, contador) {
  bd().prepare('UPDATE admin_passkeys SET contador = ?, usada_em = ? WHERE id = ?').run(Number(contador) || 0, new Date().toISOString(), Number(id));
}

export function apagarChaveDoPainel(id) {
  bd().prepare('DELETE FROM admin_passkeys WHERE id = ?').run(Number(id));
}

export function definicaoDoPainel(chave) {
  const linha = bd().prepare('SELECT valor FROM admin_definicoes WHERE chave = ?').get(String(chave));
  return linha ? JSON.parse(linha.valor) : null;
}

export function guardarDefinicaoDoPainel(chave, valor) {
  if (valor === null) bd().prepare('DELETE FROM admin_definicoes WHERE chave = ?').run(String(chave));
  else bd().prepare('INSERT INTO admin_definicoes (chave, valor) VALUES (?, ?) ON CONFLICT (chave) DO UPDATE SET valor = excluded.valor').run(String(chave), JSON.stringify(valor));
}

// ---------- O código de entrada por email (6 algarismos; app/api/meu/link e app/api/meu/codigo) ----------
// Um por cliente (o pedido seguinte troca-o), só o resumo, com o prazo e as tentativas erradas.

export function guardarCodigoDeEntrada(clienteId, hash, expira) {
  bd()
    .prepare('INSERT INTO codigos_entrada (cliente_id, hash, expira, tentativas) VALUES (?, ?, ?, 0) ON CONFLICT (cliente_id) DO UPDATE SET hash = excluded.hash, expira = excluded.expira, tentativas = 0')
    .run(Number(clienteId), hash, expira);
}

export const codigoDeEntrada = (clienteId) => {
  const linha = bd().prepare('SELECT hash, expira, tentativas FROM codigos_entrada WHERE cliente_id = ?').get(Number(clienteId));
  return linha ? { hash: linha.hash, expira: Number(linha.expira), tentativas: Number(linha.tentativas) } : null;
};

export function codigoErrado(clienteId) {
  bd().prepare('UPDATE codigos_entrada SET tentativas = tentativas + 1 WHERE cliente_id = ?').run(Number(clienteId));
}

export function apagarCodigoDeEntrada(clienteId) {
  bd().prepare('DELETE FROM codigos_entrada WHERE cliente_id = ?').run(Number(clienteId));
}

export function apagarOutrosAparelhos(clienteId, chaveHash) {
  bd().prepare('DELETE FROM aparelhos WHERE cliente_id = ? AND chave_hash <> ?').run(Number(clienteId), String(chaveHash));
}

// Uma vez por dia (lib/base/tarefas.js), como promete o aviso de privacidade: os aparelhos sem entradas há um ano (a
// sessão dura 180 dias, por isso já não têm nenhuma aberta) e os links e códigos por email fora do prazo
export function apagarAcessosAntigos(agora = Date.now()) {
  bd().prepare('DELETE FROM aparelhos WHERE visto_em < ?').run(new Date(agora - 365 * 86_400_000).toISOString());
  bd().prepare('DELETE FROM links_email WHERE expira < ?').run(agora);
  bd().prepare('DELETE FROM codigos_entrada WHERE expira < ?').run(agora);
}

// O link de "Enviar para aprovação" (lib/pagamentos/aprovacao.js): o resumo fica à parte do token_hash do painel, para um envio
// novo não terminar as sessões abertas na app nem desativar o link de acesso; e fora dos dados, que vão para o painel.
// Vale até ao envio seguinte, enquanto o site não estiver publicado.
export function definirLinkDeAprovacao(id, hash) {
  bd().prepare('UPDATE clientes SET aprovacao_hash = ? WHERE id = ?').run(hash, Number(id));
}

export function clientePorLinkDeAprovacao(hash) {
  return paraCliente(bd().prepare("SELECT * FROM clientes WHERE estado = 'por_rever' AND aprovacao_hash = ?").get(String(hash)));
}

// ---------- Links de acesso pedidos por email (app/api/meu/link) ----------

// O cliente com este email (o mais recente, se houver mais do que um). O exemplo não conta.
export const clientePorEmail = (email) =>
  paraCliente(
    bd()
      .prepare("SELECT * FROM clientes WHERE estado <> 'exemplo' AND lower(trim(json_extract(dados, '$.email'))) = ? ORDER BY atualizado_em DESC LIMIT 1")
      .get(String(email).trim().toLowerCase()),
  );

// Guarda só o resumo (hash) do link, e esquece os que já passaram do prazo
export function guardarLinkDeEmail(clienteId, hash, expira) {
  bd().prepare('DELETE FROM links_email WHERE expira < ?').run(Date.now());
  bd().prepare('INSERT INTO links_email (hash, cliente_id, expira) VALUES (?, ?, ?)').run(hash, Number(clienteId), expira);
}

// Um link pedido por email serve uma vez: depois de entrar, sai
export function apagarLinkDeEmail(hash) {
  bd().prepare('DELETE FROM links_email WHERE hash = ?').run(String(hash));
}

// Quando o cliente entra pelo código de 6 algarismos do mesmo email, os links por usar desse email também saem
export function apagarLinksDeEmailDoCliente(clienteId) {
  bd().prepare('DELETE FROM links_email WHERE cliente_id = ?').run(Number(clienteId));
}

// O cliente de um link pedido por email que ainda está dentro do prazo, ou null
export function clientePorLinkDeEmail(hash) {
  const linha = bd().prepare('SELECT cliente_id FROM links_email WHERE hash = ? AND expira > ?').get(String(hash), Date.now());
  return linha ? obterCliente(linha.cliente_id) : null;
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

// ---------- Aparelhos onde o cliente ativou as notificações da app "O meu consultório" ----------

export function guardarSubscricaoCliente(clienteId, { endpoint, keys }) {
  bd()
    .prepare(
      'INSERT INTO subscricoes_clientes (endpoint, cliente_id, chaves, criado_em) VALUES (?, ?, ?, ?) ON CONFLICT (endpoint) DO UPDATE SET cliente_id = excluded.cliente_id, chaves = excluded.chaves',
    )
    .run(endpoint, Number(clienteId), JSON.stringify(keys), new Date().toISOString());
}

export function apagarSubscricaoCliente(endpoint) {
  bd().prepare('DELETE FROM subscricoes_clientes WHERE endpoint = ?').run(String(endpoint));
}

export function subscricoesDoCliente(clienteId) {
  return bd()
    .prepare('SELECT endpoint, chaves FROM subscricoes_clientes WHERE cliente_id = ?')
    .all(Number(clienteId))
    .map((linha) => ({ endpoint: linha.endpoint, keys: JSON.parse(linha.chaves) }));
}

export function clientesComNotificacoes() {
  return bd().prepare('SELECT DISTINCT cliente_id FROM subscricoes_clientes').all().map((linha) => Number(linha.cliente_id));
}

// ---------- Estatísticas dos sites ----------

export function contarEstatistica(clienteId, dia, tipo) {
  bd()
    .prepare('INSERT INTO estatisticas (cliente_id, dia, tipo, total) VALUES (?, ?, ?, 1) ON CONFLICT (cliente_id, dia, tipo) DO UPDATE SET total = total + 1')
    .run(Number(clienteId), dia, tipo);
}

export function estatisticasDesde(clienteId, dia) {
  return bd()
    .prepare('SELECT dia, tipo, total FROM estatisticas WHERE cliente_id = ? AND dia >= ? ORDER BY dia')
    .all(Number(clienteId), dia)
    .map((linha) => ({ dia: linha.dia, tipo: linha.tipo, total: Number(linha.total) }));
}

// Para cada site com estatísticas: { desde (o primeiro dia contado), ultimo (o do último contacto, ou null) }
export function contactosPorCliente(tipos) {
  const linhas = bd()
    .prepare(`SELECT cliente_id, MIN(dia) AS desde, MAX(CASE WHEN tipo IN (${tipos.map(() => '?').join(', ')}) THEN dia END) AS ultimo FROM estatisticas GROUP BY cliente_id`)
    .all(...tipos);
  return new Map(linhas.map((linha) => [Number(linha.cliente_id), { desde: linha.desde, ultimo: linha.ultimo }]));
}

export function apagarEstatisticasAntes(dia) {
  bd().prepare('DELETE FROM estatisticas WHERE dia < ?').run(dia);
  bd().prepare('DELETE FROM visitas_principal WHERE dia < ?').run(dia);
}

// ---------- Visitas às páginas do Consultório Aberto (lib/numeros/origens.js) ----------

export function contarVisitaPrincipal(dia, pagina, origem) {
  bd()
    .prepare('INSERT INTO visitas_principal (dia, pagina, origem, total) VALUES (?, ?, ?, 1) ON CONFLICT (dia, pagina, origem) DO UPDATE SET total = total + 1')
    .run(dia, pagina, origem);
}

export const visitasPrincipalDesde = (dia) =>
  bd()
    .prepare('SELECT pagina, origem, SUM(total) AS total FROM visitas_principal WHERE dia >= ? GROUP BY pagina, origem')
    .all(dia)
    .map((linha) => ({ pagina: linha.pagina, origem: linha.origem, total: Number(linha.total) }));

// As visitas de cada dia, por página, desde um dia (os gráficos e as metas do painel)
export const visitasPrincipalPorDia = (dia) =>
  bd()
    .prepare('SELECT dia, pagina, SUM(total) AS total FROM visitas_principal WHERE dia >= ? GROUP BY dia, pagina ORDER BY dia')
    .all(dia)
    .map((linha) => ({ dia: linha.dia, pagina: linha.pagina, total: Number(linha.total) }));

// ---------- A lista de lançamento (lib/publico/lancamento.js) ----------

const paraInscrito = (linha) =>
  linha && {
    id: Number(linha.id),
    email: linha.email,
    profissao: linha.profissao,
    origem: linha.origem,
    token: linha.token,
    criadoEm: linha.criado_em,
    confirmadoEm: linha.confirmado_em,
    avisadoEm: linha.avisado_em,
    codigo: linha.codigo ?? '',
    convidadoPor: linha.convidado_por == null ? null : Number(linha.convidado_por),
    emailBase: linha.email_base || linha.email,
    respondeu: Boolean(linha.respondeu),
    lembretes: Number(linha.lembretes ?? 0),
    pilotoEm: linha.piloto_em ?? null,
    clinica: Boolean(linha.clinica),
  };

// O email sem as variantes que vão dar à mesma caixa (as maiúsculas, a +etiqueta e, no Gmail, os pontos):
// nos convites para a lista, um colega conta uma vez e ninguém se convida a si próprio
export function emailBase(email) {
  const [nome, dominio = ''] = String(email ?? '').trim().toLowerCase().split('@');
  const semEtiqueta = nome.split('+')[0];
  return ['gmail.com', 'googlemail.com'].includes(dominio) ? `${semEtiqueta.replace(/\./g, '')}@gmail.com` : `${semEtiqueta}@${dominio}`;
}

// Junta o email à lista, se ainda lá não estiver. Devolve a inscrição (a nova ou a que já existia).
// convidadoPor: o id da inscrição de quem o convidou (lib/publico/lancamento.js), ou null.
export function inscreverNaLista({ email, profissao, origem, token, convidadoPor = null, clinica = false }) {
  bd()
    .prepare('INSERT INTO lista_lancamento (email, profissao, origem, token, criado_em, convidado_por, email_base, clinica) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (email) DO NOTHING')
    .run(email, profissao, origem, token, new Date().toISOString(), convidadoPor, emailBase(email), clinica ? 1 : 0);
  return paraInscrito(bd().prepare('SELECT * FROM lista_lancamento WHERE email = ?').get(email));
}

export const inscritoPorToken = (token) => paraInscrito(bd().prepare('SELECT * FROM lista_lancamento WHERE token = ?').get(String(token ?? '')));
export const inscritoPorId = (id) => paraInscrito(bd().prepare('SELECT * FROM lista_lancamento WHERE id = ?').get(Number(id)));

// Marca que pediu para entrar no piloto (lib/publico/piloto.js). Só a primeira vez conta.
export const pedirPiloto = (id) =>
  bd().prepare('UPDATE lista_lancamento SET piloto_em = ? WHERE id = ? AND piloto_em IS NULL').run(new Date().toISOString(), Number(id)).changes > 0;
export const inscritoPorCodigo = (codigo) => paraInscrito(bd().prepare('SELECT * FROM lista_lancamento WHERE codigo = ?').get(String(codigo ?? '')));

// Se este email (sem variantes) já está na lista, noutra inscrição
export const emailBaseNaLista = (base) => Boolean(bd().prepare('SELECT 1 FROM lista_lancamento WHERE email_base = ?').get(String(base)));
// Quem confirmou a inscrição na lista tem o preço de lançamento, se pedir o site com o mesmo email
export const emailBaseConfirmadoNaLista = (base) =>
  Boolean(bd().prepare('SELECT 1 FROM lista_lancamento WHERE email_base = ? AND confirmado_em IS NOT NULL').get(String(base)));

// Guarda o código da ligação de convite, se a inscrição ainda não tiver um. Devolve o código que ficou (ou null, se
// a inscrição já não existir). Um código repetido falha no índice único.
export function guardarCodigoDaLista(id, codigo) {
  bd().prepare('UPDATE lista_lancamento SET codigo = ? WHERE id = ? AND codigo IS NULL').run(codigo, Number(id));
  return bd().prepare('SELECT codigo FROM lista_lancamento WHERE id = ?').get(Number(id))?.codigo ?? null;
}

// Confirma a inscrição (se ainda não estava). Devolve a inscrição, ou null se o token não existir.
export function confirmarInscricao(token) {
  bd().prepare('UPDATE lista_lancamento SET confirmado_em = ? WHERE token = ? AND confirmado_em IS NULL').run(new Date().toISOString(), String(token ?? ''));
  return inscritoPorToken(token);
}

// A resposta à pergunta opcional (lib/publico/lancamento.js, DIFICULDADES): guarda-se à parte, sem o email nem o dia, e a
// inscrição fica marcada como respondida. Só a primeira resposta conta. Devolve true se ficou guardada.
export function responderNaLista(id, dificuldades, outra) {
  const ligacao = bd();
  ligacao.exec('BEGIN');
  try {
    const marcada = ligacao.prepare('UPDATE lista_lancamento SET respondeu = 1 WHERE id = ? AND respondeu = 0').run(Number(id)).changes === 1;
    if (marcada) ligacao.prepare('INSERT INTO respostas_lista (dificuldades, outra, mes) VALUES (?, ?, ?)').run(dificuldades.join(','), outra, new Date().toISOString().slice(0, 7));
    ligacao.exec('COMMIT');
    return marcada;
  } catch (erro) {
    ligacao.exec('ROLLBACK');
    throw erro;
  }
}

export const respostasDaLista = () =>
  bd()
    .prepare('SELECT dificuldades, outra FROM respostas_lista ORDER BY id DESC')
    .all()
    .map((linha) => ({ dificuldades: linha.dificuldades ? linha.dificuldades.split(',') : [], outra: linha.outra }));

// Sair da lista apaga a inscrição. Devolve true se havia uma.
export const sairDaLista = (token) => bd().prepare('DELETE FROM lista_lancamento WHERE token = ?').run(String(token ?? '')).changes > 0;

export const listaDeLancamento = () => bd().prepare('SELECT * FROM lista_lancamento ORDER BY id DESC').all().map(paraInscrito);

// As inscrições confirmadas, pela ordem em que se inscreveram (a fila do lançamento faz-se em lib/publico/lancamento.js)
export const confirmadosDaLista = () => bd().prepare('SELECT * FROM lista_lancamento WHERE confirmado_em IS NOT NULL ORDER BY id').all().map(paraInscrito);

export const contarPorAvisar = () => Number(bd().prepare('SELECT COUNT(*) AS n FROM lista_lancamento WHERE confirmado_em IS NOT NULL AND avisado_em IS NULL').get().n);

// Quantos emails da lista (o do lançamento e os lembretes) saíram desde este momento: contam todos para o limite diário
export const enviadosDaListaDesde = (momento) =>
  Number(bd().prepare('SELECT COUNT(*) AS n FROM lista_lancamento WHERE avisado_em >= ?').get(momento).n) +
  Number(bd().prepare('SELECT COUNT(*) AS n FROM lista_lancamento WHERE lembrado_em >= ?').get(momento).n);

export function marcarAvisado(id) {
  bd().prepare('UPDATE lista_lancamento SET avisado_em = ? WHERE id = ?').run(new Date().toISOString(), Number(id));
}

export function marcarLembrado(id, etapa) {
  bd().prepare('UPDATE lista_lancamento SET lembretes = ?, lembrado_em = ? WHERE id = ?').run(Number(etapa), new Date().toISOString(), Number(id));
}

// Os emails (sem variantes) de quem já pediu um site: os lembretes não lhes vão
export const emailsBaseDosClientes = () =>
  new Set(
    bd()
      .prepare("SELECT json_extract(dados, '$.email') AS email FROM clientes WHERE estado <> 'exemplo'")
      .all()
      .filter((linha) => linha.email)
      .map((linha) => emailBase(linha.email)),
  );

export const envioLancamento = () => {
  const linha = bd().prepare('SELECT assunto, texto, comecado_em, etapa FROM envio_lancamento WHERE id = 1').get();
  return linha ? { assunto: linha.assunto, texto: linha.texto, comecadoEm: linha.comecado_em, etapa: Number(linha.etapa ?? 0) } : null;
};

// etapa: 0 para o email do lançamento; 1 e 2 para os lembretes (lib/publico/lancamento.js, LEMBRETES)
export function guardarEnvioLancamento({ assunto, texto, etapa = 0 }) {
  bd()
    .prepare(
      'INSERT INTO envio_lancamento (id, assunto, texto, comecado_em, etapa) VALUES (1, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET assunto = excluded.assunto, texto = excluded.texto, etapa = excluded.etapa',
    )
    .run(assunto, texto, new Date().toISOString(), Number(etapa));
}

export function acabarEnvioLancamento() {
  bd().prepare('DELETE FROM envio_lancamento WHERE id = 1').run();
}

// O aviso de privacidade promete: inscrições por confirmar saem ao fim de 7 dias; as avisadas, 90 dias depois do aviso
export function apagarInscricoesAntigas(agora = Date.now()) {
  const dias = (n) => new Date(agora - n * 86_400_000).toISOString();
  return (
    bd().prepare('DELETE FROM lista_lancamento WHERE confirmado_em IS NULL AND criado_em < ?').run(dias(7)).changes +
    bd().prepare('DELETE FROM lista_lancamento WHERE avisado_em IS NOT NULL AND avisado_em < ?').run(dias(90)).changes
  );
}

// ---------- O guia «Abrir consultório» por email (lib/publico/cursoEmail.js) ----------

const paraCurso = (linha) =>
  linha && {
    id: linha.id,
    email: linha.email,
    origem: linha.origem,
    token: linha.token,
    criadoEm: linha.criado_em,
    confirmadoEm: linha.confirmado_em ?? null,
    enviados: Number(linha.enviados ?? 0),
    ultimoEm: linha.ultimo_em ?? null,
  };

// Junta o email, se ainda lá não estiver. Devolve a inscrição (a nova ou a que já existia).
export function inscreverNoCurso({ email, origem, token }) {
  bd().prepare('INSERT INTO curso_email (email, origem, token, criado_em) VALUES (?, ?, ?, ?) ON CONFLICT (email) DO NOTHING').run(email, origem, token, new Date().toISOString());
  return paraCurso(bd().prepare('SELECT * FROM curso_email WHERE email = ?').get(email));
}

export const inscritoNoCursoPorToken = (token) => paraCurso(bd().prepare('SELECT * FROM curso_email WHERE token = ?').get(String(token ?? '')));

// Confirma a inscrição (se ainda não estava). Devolve a inscrição, ou null se o token não existir.
export function confirmarCurso(token) {
  bd().prepare('UPDATE curso_email SET confirmado_em = ? WHERE token = ? AND confirmado_em IS NULL').run(new Date().toISOString(), String(token ?? ''));
  return inscritoNoCursoPorToken(token);
}

// Sair apaga a inscrição. Devolve true se havia uma.
export const sairDoCurso = (token) => bd().prepare('DELETE FROM curso_email WHERE token = ?').run(String(token ?? '')).changes > 0;

// Quem tem um email para receber: confirmou, ainda não recebeu os todos, e o último saiu há pelo menos 23 horas (ou
// ainda não saiu nenhum)
export const cursoPorEnviar = (total, agora = Date.now()) =>
  bd()
    .prepare('SELECT * FROM curso_email WHERE confirmado_em IS NOT NULL AND enviados < ? AND (ultimo_em IS NULL OR ultimo_em <= ?) ORDER BY id')
    .all(Number(total), new Date(agora - 23 * 3_600_000).toISOString())
    .map(paraCurso);

// Marca que saiu mais um email, se ainda estava no número esperado (dois envios ao mesmo tempo não contam duas vezes).
// Devolve true se marcou.
export const marcarCursoEnviado = (id, enviados) =>
  bd().prepare('UPDATE curso_email SET enviados = enviados + 1, ultimo_em = ? WHERE id = ? AND enviados = ?').run(new Date().toISOString(), Number(id), Number(enviados)).changes > 0;

// O aviso de privacidade promete: as inscrições por confirmar saem ao fim de 7 dias, e as que já receberam os emails
// todos, 30 dias depois do último
export function apagarCursoAntigo(total, agora = Date.now()) {
  const dias = (n) => new Date(agora - n * 86_400_000).toISOString();
  return (
    bd().prepare('DELETE FROM curso_email WHERE confirmado_em IS NULL AND criado_em < ?').run(dias(7)).changes +
    bd().prepare('DELETE FROM curso_email WHERE enviados >= ? AND ultimo_em < ?').run(Number(total), dias(30)).changes
  );
}

export const contarNoCurso = () => bd().prepare('SELECT COUNT(*) AS n FROM curso_email WHERE confirmado_em IS NOT NULL').get().n;

// ---------- Links de convite (lib/publico/convites.js) ----------

export const codigoDoCliente = (id) => bd().prepare('SELECT codigo FROM convites WHERE cliente_id = ?').get(Number(id))?.codigo ?? null;

export function guardarCodigo(id, codigo) {
  bd().prepare('INSERT INTO convites (codigo, cliente_id, criado_em) VALUES (?, ?, ?) ON CONFLICT (cliente_id) DO NOTHING').run(codigo, Number(id), new Date().toISOString());
  return codigoDoCliente(id);
}

export const clientePorCodigo = (codigo) => {
  const linha = bd().prepare('SELECT cliente_id FROM convites WHERE codigo = ?').get(String(codigo ?? ''));
  return linha ? obterCliente(linha.cliente_id) : null;
};

// ---------- Tarefas periódicas ----------

// Marca a tarefa como feita. Devolve false se já estava (outra volta do relógio chegou primeiro).
export function marcarTarefa(nome) {
  const resultado = bd().prepare('INSERT INTO tarefas (nome, feita_em) VALUES (?, ?) ON CONFLICT (nome) DO NOTHING').run(nome, new Date().toISOString());
  return resultado.changes > 0;
}

// ---------- As tuas notas sobre cada cliente (só no painel) ----------

export const notasDoCliente = (id) => bd().prepare('SELECT notas FROM clientes WHERE id = ?').get(Number(id))?.notas ?? '';

export function guardarNotas(id, notas) {
  bd().prepare('UPDATE clientes SET notas = ? WHERE id = ?').run(notas, Number(id));
}

// Todas as notas (Map id → texto), para a pesquisa do painel
export const notasPorCliente = () => new Map(bd().prepare('SELECT id, notas FROM clientes').all().map((linha) => [Number(linha.id), linha.notas]));

// ---------- Google Maps e fundadores (lib/presenca/google.js e lib/pagamentos/fundadores.js) ----------

// As colunas guardam JSON, ou '' quando ainda não há nada (que se lê como null)
const COLUNAS_JSON = new Set(['google', 'fundador']);
const lerJson = (texto) => (texto ? JSON.parse(texto) : null);

function colunaJson(coluna) {
  if (!COLUNAS_JSON.has(coluna)) throw new Error(`Coluna desconhecida: ${coluna}`);
  return coluna;
}

export const lerDoCliente = (coluna, id) => lerJson(bd().prepare(`SELECT ${colunaJson(coluna)} AS valor FROM clientes WHERE id = ?`).get(Number(id))?.valor);

export function guardarNoCliente(coluna, id, valor) {
  bd().prepare(`UPDATE clientes SET ${colunaJson(coluna)} = ? WHERE id = ?`).run(valor ? JSON.stringify(valor) : '', Number(id));
}

// De todos os clientes (Map id → valor), para a lista do painel e para a página principal
export const lerDeTodos = (coluna) =>
  new Map(bd().prepare(`SELECT id, ${colunaJson(coluna)} AS valor FROM clientes`).all().map((linha) => [Number(linha.id), lerJson(linha.valor)]));

// ---------- Os convites do piloto (lib/publico/piloto.js) ----------

const paraConvitePiloto = (linha) => ({
  codigo: linha.codigo,
  nota: linha.nota,
  criadoEm: linha.criado_em,
  clienteId: linha.cliente_id == null ? null : Number(linha.cliente_id),
  inscritoId: linha.inscrito_id == null ? null : Number(linha.inscrito_id),
  enviadoEm: linha.enviado_em ?? null,
  opiniaoEm: linha.opiniao_em ?? null,
});

// O convite que já foi criado para esta inscrição da lista, se houver
export function convitePilotoDoInscrito(inscritoId) {
  const linha = bd().prepare('SELECT * FROM convites_piloto WHERE inscrito_id = ?').get(Number(inscritoId));
  return linha ? paraConvitePiloto(linha) : null;
}

// Quando saiu cada email do piloto: enviado (o convite) ou opiniao
const COLUNAS_DOS_EMAILS = { enviado: 'enviado_em', opiniao: 'opiniao_em' };
export function marcarEmailDoPiloto(codigo, email) {
  const coluna = COLUNAS_DOS_EMAILS[email];
  if (!coluna) throw new Error(`Email do piloto desconhecido: ${email}`);
  bd().prepare(`UPDATE convites_piloto SET ${coluna} = ? WHERE codigo = ?`).run(new Date().toISOString(), String(codigo));
}

export function convitePiloto(codigo) {
  const linha = bd().prepare('SELECT * FROM convites_piloto WHERE codigo = ?').get(String(codigo));
  return linha ? paraConvitePiloto(linha) : null;
}

export const convitesPiloto = () => bd().prepare('SELECT * FROM convites_piloto ORDER BY criado_em').all().map(paraConvitePiloto);

export function criarConvitePiloto(codigo, nota, inscritoId = null) {
  bd()
    .prepare('INSERT INTO convites_piloto (codigo, nota, criado_em, inscrito_id) VALUES (?, ?, ?, ?)')
    .run(codigo, nota, new Date().toISOString(), inscritoId == null ? null : Number(inscritoId));
  return convitePiloto(codigo);
}

// As inscrições confirmadas que pediram para entrar no piloto e ainda não têm convite, pela ordem do pedido
export const pedidosDoPiloto = () =>
  bd()
    .prepare(
      'SELECT * FROM lista_lancamento WHERE piloto_em IS NOT NULL AND confirmado_em IS NOT NULL AND id NOT IN (SELECT inscrito_id FROM convites_piloto WHERE inscrito_id IS NOT NULL) ORDER BY piloto_em',
    )
    .all()
    .map(paraInscrito);

// Marca o convite como usado por este cliente. Devolve false se já tinha sido usado.
export const usarConvitePiloto = (codigo, clienteId) =>
  bd().prepare('UPDATE convites_piloto SET cliente_id = ? WHERE codigo = ? AND cliente_id IS NULL').run(Number(clienteId), String(codigo)).changes > 0;

// Só se apagam os que ainda não foram usados
export const apagarConvitePiloto = (codigo) => bd().prepare('DELETE FROM convites_piloto WHERE codigo = ? AND cliente_id IS NULL').run(String(codigo)).changes > 0;

// ---------- Pagamentos ----------

const paraPagamento = (linha) => ({
  id: Number(linha.id),
  clienteId: Number(linha.cliente_id),
  dia: linha.dia,
  tipo: linha.tipo,
  valorCentimos: Number(linha.valor_centimos),
  nota: linha.nota,
});

// ---------- Os pedidos de pagamento pelo serviço de pagamentos (lib/pagamentos/cobrancas.js) ----------

const paraCobranca = (linha) =>
  linha && {
    id: Number(linha.id),
    clienteId: Number(linha.cliente_id),
    identificador: linha.identificador,
    metodo: linha.metodo,
    tipo: linha.tipo,
    valorCentimos: Number(linha.valor_centimos),
    entidade: linha.entidade,
    referencia: linha.referencia,
    transacao: linha.transacao,
    estado: linha.estado,
    criadoEm: linha.criado_em,
    pagoEm: linha.pago_em,
  };

export function criarCobranca(clienteId, { identificador, metodo, tipo, valorCentimos, entidade = '', referencia = '', transacao = '' }) {
  bd()
    .prepare('INSERT INTO cobrancas (cliente_id, identificador, metodo, tipo, valor_centimos, entidade, referencia, transacao, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(Number(clienteId), identificador, metodo, tipo, valorCentimos, entidade, referencia, transacao, new Date().toISOString());
  return cobrancaPorIdentificador(identificador);
}

export const cobrancaPorIdentificador = (identificador) => paraCobranca(bd().prepare('SELECT * FROM cobrancas WHERE identificador = ?').get(String(identificador)));

export const cobrancasDoCliente = (clienteId) => bd().prepare('SELECT * FROM cobrancas WHERE cliente_id = ? ORDER BY id').all(Number(clienteId)).map(paraCobranca);

// Marca um pedido como pago, uma vez só: devolve true se estava por pagar (um aviso repetido não conta duas vezes)
export function marcarCobrancaPaga(identificador, pagoEm = new Date().toISOString()) {
  return bd().prepare("UPDATE cobrancas SET estado = 'paga', pago_em = ? WHERE identificador = ? AND estado = 'pendente'").run(pagoEm, String(identificador)).changes > 0;
}

export function registarPagamento(clienteId, { dia, tipo, valorCentimos, nota }) {
  bd()
    .prepare('INSERT INTO pagamentos (cliente_id, dia, tipo, valor_centimos, nota, criado_em) VALUES (?, ?, ?, ?, ?, ?)')
    .run(Number(clienteId), dia, tipo, valorCentimos, nota, new Date().toISOString());
}

export function apagarPagamento(clienteId, pagamentoId) {
  return bd().prepare('DELETE FROM pagamentos WHERE id = ? AND cliente_id = ?').run(Number(pagamentoId), Number(clienteId)).changes > 0;
}

export function pagamentosDoCliente(clienteId) {
  return bd().prepare('SELECT * FROM pagamentos WHERE cliente_id = ? ORDER BY dia, id').all(Number(clienteId)).map(paraPagamento);
}

// Todos os pagamentos, por cliente (Map id → lista), para a lista do painel
export function pagamentosPorCliente() {
  const porCliente = new Map();
  for (const pagamento of bd().prepare('SELECT * FROM pagamentos ORDER BY dia, id').all().map(paraPagamento)) {
    porCliente.set(pagamento.clienteId, [...(porCliente.get(pagamento.clienteId) ?? []), pagamento]);
  }
  return porCliente;
}

// O que entrou desde um dia (AAAA-MM-DD), para o placar da meta (lib/numeros/meta.js): o total, em cêntimos, e quantos
// clientes pagaram a entrada
export function pagamentosDesde(dia) {
  const linha = bd()
    .prepare("SELECT COALESCE(SUM(valor_centimos), 0) AS centimos, COUNT(DISTINCT CASE WHEN tipo = 'entrada' THEN cliente_id END) AS clientes FROM pagamentos WHERE dia >= ?")
    .get(String(dia));
  return { centimos: Number(linha.centimos), clientes: Number(linha.clientes) };
}

// ---------- As metas de cada mês (lib/numeros/metas.js) ----------

// Todas as metas marcadas: { 'AAAA-MM': { indicador: alvo } }
export function metasGuardadas() {
  const porMes = {};
  for (const linha of bd().prepare('SELECT mes, indicador, alvo FROM metas').all()) {
    porMes[linha.mes] = { ...porMes[linha.mes], [linha.indicador]: Number(linha.alvo) };
  }
  return porMes;
}

// Marca as metas de um mês: { indicador: alvo }. Um alvo null apaga a meta (volta a valer a sugerida).
export function guardarMetasDoMes(mes, alvos) {
  const ligacao = bd();
  ligacao.exec('BEGIN');
  try {
    for (const [indicador, alvo] of Object.entries(alvos)) {
      if (alvo === null) ligacao.prepare('DELETE FROM metas WHERE mes = ? AND indicador = ?').run(mes, indicador);
      else ligacao.prepare('INSERT INTO metas (mes, indicador, alvo) VALUES (?, ?, ?) ON CONFLICT (mes, indicador) DO UPDATE SET alvo = excluded.alvo').run(mes, indicador, alvo);
    }
    ligacao.exec('COMMIT');
  } catch (erro) {
    ligacao.exec('ROLLBACK');
    throw erro;
  }
}

// ---------- Apagar um cliente ----------

// Apaga o cliente e tudo o que é dele na base de dados: notificações, estatísticas, pagamentos, o link de convite
// e os links de acesso pedidos por email.
// Quem ele convidou deixa de ter convite. Os ficheiros (site publicado, fotografias) apagam-se à parte (api/clientes/[id], DELETE).
export function apagarCliente(id) {
  const ligacao = bd();
  ligacao.exec('BEGIN');
  try {
    for (const tabela of ['subscricoes_clientes', 'estatisticas', 'pagamentos', 'cobrancas', 'convites', 'convites_piloto', 'links_email', 'documentos_editados', 'aparelhos', 'passkeys', 'codigos_entrada']) {
      ligacao.prepare(`DELETE FROM ${tabela} WHERE cliente_id = ?`).run(Number(id));
    }
    ligacao.prepare('UPDATE clientes SET convidado_por = NULL WHERE convidado_por = ?').run(Number(id));
    ligacao.prepare('DELETE FROM clientes WHERE id = ?').run(Number(id));
    ligacao.exec('COMMIT');
  } catch (erro) {
    ligacao.exec('ROLLBACK');
    throw erro;
  }
}

export function marcarPublicado(id) {
  const agora = new Date().toISOString();
  bd()
    .prepare("UPDATE clientes SET estado = CASE WHEN estado = 'exemplo' THEN 'exemplo' ELSE 'publicado' END, publicado_em = ? WHERE id = ?")
    .run(agora, Number(id));
  return obterCliente(id);
}

// ---------- As versões editadas dos documentos (lib/documentos/documentos.js) ----------

// O HTML guardado de um documento, ou null se o cliente nunca o mudou
export const documentoEditado = (clienteId, peca, membro = '') =>
  bd().prepare('SELECT html FROM documentos_editados WHERE cliente_id = ? AND peca = ? AND membro = ?').get(Number(clienteId), peca, membro)?.html ?? null;

export function guardarDocumentoEditado(clienteId, peca, membro, html) {
  bd()
    .prepare(
      'INSERT INTO documentos_editados (cliente_id, peca, membro, html, atualizado_em) VALUES (?, ?, ?, ?, ?) ' +
        'ON CONFLICT (cliente_id, peca, membro) DO UPDATE SET html = excluded.html, atualizado_em = excluded.atualizado_em',
    )
    .run(Number(clienteId), peca, membro, html, new Date().toISOString());
}

// Volta ao modelo (o "Repor o texto original")
export const apagarDocumentoEditado = (clienteId, peca, membro = '') =>
  bd().prepare('DELETE FROM documentos_editados WHERE cliente_id = ? AND peca = ? AND membro = ?').run(Number(clienteId), peca, membro);
