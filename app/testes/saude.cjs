// Saber quando o servidor cai: o endereço de saúde (/api/saude) e as cópias de segurança enviadas para fora (rclone)
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { APP, BASE, arrancarApp, executar, fazerPedido, obter, verificar } = require('./ajudas.cjs');

// Um rclone falso, que só regista com que argumentos foi chamado. No Windows é um .cmd; nos outros, um script com #!
function rcloneFalso(pasta) {
  const registo = path.join(pasta, 'chamadas.json');
  fs.writeFileSync(path.join(pasta, 'rclone-falso.cjs'), `require('node:fs').writeFileSync(${JSON.stringify(registo)}, JSON.stringify(process.argv.slice(2)));\n`);
  if (process.platform === 'win32') {
    const comando = path.join(pasta, 'rclone-falso.cmd');
    fs.writeFileSync(comando, `@"${process.execPath}" "%~dp0rclone-falso.cjs" %*\r\n`);
    return { comando, registo };
  }
  const comando = path.join(pasta, 'rclone-falso');
  fs.writeFileSync(comando, `#!${process.execPath}\nrequire(${JSON.stringify(path.join(pasta, 'rclone-falso.cjs'))});\n`, { mode: 0o755 });
  return { comando, registo };
}

executar(async () => {
  const app = await arrancarApp({ env: { URL_PUBLICO: BASE } });
  const pastaFalsa = fs.mkdtempSync(path.join(os.tmpdir(), 'consultorio-rclone-'));
  try {
    await fazerPedido({ nome: 'Ana Saude' });

    // ---------- Endereço de saúde ----------
    let r = await obter('/api/saude');
    let saude = await r.json();
    verificar('a saúde responde 200 com "ok": true', r.status === 200 && saude.ok === true && JSON.stringify(saude).includes('"ok":true'), JSON.stringify(saude));
    verificar('com a base de dados, a escrita e o espaço livre', saude.baseDeDados === 'ok' && saude.escrita === 'ok' && saude.espacoLivreMB > 0);
    verificar('não fica em cache', r.headers.get('cache-control') === 'no-store');
    verificar('ainda sem cópias de segurança', saude.ultimaCopiaHoras === null);
    verificar('não mostra dados de clientes', !JSON.stringify(saude).includes('Ana Saude'));

    // ---------- Cópias para fora do servidor ----------
    const copiar = (env) =>
      spawnSync(process.execPath, [path.join(APP, 'producao', 'copia-de-seguranca.mjs')], {
        cwd: APP,
        encoding: 'utf8',
        env: { ...process.env, NODE_NO_WARNINGS: '1', CONSULTORIO_DADOS: app.dados, CONSULTORIO_COPIAS: app.copias, ...env },
      });
    let resultado = copiar({});
    verificar('sem COPIAS_FORA, a cópia fica só no servidor', resultado.status === 0 && !resultado.stdout.includes('enviadas'));
    saude = await (await obter('/api/saude')).json();
    verificar('a saúde mostra a idade da última cópia', saude.ultimaCopiaHoras === 0);

    const { comando, registo } = rcloneFalso(pastaFalsa);
    await new Promise((resolver) => setTimeout(resolver, 1100));
    resultado = copiar({ COPIAS_FORA: 'copias-fora:', RCLONE: comando });
    verificar('com COPIAS_FORA, as cópias são enviadas', resultado.status === 0 && resultado.stdout.includes('Cópias enviadas para copias-fora:'), (resultado.stdout + resultado.stderr).trim());
    const argumentos = fs.existsSync(registo) ? JSON.parse(fs.readFileSync(registo, 'utf8')) : [];
    verificar('o rclone espelha a pasta das cópias para o destino', argumentos[0] === 'sync' && path.resolve(argumentos[1]) === path.resolve(app.copias) && argumentos[2] === 'copias-fora:', JSON.stringify(argumentos));

    await new Promise((resolver) => setTimeout(resolver, 1100));
    const antes = fs.readdirSync(app.copias).length;
    resultado = copiar({ COPIAS_FORA: 'copias-fora:', RCLONE: path.join(pastaFalsa, 'nao-existe') });
    verificar('se o envio falhar, a cópia falha com uma explicação', resultado.status === 1 && /a cópia local está feita, mas o envio para copias-fora: falhou/i.test(resultado.stderr), resultado.stderr.trim());
    verificar('e a cópia local fica feita', fs.readdirSync(app.copias).length === antes + 1);
  } finally {
    await app.parar();
    fs.rmSync(pastaFalsa, { recursive: true, force: true });
  }
});
