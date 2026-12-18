// npm test: compila a app para .next-testes (sem tocar na .next do npm run dev, que pode estar a correr)
// e corre os testes, um de cada vez. Cada teste arranca a app com dados numa pasta temporária.
//
//   npm test                         compila e corre todos
//   npm test -- novidades pwa        corre só estes
//   npm test -- --sem-compilar       usa a última compilação (mais rápido, se não mudaste o código)
const { spawn, spawnSync } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const { APP, PASTA_COMPILADA, PORTA } = require('./ajudas.cjs');

const TESTES = ['identidade', 'textos', 'dominios', 'aspeto', 'rede', 'profissoes', 'familias', 'pwa', 'fotografias', 'editar', 'funcionalidades', 'producao', 'novidades', 'clientes', 'pagamentos', 'saude', 'google', 'painel', 'inicio', 'google-maps', 'fundadores', 'origens', 'convites', 'legal', 'enderecos', 'email', 'lancamento', 'piloto', 'convites-lista', 'consentimento', 'site-em-ordem', 'guias', 'curso', 'personalizar', 'clinicas', 'unicidade', 'biblioteca', 'aprovacao', 'cobrancas', 'para-clinicas', 'pesos', 'calculadora', 'vagas', 'agenda', 'acesso', 'passkeys', 'dois-passos', 'boas-vindas', 'app', 'fechado'];

const argumentos = process.argv.slice(2);
const escolhidos = argumentos.filter((argumento) => !argumento.startsWith('--'));
const desconhecidos = escolhidos.filter((nome) => !TESTES.includes(nome));
if (desconhecidos.length) {
  console.error(`Não há testes com estes nomes: ${desconhecidos.join(', ')}. Os que há: ${TESTES.join(', ')}.`);
  process.exit(1);
}

// A porta dos testes tem de estar livre (outra app, ou um teste anterior que ficou a correr)
const portaLivre = () =>
  new Promise((resolver) => {
    const teste = net.createServer().once('error', () => resolver(false)).once('listening', () => teste.close(() => resolver(true)));
    teste.listen(PORTA, '127.0.0.1');
  });

function correrTeste(nome) {
  return new Promise((resolver) => {
    const inicio = Date.now();
    const processo = spawn(process.execPath, ['--no-warnings', path.join(__dirname, `${nome}.cjs`)], { cwd: APP, stdio: ['ignore', 'pipe', 'pipe'] });
    let saida = '';
    const mostrar = (parte) => {
      saida += parte;
      process.stdout.write(parte);
    };
    processo.stdout.on('data', mostrar);
    processo.stderr.on('data', mostrar);
    processo.on('exit', (codigo) => {
      resolver({
        nome,
        certas: (saida.match(/^OK /gm) ?? []).length,
        falhadas: (saida.match(/^FALHA /gm) ?? []).length,
        passou: codigo === 0,
        segundos: Math.round((Date.now() - inicio) / 1000),
      });
    });
  });
}

(async () => {
  if (!(await portaLivre())) {
    console.error(`A porta ${PORTA} está ocupada. Fecha o que lá está, ou escolhe outra: PORTA_TESTES=3200 npm test`);
    process.exit(1);
  }

  if (!argumentos.includes('--sem-compilar')) {
    console.log(`A compilar a app para ${PASTA_COMPILADA}…\n`);
    const compilacao = spawnSync(process.execPath, [path.join(APP, 'node_modules/next/dist/bin/next'), 'build'], {
      cwd: APP,
      stdio: 'inherit',
      env: { ...process.env, CONSULTORIO_DIST: PASTA_COMPILADA, NEXT_TELEMETRY_DISABLED: '1', NODE_NO_WARNINGS: '1' },
    });
    if (compilacao.status !== 0) {
      console.error('\nA compilação falhou.');
      process.exit(1);
    }
  }

  const resultados = [];
  for (const nome of escolhidos.length ? escolhidos : TESTES) {
    console.log(`\n==================== ${nome} ====================\n`);
    resultados.push(await correrTeste(nome));
  }

  console.log('\n==================== Resumo ====================');
  for (const { nome, certas, falhadas, passou, segundos } of resultados) {
    console.log(`${passou ? 'OK   ' : 'FALHA'} ${nome.padEnd(16)} ${String(certas).padStart(3)} certas, ${falhadas} falhadas  (${segundos} s)`);
  }
  const falharam = resultados.filter((resultado) => !resultado.passou);
  console.log(falharam.length ? `\n${falharam.length} teste(s) falharam: ${falharam.map((r) => r.nome).join(', ')}` : '\nTodos os testes passaram.');
  process.exitCode = falharam.length ? 1 : 0;
})();
