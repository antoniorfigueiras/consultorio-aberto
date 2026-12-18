// Ferramentas comuns aos testes (npm test).
// Cada teste arranca a app já compilada (em .next-testes) com os dados numa pasta temporária e segredos só seus:
// nunca toca na pasta dados nem lê o .env.local.
const { spawn } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const https = require('node:https');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { createRequire } = require('node:module');
const { DatabaseSync } = require('node:sqlite');

const APP = path.resolve(__dirname, '..');
const exigir = createRequire(path.join(APP, 'package.json'));
const sharp = exigir('sharp');

const PASTA_COMPILADA = '.next-testes';
const PORTA = Number(process.env.PORTA_TESTES) || 3157;
const BASE = `http://127.0.0.1:${PORTA}`;
const PALAVRA_PASSE = 'palavra-passe-dos-testes';

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

async function esperarPor(condicao, ms = 8000) {
  const fim = Date.now() + ms;
  while (Date.now() < fim) {
    if (await condicao()) return true;
    await esperar(100);
  }
  return false;
}

// ---------- Verificações ----------

let falhas = 0;
let total = 0;

function verificar(nome, ok, detalhe = '') {
  total++;
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}${detalhe ? ` (${detalhe})` : ''}`);
}

// A app cumprimenta conforme a hora («Bom dia, Ana», «Boa tarde, Ana», «Boa noite, Ana»)
const saudou = (html, nome) => ['Bom dia', 'Boa tarde', 'Boa noite'].some((saudacao) => html.includes(`${saudacao}, ${nome}`));

// As pastas temporárias de cada teste, apagadas no fim (MANTER_DADOS_TESTES=1 deixa-as ficar, para ver o que lá está)
const pastasCriadas = [];

function novaPasta() {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'consultorio-teste-'));
  pastasCriadas.push(pasta);
  return pasta;
}

// Corre o teste e diz no fim quantas verificações passaram. Um erro inesperado também conta como falha.
function executar(teste) {
  teste()
    .catch((erro) => {
      falhas++;
      console.error(`\nO teste parou com um erro:\n${erro.stack ?? erro}`);
    })
    .finally(() => {
      if (process.env.MANTER_DADOS_TESTES) console.log(`\nOs dados ficaram em: ${pastasCriadas.join(', ')}`);
      else {
        for (const pasta of pastasCriadas) {
          try {
            fs.rmSync(pasta, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
          } catch (erro) {
            // Uma pasta que não se apaga não é uma falha do teste
            console.log(`\n(Não consegui apagar ${pasta}: ${erro.code}.)`);
          }
        }
      }
      console.log(falhas ? `\n${falhas} de ${total} verificações falharam` : `\nTodas as ${total} verificações passaram`);
      process.exitCode = falhas ? 1 : 0;
    });
}

// ---------- A app ----------

/**
 * Arranca a app (next start) com dados novos numa pasta temporária. env: variáveis a mais, por exemplo URL_PUBLICO.
 * Devolve { pasta, dados, publicar, dominios, copias, registo(), parar() }.
 */
async function arrancarApp({ env = {}, pasta = novaPasta() } = {}) {
  const vapid = exigir('web-push').generateVAPIDKeys();
  const app = {
    pasta,
    dados: path.join(pasta, 'dados'),
    publicar: path.join(pasta, 'publicar', 'clientes'),
    dominios: path.join(pasta, 'publicar', 'dominios'),
    copias: path.join(pasta, 'copias'),
  };
  const servidor = spawn(process.execPath, [path.join(APP, 'node_modules/next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(PORTA)], {
    cwd: APP,
    env: {
      ...process.env,
      CONSULTORIO_DIST: PASTA_COMPILADA,
      CONSULTORIO_DADOS: app.dados,
      CONSULTORIO_PUBLICAR: app.publicar,
      CONSULTORIO_COPIAS: app.copias,
      ADMIN_PALAVRA_PASSE: PALAVRA_PASSE,
      SESSAO_SEGREDO: crypto.randomBytes(36).toString('base64url'),
      VAPID_PUBLICA: vapid.publicKey,
      VAPID_PRIVADA: vapid.privateKey,
      VAPID_CONTACTO: 'mailto:testes@example.com',
      // Vazio de propósito: sem isto, viria o do ambiente. Os testes de produção passam o seu.
      URL_PUBLICO: '',
      // Os testes são da app aberta, seja qual for o "preLancamento" do config.json. O da lista de lançamento muda isto.
      CONSULTORIO_PRE_LANCAMENTO: 'nao',
      // E sem a data do lançamento do config.json (vazio conta como sem data): os testes que precisam dela passam a sua
      CONSULTORIO_DATA_DO_LANCAMENTO: '',
      // E com os diretórios abertos desde o primeiro profissional (o mínimo do config.json, testado no teste rede)
      CONSULTORIO_MINIMO_DIRETORIO: '1',
      // E com o site aberto (o fechado, de config.json, testa-se no teste fechado)
      CONSULTORIO_FECHADO: 'nao',
      // O serviço de notificações falso tem um certificado feito para os testes
      NODE_TLS_REJECT_UNAUTHORIZED: '0',
      NODE_NO_WARNINGS: '1',
      NEXT_TELEMETRY_DISABLED: '1',
      ...env,
    },
  });
  let registo = '';
  servidor.stdout.on('data', (parte) => (registo += parte));
  servidor.stderr.on('data', (parte) => (registo += parte));
  const terminou = new Promise((resolver) => servidor.once('exit', resolver));

  if (!(await esperarPor(() => /Ready/.test(registo), 30000))) {
    servidor.kill();
    throw new Error(`A app não arrancou. Já correste a compilação (npm test compila sozinho)?\n${registo}`);
  }
  return {
    ...app,
    registo: () => registo,
    async parar() {
      servidor.kill();
      await terminou;
    },
  };
}

// Pedidos à app. O Location dos redirecionamentos fica para verificar (redirect: 'manual').
const obter = (caminho, opcoes = {}) => fetch(BASE + caminho, { redirect: 'manual', ...opcoes });
const json = (corpo, cookie) => ({ headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) }, body: JSON.stringify(corpo) });

// O React separa os pedaços de texto com <!-- --> no HTML do servidor
const semComentarios = (html) => html.replace(/<!-- -->/g, '');
const texto = async (caminho, cookie) => semComentarios(await (await obter(caminho, cookie ? { headers: { cookie } } : {})).text());

async function entrarNoPainel() {
  const resposta = await obter('/api/sessao', { method: 'POST', ...json({ palavraPasse: PALAVRA_PASSE }) });
  return resposta.headers.get('set-cookie').split(';')[0];
}

// Cria o link de acesso no painel e abre-o, como o cliente faria. Devolve o cookie da sessão do cliente.
async function entrarComoCliente(admin, clienteId) {
  const { link } = await (await obter(`/api/clientes/${clienteId}/link`, { method: 'POST', headers: { cookie: admin } })).json();
  return (await entrarPeloLink(link)).sessao;
}

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

// Entra na app por um link, como uma pessoa: abre o link (que leva à página «Entrar») e toca em «Entrar» (lib/acesso/acesso.js).
// aparelho: o cookie ca_aparelho de uma entrada anterior (o mesmo aparelho). Devolve { estado, local, sessao, aparelho }:
// o estado e o Location do toque em «Entrar» (ou, se o link não serve, os da abertura) e os cookies novos.
async function entrarPeloLink(link, { aparelho = '', agente = IPHONE } = {}) {
  const url = new URL(link, BASE);
  const aberto = await obter(url.pathname + url.search);
  const local = aberto.headers.get('location') ?? '';
  if (!local.startsWith('/meu/entrar/confirmar')) return { estado: aberto.status, local, sessao: '', aparelho: '' };
  const pagina = new URL(local, BASE);
  const corpo = new URLSearchParams({ t: pagina.searchParams.get('t') ?? '', para: pagina.searchParams.get('para') ?? '' });
  const resposta = await obter('/api/meu/entrar', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': agente, ...(aparelho ? { cookie: aparelho } : {}) },
    body: corpo.toString(),
  });
  const cookies = resposta.headers.getSetCookie();
  const cookie = (nome) => cookies.find((linha) => linha.startsWith(`${nome}=`))?.split(';')[0] ?? '';
  return { estado: resposta.status, local: resposta.headers.get('location') ?? '', sessao: cookie('ca_cliente'), aparelho: cookie('ca_aparelho') };
}

// ---------- Pedidos pelo assistente (/comecar) ----------

const RESPOSTAS = {
  titulo: 'Psicóloga clínica', cedula: '11111', onde: 'consultorio', cidade: 'Braga', morada: '', paraQuem: ['Adultos'], areas: ['Ansiedade'],
  duracao: '50', preco: '55', telefone: '912345678', mesmoWhatsapp: true, whatsapp: '', email: 'teste@example.com', vagas: 'sim', rede: 'nao', sobre: '',
};

// Uma fotografia simples, de uma cor
const fotografia = ({ largura = 900, altura = 1200, cor = '#B08D74' } = {}) =>
  sharp({ create: { width: largura, height: altura, channels: 3, background: cor } }).jpeg().toBuffer();

// Envia um pedido. respostas junta-se a RESPOSTAS; campos são outros campos do formulário (por exemplo, origem e convite).
// Devolve { status, corpo }.
async function fazerPedido(respostas, { foto = null, tipo = 'image/jpeg', campos = {} } = {}) {
  const formulario = new FormData();
  formulario.append('respostas', JSON.stringify({ ...RESPOSTAS, ...respostas }));
  formulario.append('consentimento', 'sim');
  for (const [nome, valor] of Object.entries(campos)) formulario.append(nome, valor);
  if (foto) formulario.append('fotografia', new Blob([foto], { type: tipo }), 'foto');
  const resposta = await obter('/api/pedidos', { method: 'POST', body: formulario });
  return { status: resposta.status, corpo: await resposta.json() };
}

// ---------- Base de dados ----------

function abrirBaseDeDados(app) {
  const bd = new DatabaseSync(path.join(app.dados, 'consultorio.db'));
  return {
    bd,
    // { id, slug, estado, dados } de um cliente, pelo nome
    cliente(nome) {
      const linha = bd.prepare("SELECT id, slug, estado, dados FROM clientes WHERE json_extract(dados, '$.nome') = ?").get(nome);
      return linha && { ...linha, id: Number(linha.id), dados: JSON.parse(linha.dados) };
    },
    fechar: () => bd.close(),
  };
}

// O painel guarda todos os campos de uma vez: listas e parágrafos vão como texto, como no formulário
async function guardarNoPainel(admin, base, nome, mudancas = {}) {
  const atual = base.cliente(nome);
  const corpo = { slug: atual.slug };
  // As chaves das perguntas vão em lista, como o editor as envia (componentes/editar/EditarPerguntas.js)
  const emLista = ['perguntasOcultas', 'ordemDasPerguntas'];
  for (const [campo, valor] of Object.entries(atual.dados)) {
    corpo[campo] = Array.isArray(valor) && typeof valor[0] !== 'object' && !emLista.includes(campo) ? valor.join('\n\n') : valor;
  }
  const resposta = await obter(`/api/clientes/${atual.id}`, { method: 'PUT', ...json({ ...corpo, ...mudancas }, admin) });
  return { status: resposta.status, corpo: await resposta.json() };
}

const publicar = (admin, clienteId) => obter(`/api/clientes/${clienteId}/publicar`, { method: 'POST', headers: { cookie: admin } });

// ---------- Notificações ----------

/**
 * Um serviço de notificações falso (como o da Google ou da Apple), em HTTPS, e um aparelho que as desencripta.
 * subscricao(caminho): a subscrição de um aparelho, para pôr na base de dados ou enviar à app.
 * recebidas(caminho): as notificações que chegaram a esse caminho, já desencriptadas.
 */
async function servicoDeNotificacoes() {
  const ece = exigir('http_ece');
  const certificado = path.join(__dirname, 'certificado');
  const chegadas = [];
  let estado = 201;
  const servidor = https.createServer(
    { key: fs.readFileSync(path.join(certificado, 'chave.pem')), cert: fs.readFileSync(path.join(certificado, 'cert.pem')) },
    (pedido, resposta) => {
      const partes = [];
      pedido.on('data', (parte) => partes.push(parte));
      pedido.on('end', () => {
        chegadas.push({ caminho: pedido.url, headers: pedido.headers, corpo: Buffer.concat(partes) });
        resposta.writeHead(estado).end();
      });
    },
  );
  await new Promise((resolver) => servidor.listen(0, '127.0.0.1', resolver));

  const aparelho = crypto.createECDH('prime256v1');
  aparelho.generateKeys();
  const auth = crypto.randomBytes(16);
  const ler = (corpo) => JSON.parse(ece.decrypt(corpo, { version: 'aes128gcm', privateKey: aparelho, authSecret: auth.toString('base64url') }).toString());

  return {
    chegadas,
    subscricao: (caminho) => ({
      endpoint: `https://127.0.0.1:${servidor.address().port}${caminho}`,
      keys: { p256dh: aparelho.getPublicKey('base64url'), auth: auth.toString('base64url') },
    }),
    recebidas: (caminho) => chegadas.filter((chegada) => chegada.caminho === caminho).map((chegada) => ler(chegada.corpo)),
    ler,
    // Para simular um aparelho que deixou de existir (410)
    responderCom: (novo) => (estado = novo),
    fechar: () => new Promise((resolver) => servidor.close(resolver)),
  };
}

// ---------- Emails ----------

/**
 * Um servidor de email falso (SMTP, sem cifra nem palavra-passe), para a app enviar os links de acesso.
 * recebidos: os emails que chegaram ({ para: [endereços], cabecalhos, texto: o corpo já descodificado }).
 * env: o que a app precisa no ambiente para enviar para este servidor.
 */
async function servicoDeEmail() {
  const recebidos = [];
  // As mensagens vêm em quoted-printable: =C3=A1 é "á", e um = no fim da linha junta-a à seguinte
  const descodificar = (bruto) =>
    Buffer.from(bruto.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/g, (_, hexa) => String.fromCharCode(parseInt(hexa, 16))), 'latin1').toString('utf8');

  const servidor = net.createServer((ligacao) => {
    ligacao.setEncoding('latin1');
    let resto = '';
    let aReceber = false;
    let mensagem = { para: [], linhas: [] };
    const responder = (linha) => ligacao.write(`${linha}\r\n`);
    responder('220 testes ESMTP');
    ligacao.on('data', (parte) => {
      resto += parte;
      for (let fim = resto.indexOf('\r\n'); fim >= 0; fim = resto.indexOf('\r\n')) {
        const linha = resto.slice(0, fim);
        resto = resto.slice(fim + 2);
        if (aReceber) {
          if (linha === '.') {
            aReceber = false;
            // Os cabeçalhos acabam na primeira linha vazia e não vêm em quoted-printable: só o corpo se descodifica
            const bruto = mensagem.linhas.join('\n');
            const fim = bruto.indexOf('\n\n');
            recebidos.push({ para: mensagem.para, cabecalhos: bruto.slice(0, fim), texto: descodificar(bruto.slice(fim + 2)) });
            mensagem = { para: [], linhas: [] };
            responder('250 Recebido');
          } else {
            mensagem.linhas.push(linha.startsWith('..') ? linha.slice(1) : linha);
          }
          continue;
        }
        const comando = linha.slice(0, 4).toUpperCase();
        if (comando === 'RCPT') mensagem.para.push(linha.match(/<([^>]+)>/)?.[1]);
        if (comando === 'DATA') {
          aReceber = true;
          responder('354 Acaba com uma linha só com um ponto');
        } else if (comando === 'QUIT') {
          responder('221 Adeus');
          ligacao.end();
        } else {
          responder('250 OK');
        }
      }
    });
    ligacao.on('error', () => {});
  });
  await new Promise((resolver) => servidor.listen(0, '127.0.0.1', resolver));

  return {
    recebidos,
    env: {
      EMAIL_SMTP_HOST: '127.0.0.1',
      EMAIL_SMTP_PORTA: String(servidor.address().port),
      EMAIL_REMETENTE: 'Consultório Aberto <ola@consultorioaberto.test>',
    },
    fechar: () => new Promise((resolver) => servidor.close(resolver)),
  };
}

// O aparelho do admin, posto direto na base de dados (a API só aceita endereços públicos em https)
function subscreverAdmin(base, subscricao) {
  base.bd.prepare('INSERT INTO subscricoes (endpoint, chaves, criado_em) VALUES (?, ?, ?)').run(subscricao.endpoint, JSON.stringify(subscricao.keys), new Date().toISOString());
}

// ---------- Datas ----------

// O dia em Lisboa, mais ou menos n dias (AAAA-MM-DD), e a hora de agora em Lisboa (HH:MM)
const diaLisboa = (n = 0) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date(Date.now() + n * 86_400_000));
const horaLisboa = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());

module.exports = {
  APP,
  BASE,
  PALAVRA_PASSE,
  PASTA_COMPILADA,
  PORTA,
  RESPOSTAS,
  abrirBaseDeDados,
  arrancarApp,
  diaLisboa,
  entrarComoCliente,
  entrarNoPainel,
  entrarPeloLink,
  esperar,
  esperarPor,
  executar,
  exigir,
  fazerPedido,
  fotografia,
  guardarNoPainel,
  horaLisboa,
  json,
  obter,
  publicar,
  saudou,
  semComentarios,
  servicoDeEmail,
  servicoDeNotificacoes,
  subscreverAdmin,
  texto,
  verificar,
};
